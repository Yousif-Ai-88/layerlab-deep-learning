/* Pure calculations. Shapes are [height, width, channels] for images. */
const Models = (() => {
  const total = layers => layers.reduce((s,l) => s + l.params, 0);
  function vgg16(classes=1000) {
    if (!Number.isInteger(classes) || classes < 1 || classes > 100000) throw RangeError('Invalid class count');
    const input = [224,224,3], blocks = [];
    let side=224, channels=3;
    [64,128,256,512,512].forEach((out,b) => {
      const layers=[];
      for (let n=1; n <= (b<2 ? 2 : 3); n++) {
        layers.push({name:'Conv '+(b+1)+'.'+n, kind:'conv', input:[side,side,channels],
          output:[side,side,out], params:(9*channels + 1)*out});
        channels=out;
      }
      layers.push({name:'Max pool', kind:'pool', input:[side,side,out],output:[side/2,side/2,out],params:0});
      side/=2;
      blocks.push({name:'Block '+(b+1), layers, params:total(layers)});
    });
    const flat = side*side*channels;
    const head = [flat,4096,4096,classes].slice(1).map((k,i) => {
      const m = i===0 ? flat : 4096;
      return {name:'FC '+(i+1),kind:'fc',input:[m],output:[k],params:(m+1)*k};
    });
    const features=total(blocks), classifier=total(head);
    return {input, blocks, flat, head, features, classifier, params:features+classifier};
  }
  const kernels = {
    'Vertical edge':[-1,0,1,-1,0,1,-1,0,1],
    'Horizontal edge':[-1,-1,-1,0,0,0,1,1,1],
    'Sharpen':[0,-1,0,-1,5,-1,0,-1,0],
    'Identity':[0,0,0,0,1,0,0,0,0]
  };
  const image = [1,1,1,5,5, 1,1,2,5,5, 0,1,3,5,5, 0,1,2,4,4, 0,0,1,4,4];
  // As in Conv2d, do cross-correlation: no spatial kernel reversal.
  function conv(image,kernel,stride=1,pad=0,bias=0,relu=false) {
    const n = Math.sqrt(image.length), k=Math.sqrt(kernel.length);
    if (![n,k,stride,pad].every(Number.isInteger) || k<1 || n<1 || stride<1 || pad<0 || k>n+pad*2) throw RangeError('Invalid geometry');
    const padded=n+2*pad, side=Math.floor((padded-k)/stride)+1;
    const data = Array.from({length:padded*padded},(_,i) => {
      const r=Math.floor(i/padded)-pad, c=i%padded-pad;
      return r>=0 && r<n && c>=0 && c<n ? image[r*n+c] : 0;
    });
    const cells=Array.from({length:side*side},(_,i)=>{
      const y=Math.floor(i/side)*stride,x=i%side*stride;
      const indices=kernel.map((_,j)=>(y+Math.floor(j/k))*padded+x+j%k);
      const patch=indices.map(j=>data[j]);
      const products=patch.map((v,j)=>v*kernel[j]);
      const raw=products.reduce((s,a)=>s+a,0)+bias;
      return {y,x,indices,patch,products,raw,value:relu?Math.max(raw,0):raw};
    });
    return {n,k,padded,data,side,cells};
  }
  const gates = [
    {key:'f',name:'Forget',why:'How much of the previous cell state to keep.',w:[2.7,1.63,1.62]},
    {key:'i',name:'Input',why:'How much of the candidate to write into memory.',w:[2,1.65,0.62]},
    {key:'g',name:'Candidate',why:'New content proposed for the cell. It can be negative.',w:[1.41,0.94,-0.32]},
    {key:'o',name:'Output',why:'How much of the squashed cell state to expose.',w:[4.38,-0.19,0.59]}
  ];
  function lstm(xs,weights=gates.map(g=>g.w),h=0,c=0) {
    const sigmoid=z=>1/(1+Math.exp(-z));
    return xs.map((x,j)=>{
      const z=weights.map(([wh,wx,b])=>wh*h+wx*x+b);
      const [f,i,g,o]=z.map((a,k)=>k===2?Math.tanh(a):sigmoid(a));
      const prevH=h,prevC=c;
      c=f*c+i*g;
      h=o*Math.tanh(c);
      return {t:j+1,x,prevH,prevC,z,f,i,g,o,c,h};
    });
  }
  const samples=[[1,2],[2,4],[3,5],[4,8],[5,8]];
  function train(rate,steps=60,w=0,b=0,points=samples) {
    const n=points.length;
    const history=[];
    for(let t=0;t<=steps;t++){
      let mse=0,dw=0,db=0;
      for(const [x,y] of points){
        const error=w*x+b-y;
        mse+=error**2/n;
        dw+=2*x*error/n;
        db+=2*error/n;
      }
      history.push({t,w,b,mse,dw,db});
      w-=rate*dw;
      b-=rate*db;
    }
    return history;
  }
  const predictions = [[.09,0],[.14,0],[.22,0],[.27,1],[.32,0],[.39,0],[.44,1],[.47,0],
    [.53,1],[.58,0],[.62,1],[.69,1],[.75,0],[.81,1],[.89,1],[.95,1]];
  function classify(threshold,pairs=predictions){
    const counts=[0,0,0,0];
    for(const [score,y] of pairs) counts[(y?0:2)+(score>=threshold?0:1)]++;
    return counts;
  }
  function metrics([tp,fn,fp,tn]){
    const ratio=(a,b)=>b===0?null:a/b;
    const n=tp+fn+fp+tn;
    return {n,accuracy:ratio(tp+tn,n),precision:ratio(tp,tp+fp),recall:ratio(tp,tp+fn),f1:ratio(2*tp,2*tp+fp+fn)};
  }
  return {vgg16,kernels,image,conv,gates,lstm,samples,train,predictions,classify,metrics};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Models;
