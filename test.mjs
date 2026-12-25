import {test} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Script} from 'node:vm';
import M from './models.js';
import Diagram from './diagram.js';
import Questions from './practice.js';

const close=(a,b,eps=1e-9)=>assert.ok(Math.abs(a-b)<eps, a+' should be close to '+b);
test('VGG16 counts 13 convolutional and three dense layers',()=>{
  const model=M.vgg16();
  assert.equal(model.params,138357544);
  assert.equal(model.features,14714688);
  assert.equal(model.classifier,123642856);
  assert.deepEqual(model.blocks.map(b=>b.layers.length-1),[2,2,3,3,3]);
  assert.deepEqual(model.blocks.map(b=>b.params),[38720,221440,1475328,5899776,7079424]);
  assert.deepEqual(model.head.map(l=>l.params),[102764544,16781312,4097000]);
});
test('VGG16 preserves channels at pooling and connects each layer',()=>{
  const model=M.vgg16();
  let prev=model.input;
  for(const b of model.blocks){
    for(const l of b.layers){
      assert.deepEqual(l.input,prev);
      if(l.kind==='pool'){
        assert.equal(l.output[0]*2,l.input[0]);
        assert.equal(l.output[2],l.input[2]);assert.equal(l.params,0);
      }
      prev=l.output;
    }
  }
  assert.equal(prev.reduce((x,y)=>x*y),model.flat);assert.equal(model.flat,25088);
});
test('Class count changes only FC 3',()=>{
  const v=M.vgg16(10);
  assert.equal(v.params,134301514);
  assert.deepEqual(v.head.slice(0,2),M.vgg16().head.slice(0,2));
  assert.throws(()=>M.vgg16(-1),RangeError);
});
test('CNN uses unflipped filters and correct indices',()=>{
  const r=M.conv(M.image,M.kernels['Vertical edge']);
  assert.deepEqual(r.cells.map(x=>x.value),[4,12,9,6,11,7,6,11,7]);
  assert.deepEqual(r.cells[1].indices,[1,2,3,6,7,8,11,12,13]);
});
test('Padding and stride change the geometry correctly',()=>{
  const k=M.kernels.Identity;
  assert.deepEqual(M.conv(M.image,k,1,1).cells.map(x=>x.value),M.image);
  assert.deepEqual(M.conv(M.image,k,2,1).cells.map(x=>x.value),[1,1,5,0,3,5,0,1,4]);
  assert.equal(M.conv(M.image,k,2,0).side,2);
  assert.throws(()=>M.conv(M.image,k,0),RangeError);
});
test('Bias precedes ReLU',()=>{
  const cell=M.conv(M.image,M.kernels.Identity,1,1,-3,true).cells[0];
  assert.equal(cell.raw,-2);assert.equal(cell.value,0);
});
test('LSTM carries full-precision hidden and cell states',()=>{
  const sequence=M.lstm([.2,.8,-.4,.5,.1]);
  close(sequence[0].f,0.8750098271);
  close(sequence[0].g,-0.1312386499);
  close(sequence[0].c,-0.0946381824);
  close(sequence[0].h,-0.0598786826);
  close(sequence.at(-1).h,-0.1489962173);
  for(let i=1;i<5;i++){
    assert.equal(sequence[i].prevH,sequence[i-1].h);
    assert.equal(sequence[i].prevC,sequence[i-1].c);
  }
});
test('LSTM with zero weights halves the old cell state',()=>{
  const a=M.lstm([.9,.1],Array(4).fill([0,0,0]),0,2);
  close(a[0].c,1);close(a[1].c,.5);close(a[1].h,.5*Math.tanh(.5));
});
test('Gradient descent makes a simultaneous update',()=>{
  const [a,b]=M.train(.03,1);
  close(a.dw,-38.8);close(a.db,-10.8);close(a.mse,34.6);
  close(b.w,1.164);close(b.b,.324);close(b.mse,3.209248);
});
test('Analytical gradients agree with numerical derivatives',()=>{
  const loss=(w,b)=>M.train(.03,0,w,b)[0].mse;
  const h=1e-5;
  for(const {w,b,dw,db} of M.train(.03)){
    close((loss(w+h,b)-loss(w-h,b))/(2*h),dw,1e-7);
    close((loss(w,b+h)-loss(w,b-h))/(2*h),db,1e-7);
  }
});
test('Threshold includes tied scores and keeps actual rows fixed',()=>{
  assert.deepEqual(M.classify(.5),[6,2,2,6]);
  assert.deepEqual(M.classify(.75),[3,5,1,7]);
  assert.deepEqual(M.classify(0),[8,0,8,0]);
  assert.deepEqual(M.classify(1),[0,8,0,8]);
});
test('Precision, recall, F1 and zero denominators',()=>{
  const v=M.metrics([9,1,3,7]);
  close(v.precision,.75);close(v.recall,.9);close(v.f1,18/22);close(v.accuracy,.8);
  assert.deepEqual(M.metrics([0,0,0,0]),{n:0,accuracy:null,precision:null,recall:null,f1:null});
  assert.equal(M.metrics([0,4,0,6]).precision,null);
  assert.equal(M.metrics([0,4,0,6]).recall,0);
});
test('Each question has one answer and an explanation',()=>{
  const questions=Object.values(Questions).flat();
  assert.equal(questions.length,15);
  for(const [q,choices,key,why] of questions){
    assert.ok(q.length>12 && why.length>12);
    assert.equal(new Set(choices).size,3);assert.ok(choices[key]);
  }
});
test('Both map layouts have eight interactive stages and a single selection',()=>{
  for(const mobile of [false,true]){
    const svg=Diagram.map(2,1000,mobile);
    assert.equal(svg.match(/data-stage=/g).length,8);
    assert.equal(svg.match(/aria-pressed="true"/g).length,1);
  }
});
test('The offline entry point contains a valid inline script with no remote assets',()=>{
  const html=fs.readFileSync(new URL('./index.html',import.meta.url),'utf8');
  new Script(html.split('<script>')[1].split('</script>')[0]);
  assert.doesNotMatch(html,/<(?:script|img|iframe)[^>]*src=|<link[^>]+href="https?:/);
  assert.doesNotMatch(html,/[\u0600-\u06ff]/);
});
