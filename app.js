const $=s=>document.querySelector(s);
const lab=$('#workspace'), modal=$('#dialog'), M=Models;
const fmt=x=>x.toLocaleString('en-US'), fixed=(x,k=4)=>Number(x.toFixed(k)).toString();
const percent=x=>x==null?'Undefined':fixed(100*x,2)+'%';
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const paths={
  vgg:'M12 2 2 7l10 5 10-5z M2 12l10 5 10-5M2 17l10 5 10-5',
  cnn:'M3 3h18v18H3z M9 3v18M15 3v18M3 9h18M3 15h18',
  lstm:'M21 11a9 9 0 1 0-2 7M21 4v7h-7M12 7v5l3 2',
  gd:'M3 3v17h18M6 5q7 20 15 1M9 8l3 2-3 2Z',
  metrics:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  book:'M2 5q6-3 10 0 4-3 10 0v15q-6-3-10 0-4-3-10 0zM12 5v15',
  moon:'M20.7 14a9 9 0 0 1-10.6-11 9.3 9.3 0 1 0 10.6 11Z',
  sun:'M17 12a5 5 0 1 0-10 0 5 5 0 1 0 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  reset:'M3 10a9 9 0 1 1 1.4 7M3 4v6h6',
  notes:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h5',
  close:'M6 6l12 12M18 6 6 18',
  play:'M6 3v18l14-9Z',pause:'M7 4v16M17 4v16',prev:'M5 5v14M19 5 9 12l10 7z',next:'M19 5v14M5 5l10 7-10 7z',
  cube:'M12 2 2.8 7v10l9.2 5 9.2-5V7zM3 7l9 5 9-5M12 12v10',
  down:'m6 9 6 6 6-6',math:'M18 4H5l8 8-8 8h13v-3M18 4v3',
  hint:'M9 18v-1c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8v1ZM10 22h4',
  copy:'M9 8h12v13H9zM15 5V3H3v12h3',
  download:'M12 3v12M7 10l5 5 5-5M4 16v5h16v-5',
  check:'M4 12l5 5L20 6'
};
const icon=k=>`<svg viewBox="0 0 24 24" class="ico" aria-hidden="true"><path d="${paths[k]}" ${['play','next','prev'].includes(k)?'fill="currentColor"':k==='pause'?'style="stroke-width:4"':''}/></svg>`;
const topics={
 vgg:['VGG16','VGG16','VGG16 architecture','Select a stage to explore its layers, output shapes and learnable parameters.'],
 cnn:['Convolution','CNN','2D convolution','Edit the pixels, then step through a 3 × 3 filter to build a feature map.'],
 lstm:['LSTM','LSTM','LSTM memory','Follow a sequence through four gates and see what the cell remembers.'],
 gd:['Gradient descent','Descent','Gradient descent','Fit a line to five points by reducing the mean squared error, one step at a time.'],
 metrics:['Confusion matrix','Metrics','Confusion matrix','Move the decision threshold or enter counts to compare classification metrics.']
};
const defaults={
 vgg:()=>({step:1,layer:0,classes:1000}),
 cnn:()=>({step:0,pad:0,stride:1,bias:0,relu:false,filter:'Vertical edge',image:[...M.image],kernel:[...M.kernels['Vertical edge']]}),
 lstm:()=>({step:0,xs:[.2,.8,-.4,.5,.1],h0:0,c0:0,w:M.gates.map(g=>[...g.w]),gate:0}),
 gd:()=>({step:0,rate:.03}),
 metrics:()=>({mode:'scores',threshold:50,counts:[32,8,5,55]})
};
let tab=Object.hasOwn(topics,location.hash.slice(1))?location.hash.slice(1):'vgg';
const states=Object.fromEntries(Object.entries(defaults).map(([k,f])=>[k,f()]));
let timer=null,report='',limit=0,compact=matchMedia('(max-width:620px)');
const loadKey=(k,d)=>{try{return JSON.parse(localStorage.getItem('layerlab1:'+k))??d}catch{return d}};
const saveKey=(k,v)=>{try{localStorage.setItem('layerlab1:'+k,JSON.stringify(v))}catch{}};
const select=(label,id,values,current)=>`<label class="ctrl">${label}<select id="${id}">${values.map(v=>`<option value="${v}" ${v===current?'selected':''}>${typeof v==='number'?fmt(v):v}</option>`).join('')}</select>${icon('down')}</label>`;
const number=(label,id,v,min,max,step='any')=>`<input class="field" type="number" id="${id}" min="${min}" max="${max}" step="${step}" aria-label="${label}" value="${v}" required>`;
const slider=(label,id,min,max,value,unit='')=>`<label class="range">${label}<input type="range" id="${id}" min="${min}" max="${max}" value="${value}"><output>${value}${unit}</output></label>`;
const help=text=>`<div class="learn">${icon('hint')}<p>${text}</p></div>`;
const stats=(items,css='')=>`<div class="stats ${css}">${items.map(([t,v])=>`<div class="stat"><span>${t}</span><b>${v}</b></div>`).join('')}</div>`;
const box=(title,inner,side='',css='')=>`<section class="panel ${css}"><div class="sectionhead"><h2>${title}</h2>${side}</div>${inner}</section>`;
const math=(sym,sub,result)=>`<div class="math"><span class="sym">${sym}</span>${sub}<div class="result">${result}</div></div>`;
function toolbar(title,max,info){
  limit=max;
  return `<div class="toolbar"><div class="caption">${icon(tab==='vgg'?'cube':tab)}${title}</div>
  <div class="stepper"><span class="stepinfo">${info}</span>
  <button data-act="prev" aria-label="Previous step" ${states[tab].step===0?'disabled':''}>${icon('prev')}</button>
  <button data-act="play" class="play">${icon(timer?'pause':'play')}${timer?'Pause':states[tab].step===max?'Replay':'Play'}</button>
  <button data-act="next" aria-label="Next step" ${states[tab].step===max?'disabled':''}>${icon('next')}</button></div></div>`;
}
const shape=a=>a.map(fmt).join(' × ');
function layerCalc(l){
  const ci=l.input.at(-1),co=l.output.at(-1);
  if(l.kind==='pool')return math('Output side = floor((N − K) / S) + 1',`floor((${l.input[0]} − 2) / 2) + 1 = ${l.output[0]}`, '0 parameters')+`<p>Each 2 × 2 region contributes its maximum. Stride 2 halves the width and height. Channels stay the same.</p>`;
  if(l.kind==='conv')return math('(K × K × Cᵢₙ + 1) × Cₒᵤₜ',`(3 × 3 × ${ci} + 1) × ${co}`,fmt(l.params)+' parameters')+
    `<p>Each of the <strong>${co} filters</strong> has ${fmt(9*ci)} weights and one bias. Stride 1 and padding 1 preserve the ${l.input[0]} × ${l.input[0]} size.</p>`;
  return math('(Inputs + 1) × Outputs',`(${fmt(ci)} + 1) × ${fmt(co)}`,fmt(l.params)+' parameters')+`<p>${ci===25088?'Flattening 7 × 7 × 512 gives 25,088 inputs. ':''}Each output unit learns one weight per input and one bias.</p>`;
}
function vggView(s){
  const v=M.vgg16(s.classes),t=s.step;
  const section=t===0?{name:'Input'}:t===7?{name:'Output'}:t===6?{name:'Dense layers',params:v.classifier,layers:v.head}:v.blocks[t-1];
  const l=section.layers?.[s.layer], names=Diagram.names;
  const pick=select('Classes','classes',[2,10,100,1000],s.classes);
  const title=`<i class="pip" style="--stage:${Diagram.colors[t]}"></i>${section.name}`;
  const table=(rows,live)=>`<table class="layers"><thead><tr><th>Layer</th><th>Input</th><th>Output</th><th>Parameters</th></tr></thead><tbody>${rows.map((r,i)=>`<tr ${live?'data-layer="'+i+'"':''} class="${live&&i===s.layer?'selected':''}"><td>${live?`<button aria-pressed="${i===s.layer}" aria-label="Inspect ${r.name}">${r.name}</button>`:r.name}</td><td>${shape(r.input)}</td><td>${shape(r.output)}</td><td>${fmt(r.params)}</td></tr>`).join('')}</tbody></table>`;
  let left,right;
  if(l){
    left=box(title,`<p class="small">${t===6?'Flatten 7 × 7 × 512 into 25,088 inputs.':'Shapes are height × width × channels, measured after each layer.'}</p>
    ${table(section.layers,true)}<div class="listfoot"><b>${section.name} total</b><b>${fmt(section.params)}</b></div>`,pick);
    right=box(icon('math')+'Parameter math',`<p class="small">Input ${shape(l.input)}  ·  Output ${shape(l.output)}</p>${layerCalc(l)}`,`<span class="pill">${l.name}</span>`);
  }else if(t===0){
    left=box(title,`<p>The input is a square RGB image. Each pixel has three values, one each for red, green and blue.</p>${math('Height × width × channels','224 × 224 × 3','150,528 input values')}`,pick);
    right=box(icon('book')+'First convolution',`<p>Block 1 reads three channels and produces 64. The input itself has no learnable parameters.</p>${help('Select Block 1 to see how the first 64 filters work.')}`);
  }else{
    left=box(title,`<p>FC 3 produces one raw score per class. Softmax turns those scores into probabilities that sum to 1. The bars are illustrative.</p>${math('Softmax for class j','exp(zⱼ) / Σₖ exp(zₖ)',fmt(s.classes)+' probabilities')}`,pick);
    right=box(icon('math')+'Final classifier',`<p>Changing the class count affects only FC 3 in this example. Softmax adds no parameters.</p>${layerCalc(v.head[2])}`);
  }
  report=`VGG16 · ${fmt(s.classes)} classes\nTotal parameters: ${fmt(v.params)}\n13 convolutions + 3 fully connected layers\nMap labels show shapes after pooling.\n\n`+
   [...v.blocks,{name:'Dense',layers:v.head,params:v.classifier}].map(b=>b.name+' · '+fmt(b.params)+' parameters\n'+b.layers.map(r=>r.name+'   '+shape(r.input)+' to '+shape(r.output)+'   '+fmt(r.params)).join('\n')).join('\n\n');
  const share=100*v.features/v.params;
  return `<section class="lab">${toolbar('Network map',7,'Stage '+(t+1)+' / 8')}
  ${Diagram.map(t,s.classes)}${Diagram.map(t,s.classes,true)}
  ${stats([['Input shape','224 × 224 × 3'],['Weighted layers','16 <em> · 13 conv + 3 FC</em>'],['Feature blocks','5 <em> · max pooling</em>'],['Total parameters',fmt(v.params)]])}</section>
  <div class="layout">${left}${right}</div>
  ${box('Where are the parameters?',`<div class="between small"><span><i class="dot" style="--dot:#31bba7"></i>Convolutions · ${fixed(share,1)}%</span><span><i class="dot" style="--dot:#8e90f7"></i>Dense · ${fixed(100-share,1)}%</span></div>
  <div class="band"><span style="width:${share}%"></span></div>
  <p class="small">The five blocks learn ${fmt(v.features)} parameters. The dense layers learn ${fmt(v.classifier)}. The first dense layer alone connects 25,088 inputs to 4,096 units.</p>
  <details class="stack" id="allLayers"><summary>All layers and shapes</summary>${table([...v.blocks.flatMap(b=>b.layers),...v.head],false)}</details>`,'','stack')}
  ${help('The map shows <strong>post-pooling shapes</strong>. Each stack represents the convolutions of a block. The drawing is schematic. ReLU and dropout add no parameters and are omitted.')}`;
}

function cnnView(s) {
  const r=M.conv(s.image,s.kernel,s.stride,s.pad,s.bias,s.relu), n=r.side, p=r.padded;
  const a=r.cells[s.step], row=Math.floor(s.step/n)+1, col=s.step%n+1;
  const grid=(side,txt,css='')=>`<div class="matrix ${css} ${side>5?'tight':''}" style="--cols:${side}">${txt}</div>`;
  const scale=Math.max(1,...r.cells.map(x=>Math.abs(x.value)));
  const cells=r.data.map((v,j)=>{
    const y=Math.floor(j/p)-s.pad,x=j%p-s.pad,inside=a.indices.includes(j)?' in-window':'';
    if(x<0||x>=5||y<0||y>=5)return `<span class="cell pad${inside}">0</span>`;
    return `<button class="cell${inside}" style="--shade:hsl(219 48% ${21+v*3}%)" data-pixel="${y*5+x}" aria-label="Pixel ${y+1}, ${x+1} is ${v}. Increase by one">${v}</button>`;
  }).join('');
  const pos=x=>`calc(${100*x/p}% + var(--gap) * ${x/p})`;
  const extent=`calc(${300/p}% - var(--gap) * ${1-3/p})`;
  const win=`<span class="window" style="left:${pos(a.x)};top:${pos(a.y)};width:${extent};height:${extent}"></span>`;
  const kernel=s.kernel.map((v,i)=>`<button class="cell filter-item" data-weight="${i}" aria-label="Filter weight ${i+1} is ${v}. Increase by one">${v}</button>`).join('');
  const output=r.cells.map(({value:v},j)=>`<button data-at="${j}" aria-pressed="${s.step===j}" class="cell ${s.step===j?'focus':''}" style="--shade:hsl(${v<0?340:180} 53% ${19+14*Math.abs(v)/scale}%)" aria-label="Output ${Math.floor(j/n)+1}, ${j%n+1} is ${v}">${v}</button>`).join('');
  const values=[...Object.keys(M.kernels),...(s.filter==='Custom'?['Custom']:[])];
  const sum=a.products.reduce((u,v)=>u+v,0);
  const matrixText=(items,len)=>list(items.length/len,i=>items.slice(i*len,(i+1)*len).join('  ')+'\n');
  report=`Convolution, one channel · 3 × 3 kernel\nStride ${s.stride} · Padding ${s.pad} · Bias ${s.bias} · ReLU ${s.relu?'on':'off'}\nInput\n${matrixText(s.image,5)}Kernel\n${matrixText(s.kernel,3)}Output\n${matrixText(r.cells.map(c=>c.value),n)}\nRow ${row}, column ${col}\nProducts: ${a.products.join(', ')}\nSum ${sum} plus bias (${s.bias}) = ${a.raw}\nOutput value = ${a.value}`;
  return `<div class="controls">${select('Filter','filter',values,s.filter)}${select('Stride','stride',[1,2],s.stride)}${select('Padding','pad',[0,1],s.pad)}${select('Bias','bias',[-3,-2,-1,0,1,2,3],s.bias)}
   <label class="ctrl"><input type="checkbox" id="relu" ${s.relu?'checked':''}>ReLU</label></div>
  <section class="lab">${toolbar('Sliding window',n*n-1,'Cell '+(s.step+1)+' / '+n*n)}
    <div class="grids"><article><h3>Input · 5 × 5</h3>${grid(p,cells+win)}<p>Tap to cycle 0 to 9</p></article>
    <article><h3>Kernel · 3 × 3</h3>${grid(3,kernel,'filter')}<p>Tap to cycle −5 to 5</p></article>
    <article><h3>Output · ${n} × ${n}</h3>${grid(n,output)}<p>Pick a cell to inspect</p></article></div>
    ${stats([['Row / column',row+' / '+col],['Weighted sum',sum],['Bias',s.bias],['Output value',a.value]])}
  </section>
  <div class="layout">
    ${box('Multiply matching cells',`<p class="small">Each pixel in the highlighted window multiplies the weight in the same position. Tap a kernel cell to change it from −5 through 5.</p>
     <div class="terms">${a.products.map((v,k)=>`<span>${a.patch[k]}×${s.kernel[k]<0?'('+s.kernel[k]+')':s.kernel[k]} = <b>${v}</b></span>`).join('')}</div>
     ${math('Sum of products + bias'+(s.relu?', then ReLU':''),`${sum} + (${s.bias}) = ${a.raw}`,s.relu?`max(0, ${a.raw}) = ${a.value}`:`Output = ${a.value}`)}`,`<span class="pill">Row ${row}, col ${col}</span>`)}
    ${box(icon('math')+'Output shape',`<p class="small">N is the input side, P is zero padding, K is the filter size and S is stride.</p>
      ${math('floor((N + 2P − K) / S) + 1',`floor((5 + 2 × ${s.pad} − 3) / ${s.stride}) + 1`,n+' × '+n+' × 1')}
      <p>One filter shares its 9 weights and one bias across the entire image. It has <strong>10 parameters</strong>.</p>`)}
  </div>${help('Like most CNN libraries, this lab uses cross-correlation. The kernel slides without flipping. Stride sets how far it moves, and padding adds a border of zeros.')}`;
}
const blue='#85afff',mint='#58e0c0',gold='#ffbc73';
const txt=(x,y,t,anc='middle')=>`<text class="charttext" x="${x}" y="${y}" text-anchor="${anc}">${t}</text>`;
const line=(x1,y1,x2,y2,c='#3a496b',extra='')=>`<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${c}" ${extra}/>`;
const dot=(x,y,c,r=4)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#111834" stroke-width="1.5"/>`;
const poly=(pts,c)=>`<polyline points="${pts.join(' ')}" stroke="${c}" stroke-width="2.8" stroke-linejoin="round" fill="none"/>`;
const key=(color,label)=>`<span><i class="dot" style="--dot:${color}"></i>${label}</span>`;
function trace(s,hist){
  const width=compact.matches?340:960, H=205, step=(width-82)/5;
  const mx=Math.max(.1,...hist.flatMap(t=>[Math.abs(t.c),Math.abs(t.h)]),Math.abs(s.c0),Math.abs(s.h0));
  const Y=y=>90-y/mx*68, X=i=>52+i*step;
  let art=list(5,i=>{const a=mx*(2-i)/2;return line(48,Y(a),width-20,Y(a),i===2?'#526181':'#354160')+txt(46,Y(a)+5,fixed(a,2),'end')});
  art+=list(6,i=>txt(X(i),H-8,i===0?'Start':'Day '+i));
  for(const [k,color,init] of [['c',blue,s.c0],['h',mint,s.h0]]){
    const pts=[init,...hist.map(r=>r[k])].map((v,i)=>[X(i),Y(v)]);
    art+=poly(pts,color)+pts.map(([x,y],i)=>dot(x,y,color,i===s.step+1?6:4)).join('');
  }
  art+=list(5,i=>`<g class="chartpick" role="button" tabindex="0" aria-label="Inspect day ${i+1}" data-at="${i}"><rect x="${X(i+1)-Math.min(step/2,25)}" width="${Math.min(step,45)}" y="7" height="168" rx="7" fill="${i===s.step?'#c2cfff20':'transparent'}"/>${i===s.step?line(X(i+1),6,X(i+1),175,'#e3e6ff','stroke-dasharray="3 4"'):''}</g>`);
  return `<div class="trace"><div class="legend">${key(blue,'Cell state c')}${key(mint,'Hidden state h')}</div><svg class="plot" role="group" aria-label="Cell and hidden states across five days" viewBox="0 0 ${width} ${H}">${art}</svg></div>`;
}
function lstmView(s) {
  const h=M.lstm(s.xs,s.w,s.h0,s.c0), a=h[s.step], g=M.gates[s.gate], w=s.w[s.gate];
  const op=g.key==='g'?'tanh':'σ',f=v=>fixed(v,5);
  report=`LSTM · one scalar unit\nInitial h = ${s.h0}, c = ${s.c0}\nGate weights (h, x, bias)\n`+M.gates.map((k,i)=>k.name+'  '+s.w[i].join(', ')).join('\n')+
    '\n\n'+h.map(d=>`Day ${d.t}  x = ${d.x}\nf = ${f(d.f)}   i = ${f(d.i)}   g = ${f(d.g)}   o = ${f(d.o)}\nc = ${f(d.c)}   h = ${f(d.h)}`).join('\n\n')+'\n\nc = f × c_prev + i × g\nh = o × tanh(c)';
  return `<section class="lab">${toolbar('Memory trace',4,'Day '+a.t+' / 5') }${trace(s,h)}
    ${stats([['Day '+a.t+' input x',a.x],['Previous h',f(a.prevH)],['New c',f(a.c)],['New h',f(a.h)]])}</section>
    <div class="layout">
    ${box('Day '+a.t+' gates',`<p class="small">Select a gate to see how its value is calculated.</p>
    <div class="gates">${M.gates.map((k,i)=>`<button data-gate="${i}" aria-pressed="${s.gate===i}">${k.name}<b>${fixed(a[k.key])}</b></button>`).join('')}</div>
    <p><strong>${g.name} (${g.key})</strong> · ${g.why}</p>
    ${math(`${g.key} = ${op}(Wₕ · h_prev + Wₓ · x + b)`,`${op}(${w[0]} × (${f(a.prevH)}) + ${w[1]} × (${a.x}) + (${w[2]}))`,`${op}(${f(a.z[s.gate])}) ≈ ${f(a[g.key])}`)}
    <p class="small">σ is the sigmoid function. Its values lie between 0 and 1. The candidate uses tanh, which ranges from −1 to 1.</p>`,`<span class="pill">Scalar LSTM</span>`)}
    ${box(icon('math')+'State update',math('c = f × c_prev + i × g',`${f(a.f)} × (${f(a.prevC)}) + ${f(a.i)} × (${f(a.g)})`,`c ≈ ${f(a.c)}`)+math('h = o × tanh(c)',`${f(a.o)} × tanh(${f(a.c)})`,`h ≈ ${f(a.h)}`)+`<p class="small">The next day receives both new states. Only displayed numbers are rounded.</p>`)}
    </div>
    ${box('Edit the sequence',`<p class="small">Change a day and all later states update. Press Enter or leave a field to apply. Use values between −10 and 10.</p>
    <div class="entryrow">${s.xs.map((x,i)=>`<label>Day ${i+1}${number('Day '+(i+1),'x'+i,x,-10,10)}</label>`).join('')}</div>
    <details id="weights"><summary>Initial states, weights and biases</summary>
    <div class="row"><label class="ctrl">Initial h ${number('Initial h','h0',s.h0,-1,1)}</label><label class="ctrl">Initial c ${number('Initial c','c0',s.c0,-10,10)}</label></div>
    <p class="tip">Initial h ranges from −1 to 1. Weights, biases and initial c range from −10 to 10.</p>
    <table class="wtable"><thead><tr><th>Gate</th><th>Wₕ</th><th>Wₓ</th><th>Bias</th></tr></thead><tbody>
    ${M.gates.map((k,j)=>`<tr><td>${k.name}</td>${s.w[j].map((val,i)=>`<td>${number(k.name+' '+['h weight','x weight','bias'][i],'w'+j+i,val,-10,10)}</td>`).join('')}</tr>`).join('')}</tbody></table></details>`,'','stack')}
    ${help('These are example weights for a single LSTM unit. A hidden state summarizes the sequence. Predicting a future measurement also requires a trained output rule.')}`;
}

function trainingPlot(hist,t,loss){
  const W=430,H=225, x=i=>37+i/(loss?60:6)*372;
  const ymax=loss?40:(hist.some(point=>6*point.w+point.b>12)?20:12), y=j=>190-j/ymax*170;
  let art=list(5,i=>line(37,y(i*ymax/4),409,y(i*ymax/4))+txt(28,y(i*ymax/4)+5,i*ymax/4,'end'));
  art+=list(7,i=>txt(x(i*(loss?10:1)),214,i*(loss?10:1)));
  const a=hist[t];
  if(!loss){
    art+=`<defs><clipPath id="bounds"><rect x="35" y="13" width="380" height="182"/></clipPath></defs><g clip-path="url(#bounds)">`;
    art+=M.samples.map(([i,j])=>line(x(i),y(j),x(i),y(i*a.w+a.b),'#c9b4fa','stroke-dasharray="3 3" stroke-width="2"')).join('');
    art+=line(x(0),y(a.b),x(6),y(6*a.w+a.b),mint,'stroke-width="3"')+'</g>';
    art+=M.samples.map(([i,j])=>dot(x(i),y(j),blue,6)).join('');
  }else{
    const ps=hist.map(a=>[x(a.t),y(a.mse)]);
    art+=poly(ps,'#46577d')+poly(ps.slice(0,t+1),gold)+line(x(t),16,x(t),190,'#a6b4d1','stroke-dasharray="3 4"')+dot(x(t),y(a.mse),gold,6);
  }
  return `<article><h3>${loss?'Mean squared error by step':'Predicted line and samples'}</h3><svg class="plot" viewBox="0 0 ${W} ${H}" role="img" aria-label="${loss?'Training error at step '+t+' is '+fixed(a.mse):'Line with slope '+fixed(a.w)+' and intercept '+fixed(a.b)}">${art}</svg>
   <div class="legend">${loss?key(gold,'Completed')+key('#6b80a5','Remaining'):key(blue,'Observed')+key(mint,'Prediction')}</div></article>`;
}
function gdView(s){
  const hist=M.train(s.rate),a=hist[s.step],n=hist[s.step+1],f=v=>fixed(v,5);
  report=`Full-batch gradient descent · ŷ = wx + b\nLearning rate: ${s.rate}  ·  Step ${s.step}\nSamples: ${M.samples.map(p=>'('+p.join(', ')+')').join(' ')}\nw = ${f(a.w)}   b = ${f(a.b)}\nMSE = ${f(a.mse)}\ndw = ${f(a.dw)}   db = ${f(a.db)}\n`+(n?`Next w = ${f(n.w)}   Next b = ${f(n.b)}`:'End of the 60-step demonstration.');
  return `<div class="controls">${select('Learning rate','rate',[.005,.01,.03,.05,.08],s.rate)}<span class="small">Linear regression · full batch</span></div>
  <section class="lab">${toolbar('Training',60,'Step '+s.step+' / 60')}
    <div class="plots">${trainingPlot(hist,s.step,false)}${trainingPlot(hist,s.step,true)}</div>
    ${slider('Step','step',0,60,s.step)}
    ${stats([['Weight w',f(a.w)],['Bias b',f(a.b)],['Slope gradient',f(a.dw)],['Mean squared error',f(a.mse)]])}</section>
    <div class="layout">${box('Prediction errors',`<p class="small">Predicted y = ${f(a.w)} × x + ${f(a.b)}. Each residual is predicted minus actual.</p>
    <table><thead><tr><th>x</th><th>Actual y</th><th>Predicted</th><th>Residual</th><th>Squared</th></tr></thead><tbody>${M.samples.map(([x,y])=>{
      const p=a.w*x+a.b;return `<tr><td>${x}</td><td>${y}</td><td>${fixed(p,3)}</td><td>${fixed(p-y,3)}</td><td>${fixed((p-y)**2,3)}</td></tr>`}).join('')}</tbody></table>
    ${math('MSE = Σ(predicted − actual)² / n',`${f(a.mse*5)} / 5`,`MSE ≈ ${f(a.mse)}`)}`)}
   ${box(icon('math')+(n?'Next update':'Final step'),`<p class="small">For residual e, the gradients are 2Σ(x × e) / n for w and 2Σe / n for b. Update both from the same batch.</p>`+
   (n?math('w_new = w − rate × dw',`${f(a.w)} − ${s.rate} × (${f(a.dw)})`,`w ≈ ${f(n.w)}`)+math('b_new = b − rate × db',`${f(a.b)} − ${s.rate} × (${f(a.db)})`,`b ≈ ${f(n.b)}`):
    math('Mean squared error at step 60',`Initial MSE = ${f(hist[0].mse)}`,`Final MSE ≈ ${f(a.mse)}`)+`<p>The demo ends at 60 updates. Try another learning rate to compare the same step.</p>`))}</div>
    ${help('Start at step 0 with a learning rate of 0.08. Watch the fitted line move above and below the samples. Then compare it with 0.03. A large rate can overshoot the minimum.')}`;
}
function metricsView(s){
  const auto=s.mode==='scores',values=auto?M.classify(s.threshold/100):s.counts;
  const [tp,fn,fp,tn]=values, m=M.metrics(values);
  const names=['True positive','False negative','False positive','True negative'],abbr=['TP','FN','FP','TN'];
  const details=[
    ['Accuracy','(TP + TN) / total',`${tp+tn} / ${m.n}`,m.accuracy],
    ['Precision','TP / (TP + FP)',`${tp} / ${tp+fp}`,m.precision],
    ['Recall','TP / (TP + FN)',`${tp} / ${tp+fn}`,m.recall],
    ['F1','2TP / (2TP + FP + FN)',`${2*tp} / ${2*tp+fp+fn}`,m.f1]
  ];
  const card=i=>`<div class="box ${i===1||i===2?'bad':''}"><b>${fmt(values[i])}</b><small>${names[i]} (${abbr[i]})</small></div>`;
  report=`Binary classification · ${auto?'threshold '+s.threshold+'%':'manual counts'}\nRows: actual. Columns: predicted. Positive first.\n`+abbr.map((a,i)=>a+' = '+values[i]).join('   ')+'\n\n'+details.map(([k,t,n,v])=>k+' = '+t+' = '+n+' = '+percent(v)).join('\n');
  return `<div class="controls"><div class="seg"><button data-mode="scores" aria-pressed="${auto}">Threshold demo</button><button data-mode="counts" aria-pressed="${!auto}">Enter counts</button></div>
  <span class="small">${auto?'Predict positive when the score meets or exceeds the threshold.':'Use whole numbers from 0 to 99,999.'}</span></div>
  ${auto?'':`<div class="entryrow">${values.map((v,i)=>`<label>${abbr[i]}${number(names[i],'count'+i,v,0,99999,1)}</label>`).join('')}</div>`}
  <section class="lab"><div class="toolbar"><div class="caption">${icon('metrics')}Binary classifier</div><span class="darktag">${fmt(m.n)} samples</span></div>
  <div class="compare"><div class="cm"><span></span><span>Predicted +</span><span>Predicted −</span><span>Actual +</span>${card(0)}${card(1)}<span>Actual −</span>${card(2)}${card(3)}</div>
    <div>${auto?[1,0].map(y=>`<h3>Actual ${y?'positive':'negative'} scores</h3><div class="scores">${M.predictions.filter(p=>p[1]===y).map(([p])=>`<span class="${p>=s.threshold/100?'picked':''}" aria-label="${p}, predicted ${p>=s.threshold/100?'positive':'negative'}">${Math.round(100*p)}%</span>`).join('')}</div>`).join('')+'<div class="muted">Highlighted scores are predicted positive.</div>':
    `<h3>Reading this matrix</h3><p class="muted">Rows are actual labels. Columns are predicted labels. The green diagonal contains the correct predictions.</p><br><h3>${fmt(tp+tn)} correct · ${fmt(fp+fn)} incorrect</h3>`}</div></div>
    ${auto?slider('Threshold','threshold',0,100,s.threshold,'%'):''}${stats(details.map(([k,t,n,v])=>[k,percent(v)]),'metrics')}</section>
    <div class="layout">${box('Metric calculations',`<table><thead><tr><th>Metric</th><th>Formula</th><th>Counts</th><th>Result</th></tr></thead><tbody>${details.map(([k,t,n,v])=>`<tr><td>${k}</td><td>${t}</td><td>${n}</td><td>${percent(v)}</td></tr>`).join('')}</tbody></table><p class="small">A zero denominator is shown as undefined. Percentages are rounded to two decimal places.</p>`)}
    ${box(icon('book')+'Precision vs. recall',`<p>Of the <strong>${tp+fp}</strong> predicted positives, <strong>${tp}</strong> are correct. Precision is ${percent(m.precision).toLowerCase()}.</p><br><p>Of the <strong>${tp+fn}</strong> actual positives, <strong>${tp}</strong> were found. Recall is ${percent(m.recall).toLowerCase()}.</p>`)}</div>
    ${help('An actual label is the known answer. A prediction is the model’s decision. Raising the threshold can reduce false positives, but it can also miss more real positives.')}`;
}

const views={vgg:vggView,cnn:cnnView,lstm:lstmView,gd:gdView,metrics:metricsView};
function paintNav(){
  $('nav').innerHTML=Object.entries(topics).map(([k,t])=>`<button data-page="${k}" ${k===tab?'aria-current="page"':''}>${icon(k)}<span class="full">${t[0]}</span><span class="short">${t[1]}</span></button>`).join('');
}
function draw(restore=true){
  const active=document.activeElement, keep=restore&&lab.contains(active);
  const q=keep?active.closest('[data-stage],[data-act],[data-at],[data-layer],[data-gate],[data-pixel],[data-weight],[data-mode],input,select,summary'):null;
  const data=q&&Object.keys(q.dataset)[0];
  const selector=q?(q.id?'#'+q.id:q.tagName==='SUMMARY'?'#'+q.parentNode.id+' summary':data?'[data-'+data+'="'+q.dataset[data]+'"]'+(data==='layer'?' button':''):''):'';
  const open=Array.from(lab.querySelectorAll('details[open]'),x=>x.id);
  const content=`<div class="titlebar"><div class="intro"><h1>${topics[tab][2]}</h1><p>${topics[tab][3]}</p></div><div class="tools">
    <button class="btn" data-act="reset" title="Reset experiment" aria-label="Reset experiment">${icon('reset')}Reset</button>
    <button class="btn" data-act="notes" title="Study notes" aria-label="Study notes">${icon('notes')}Study notes</button></div></div>`+views[tab](states[tab]);
  lab.innerHTML=content;
  for(const id of open){const d=$('#'+id);if(d)d.open=true}
  if(selector){
    const nodes=lab.querySelectorAll(selector);
    [...nodes].find(e=>e.getClientRects().length)?.focus({preventScroll:true});
  }
}
// Update only the diagram and calculated panels while the user drags a slider.
function dragDraw(input){
  const wrapper=document.createElement('div');
  wrapper.innerHTML=views[tab](states[tab]);
  const parts=tab==='gd'?['.plots','.stats','.layout','.toolbar']:['.compare','.stats','.layout'];
  for(const part of parts) lab.querySelector(part).replaceWith(wrapper.querySelector(part));
  input.nextElementSibling.textContent=input.value+(tab==='metrics'?'%':'');
}
function stop(){clearInterval(timer);timer=null}
function step(n){
  const s=states[tab];s.step=Math.min(limit,Math.max(n,0));
  if(tab==='vgg')s.layer=0;
  if(s.step>=limit)stop();
}
function play(){
  if(timer){stop();draw();return}
  if(states[tab].step===limit)step(0);
  timer=setInterval(()=>{step(states[tab].step+1);draw()},({vgg:1650,cnn:900,lstm:1750,gd:420})[tab]);
  draw();
}
function go(t){
  if(!Object.hasOwn(topics,t))return;
  stop();tab=t;paintNav();draw(false);
  if(location.hash!=='#'+tab){try{history.replaceState(null,'','#'+tab)}catch{}}
}
$('nav').onclick=e=>{const b=e.target.closest('[data-page]');if(b){go(b.dataset.page);$('nav [aria-current]').focus({preventScroll:true})}};
window.addEventListener('hashchange',()=>go(location.hash.slice(1)));
compact.addEventListener?.('change',()=>draw());
document.addEventListener('visibilitychange',()=>{if(document.hidden&&timer){stop();draw(false)}});
lab.addEventListener('keydown',e=>{
  if(e.target.matches('g[role=button]')&&['Enter',' '].includes(e.key)){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}
  if(e.target.matches('input[type=number]')&&e.key==='Enter')e.target.blur();
});
lab.addEventListener('click',e=>{
  const target=e.target.closest('[data-act],[data-stage],[data-at],[data-layer],[data-pixel],[data-weight],[data-gate],[data-mode]');
  if(!target)return;
  const d=target.dataset,s=states[tab];
  if(d.act==='play'){play();return}
  stop();
  if(d.act==='prev')step(s.step-1);
  if(d.act==='next')step(s.step+1);
  if(d.act==='reset')states[tab]=defaults[tab]();
  if(d.act==='notes'){draw();showNotes();return}
  if(d.stage!=null)step(+d.stage);
  if(d.at!=null)step(+d.at);
  if(d.layer!=null)s.layer=+d.layer;
  if(d.pixel!=null)s.image[d.pixel]=(s.image[d.pixel]+1)%10;
  if(d.weight!=null){
    s.kernel[d.weight]=s.kernel[d.weight]>=5?-5:s.kernel[d.weight]+1;
    s.filter=Object.keys(M.kernels).find(k=>String(M.kernels[k])===String(s.kernel))||'Custom';
  }
  if(d.gate!=null)s.gate=+d.gate;
  if(d.mode)s.mode=d.mode;
  draw();
});
lab.addEventListener('input',e=>{
  if(e.target.type==='range'){stop();states[tab][e.target.id]=+e.target.value;dragDraw(e.target)}
});
lab.addEventListener('focusin',e=>{
  if(e.target.matches('input,select,summary')&&timer){
    stop();const btn=lab.querySelector('.play');if(btn)btn.innerHTML=icon('play')+'Play';
  }
});
lab.addEventListener('change',e=>{
  const el=e.target, k=el.id, s=states[tab], v=+el.value;
  if(el.type==='range')return;
  stop();
  if(el.type==='number'){
    if(!el.checkValidity()){
      const before=el.defaultValue;
      el.value=before;
      const err=document.createElement('p');
      err.className='tip';err.style.color='var(--red)';err.setAttribute('role','alert');
      err.textContent='Use '+(el.step==='1'?'a whole number':'a number')+' from '+el.min+' to '+el.max+'. Restored '+before+'.';
      el.closest('.entryrow,.wtable,.row').after(err);
      setTimeout(()=>err.remove(),5000);return
    }
    if(k.startsWith('count'))s.counts[+k.at(-1)]=v;
    else if(k[0]==='x')s.xs[+k[1]]=v;
    else if(k[0]==='w')s.w[+k[1]][+k[2]]=v;
    else s[k]=v;
    const view=document.createElement('div');view.innerHTML=views[tab](s);
    // Keep the editor in place when moving directly to the next input.
    for(const part of ['.lab','.layout'])lab.querySelector(part).replaceWith(view.querySelector(part));
    el.defaultValue=el.value;
    return;
  }
  if(k==='filter'){s.filter=el.value;s.kernel=[...M.kernels[s.filter]];s.step=0}
  else if(k==='relu')s.relu=el.checked;
  else{s[k]=v;if(['pad','stride'].includes(k))s.step=0}
  draw();
});
function theme(dark){
  document.documentElement.dataset.theme=dark?'dark':'light';
  $('#theme').innerHTML=icon(dark?'sun':'moon');
  $('#theme').title=dark?'Light theme':'Dark theme';
}
$('#theme').onclick=()=>{const dark=document.documentElement.dataset.theme!=='dark';saveKey('dark',dark);theme(dark)};
function dialog(title,body){
  if(timer){stop();draw()}
  modal.innerHTML=`<div class="sectionhead"><h2 id="dialogTitle">${title}</h2><button class="icon" data-dlg="close" aria-label="Close">${icon('close')}</button></div>${body}`;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function showNotes(){
  dialog('Study notes',`<p>Save the current experiment and its calculations as a text file.</p>
    <textarea readonly aria-label="Experiment notes"></textarea><div class="flexend"><button class="btn" data-dlg="copy">${icon('copy')}Copy</button><button class="primary" data-dlg="save">${icon('download')}Download .txt</button></div>`);
  modal.querySelector('textarea').value='LayerLab · '+topics[tab][2]+'\n\n'+report;
}
$('#about').onclick=()=>dialog('About LayerLab',`<p>Explore five ideas using small, editable examples. Each experiment runs in your browser. The diagrams illustrate calculations and do not run pretrained networks.</p>
<p>Open <strong>Study notes</strong> to save your numbers. Practice answers and theme are saved on this device if storage is available. No account or API key is needed in the offline edition.</p>
<h3>References</h3><ul>
<li><a target="_blank" rel="noreferrer" href="https://arxiv.org/abs/1409.1556">VGG paper · configuration D</a></li>
<li><a target="_blank" rel="noreferrer" href="https://docs.pytorch.org/docs/stable/generated/torch.nn.Conv2d.html">PyTorch · Conv2d</a></li>
<li><a target="_blank" rel="noreferrer" href="https://docs.pytorch.org/docs/stable/generated/torch.nn.LSTM.html">PyTorch · LSTM</a></li>
<li><a target="_blank" rel="noreferrer" href="https://developers.google.com/machine-learning/crash-course/linear-regression/gradient-descent">Google · Gradient descent</a></li>
<li><a target="_blank" rel="noreferrer" href="https://scikit-learn.org/stable/modules/generated/sklearn.metrics.confusion_matrix.html">scikit-learn · Confusion matrix</a></li></ul>
<p class="small">LayerLab 1.0 · MIT license</p>`);
const quiz=Object.entries(Questions).flatMap(([k,qs])=>qs.map(q=>[k,...q]));
let progress=loadKey('quiz',{}),qIndex=0;
if(!progress||typeof progress!=='object'||Array.isArray(progress))progress={};
const answered=()=>quiz.filter((q,i)=>Number.isInteger(progress[i])).length;
function updateScore(){$('#practice').innerHTML=icon('book')+'Practice <span class="total">'+answered()+'/'+quiz.length+'</span>'}
function practice(){
  const [k,prompt,options,answer,reason]=quiz[qIndex],choice=progress[qIndex],done=choice!=null;
  const strip=list(quiz.length,j=>`<span class="${j===qIndex?'active':progress[j]==null?'':progress[j]===quiz[j][3]?'right':'wrong'}"></span>`);
  dialog('Practice',`<div class="progress">${strip}</div><div class="between"><span class="pill">${topics[k][0]}</span><span class="small">${answered()} of ${quiz.length} answered</span></div>
  <h3>${prompt}</h3>
  ${options.map((opt,i)=>`<button data-answer="${i}" class="answer ${done?(i===answer?'correct':i===choice?'miss':''):''}" ${done?'disabled':''}><span>${String.fromCharCode(65+i)}</span>${opt} ${done&&i===answer?icon('check'):''}</button>`).join('')}
  ${done?`<div class="learn" role="status"><p><strong>${choice===answer?'Correct.':'The answer is '+String.fromCharCode(65+answer)+'.'}</strong> ${reason}</p></div>`:''}
  <div class="between"><button class="link" data-dlg="review">Open experiment</button>
  <button class="primary" data-dlg="next" ${done?'':'disabled'}>${answered()===quiz.length?'View score':'Next question'}</button></div>`);
}
function showScore(){
  const good=quiz.filter((q,i)=>q[3]===progress[i]).length;
  dialog('Practice results',`<h3>${good} of ${quiz.length} correct</h3>
  ${Object.keys(topics).map(k=>`<div class="listfoot"><strong>${topics[k][0]}</strong><span>${quiz.filter((q,i)=>q[0]===k&&progress[i]===q[3]).length} / ${Questions[k].length}</span></div>`).join('')}
  <div class="between"><button class="link" data-dlg="close">Back to lab</button><button class="primary" data-dlg="restart">Practice again</button></div>`);
}
$('#practice').onclick=()=>{
  if(answered()===quiz.length)return showScore();
  qIndex=quiz.findIndex((q,i)=>q[0]===tab&&progress[i]==null);
  if(qIndex===-1)qIndex=quiz.findIndex((q,i)=>progress[i]==null);
  practice();
};
modal.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset.dlg;
  if(d==='close')modal.close();
  if(d==='review'){modal.close();go(quiz[qIndex][0]);lab.scrollIntoView()}
  if(d==='copy'){
    const area=modal.querySelector('textarea');
    try{await navigator.clipboard.writeText(area.value);b.textContent='Copied'}
    catch{area.select();b.textContent='Select and copy'}
  }
  if(d==='save'){
    const url=URL.createObjectURL(new Blob([modal.querySelector('textarea').value],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');link.download='LayerLab-'+tab+'.txt';link.href=url;link.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  if(b.dataset.answer!=null&&progress[qIndex]==null){
    progress[qIndex]=+b.dataset.answer;saveKey('quiz',progress);updateScore();practice();modal.querySelector('[data-dlg=next]').focus();
  }
  if(d==='next'){
    if(answered()===quiz.length){showScore();return}
    do{qIndex=(qIndex+1)%quiz.length}while(progress[qIndex]!=null);
    practice();modal.querySelector('.answer').focus();
  }
  if(d==='restart'){progress={};saveKey('quiz',progress);updateScore();$('#practice').onclick()}
};
theme(loadKey('dark',false));
updateScore();paintNav();draw(false);
