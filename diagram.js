/* Vector artwork. Width and depth are schematic, the printed shapes are exact. */
const Diagram = (() => {
  const colors=['#ecb18f','#62a7ff','#38dfd1','#ac91ff','#ffb667','#fe829e','#97acff','#61e4c1'];
  const names=['Input','Block 1','Block 2','Block 3','Block 4','Block 5','Dense','Output'];
  const shapes=['224² × 3','112² × 64','56² × 128','28² × 256','14² × 512','7² × 512','3 FC layers',''];
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  function defs(id){
    return `<defs>
      <linearGradient id="${id}sky" x2="0" y2="1"><stop stop-color="#728eff"/><stop offset=".45" stop-color="#ffacb5"/><stop offset=".77" stop-color="#ffe1a7"/><stop offset="1" stop-color="#bf7ace"/></linearGradient>
      <pattern id="${id}dots" width="19" height="19" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#8eafff" opacity=".24"/></pattern>
      <linearGradient id="${id}skyline" x2="1" y2=".6"><stop stop-color="#1c2756"/><stop offset="1" stop-color="#0f162e"/></linearGradient>
      <radialGradient id="${id}halo"><stop stop-color="#515be6" stop-opacity=".16"/><stop offset="1" stop-color="#515be6" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}rain"><stop stop-color="#010515" stop-opacity=".68"/><stop offset="1" stop-color="#010515" stop-opacity="0"/></radialGradient>
      ${colors.map((c,i)=>`<linearGradient id="${id}g${i}" x1="0" y1="0" x2=".86" y2="1"><stop stop-color="${c}"/><stop offset=".5" stop-color="${c}" stop-opacity=".71"/><stop offset="1" stop-color="${c}" stop-opacity=".36"/></linearGradient>
      <radialGradient id="${id}a${i}"><stop stop-color="${c}" stop-opacity=".42"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}
    </defs>`;
  }
  function photo(id){
    return `<g transform="matrix(.80 .22 0 1 -43 -64)">
      <rect width="108" height="104" rx="3" fill="url(#${id}sky)"/>
      <circle cx="72" cy="42" r="15" fill="#fff4c7"/>
      <path fill="#a575ab" d="M0 58 14 47 22 54 35 35 46 46 52 43 66 54 77 46 91 58 104 49 108 51V104H0Z"/>
      <path fill="#674c97" d="M0 69 7 55 17 61 38 44 46 54 52 53 64 64 74 61 83 64 99 55 108 60V104H0Z"/>
      <path fill="#ffcfce" d="m24 55 14-11 8 10-8-5-3 5-2-2Z"/>
      <path fill="#373568" d="M0 63 19 72 37 61 57 73 74 77 92 65 108 71V104H0Z"/>
      <path fill="#171f46" d="M0 68Q32 74 53 88L81 78 98 75 108 71V104H0Z"/>
      ${range(16,i=>{const x=i*7+2,y=72+Math.min(x,108-x)*.30,h=8+12*(.5+.5*Math.sin(i*9));return `<path d="M${x-3} ${y+2}l3 -${h}l3 ${h}Z" fill="#171f46"/>`})}
      <rect width="108" height="104" rx="3" fill="none" stroke="#fff" stroke-opacity=".65" stroke-width="1.6"/>
    </g>`;
  }
  function volume(i,id){
    const c=colors[i], h=[0,118,102,85,68,52][i], n=i<=2?2:3;
    const w=[0,68,60,54,46,39][i],gap=[0,17,20,18,21,24][i], ngrid=[0,9,8,7,6,5][i];
    let s='';
    for(let k=0;k<n;k++){
      const x=(k-(n-1)/2)*gap-w/2, y=-h/2-w*.19-(k-(n-1)/2)*5;
      s+=`<g transform="matrix(1 .38 0 1 ${x} ${y})">
        <path d="M0 0l7 -5h${w}l-7 5Z" fill="${c}" fill-opacity=".92" stroke="${c}"/>
        <path d="M${w} 0l7 -5v${h}l-7 5Z" fill="${c}" fill-opacity=".34" stroke="${c}" stroke-opacity=".8"/>
        <rect width="${w}" height="${h}" fill="#0b1634" fill-opacity=".66"/>
        <rect width="${w}" height="${h}" fill="url(#${id}g${i})" stroke="${c}" stroke-width="1.5"/>
        <path d="${range(ngrid-1,l=>'M'+w*(l+1)/ngrid+' 0V'+h+'M0 '+h*(l+1)/ngrid+'H'+w)}" stroke="#fff" stroke-width=".72" opacity=".31"/>
        <path d="M0 ${h}V0H${w}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".68"/>
        ${k===n-1?range(ngrid*ngrid,t=>Math.cos(t*21+i*7)>.31?`<rect x="${(t%ngrid)*w/ngrid}" y="${Math.floor(t/ngrid)*h/ngrid}" width="${w/ngrid}" height="${h/ngrid}" fill="${t%2?'#f2ffff':'#111945'}" opacity=".13"/>`:''):''}
      </g>`;
    }
    return s;
  }
  function classifier(){
    const levels=[7,5,3], xy=(col,k)=>[(col-1)*33,(k-(levels[col]-1)/2)*16];
    return range(2,col=>range(levels[col],a=>range(levels[col+1],b=>`<path d="M${xy(col,a)}L${xy(col+1,b)}" stroke="#9caeff" opacity=".42"/>`)))+
      range(3,col=>range(levels[col],i=>{const [x,y]=xy(col,i);return `<circle cx="${x}" cy="${y}" r="4.5" fill="${['#868df9','#a2b5ff','#c9dfff'][col]}" stroke="#d3e1ff" stroke-width=".9"/>`}));
  }
  function output(){
    return [54,28,17,13,9,5].map((n,i)=>`<rect x="-27" y="${i*13-35}" width="54" height="7" rx="3.5" fill="#364568"/><rect x="-27" y="${i*13-35}" width="${n}" height="7" rx="3.5" fill="${i===0?'#66e8ce':'#8296ca'}"/>`).join('');
  }
  function map(selected,classes,small=false,poster=false){
    const id=poster?'p':small?'m':'d', w=small?392:1160, h=small?320:247;
    const step=small?96:146;
    const centers=names.map((_,i)=>[small?52+(i<4?i:7-i)*step:69+i*step,small?(i<4?59:221):98]);
    const labels=shapes.slice();labels[7]=classes.toLocaleString('en-US')+' classes';
    let body=defs(id);
    if(poster)body+=`<rect width="${w}" height="${h}" rx="18" fill="url(#${id}skyline)"/><rect width="${w}" height="${h}" fill="url(#${id}dots)"/>`;
    body+=`<ellipse cx="${w/2}" cy="${h/2}" rx="${w/2}" ry="${h*.8}" fill="url(#${id}halo)"/>`;
    for(let i=1;i<8;i++){
      const [x,y]=centers[i-1], [xx,yy]=centers[i], dir=Math.sign(xx-x);
      const color=i<=selected?'#98b9ed':'#546488';
      if(dir){
        const a=x+dir*(small?34:56), b=xx-dir*(small?34:56);
        body+=`<path d="M${a} ${y}H${b}" stroke="${color}" stroke-width="1.6" stroke-dasharray="3 3"/><path d="M${b-dir*5} ${y-4}l${dir*5} 4 -${dir*5} 4" fill="none" stroke="${color}" stroke-width="1.8"/>`;
      } else {
        body+=`<path d="M${x+35} ${y}H387V${yy}H${x+34}" stroke="${color}" stroke-width="1.2" stroke-dasharray="3 3" fill="none"/><path d="M${x+39} ${yy-4}l-5 4 5 4" fill="none" stroke="${color}" stroke-width="1.8"/>`;
      }
    }
    centers.forEach(([x,y],i)=>{
      const active=i===selected,c=colors[i], scale=small?.585:1,dy=small?65:104;
      const art=i===0?photo(id):i<6?volume(i,id):i===6?classifier():output();
      const attrs=poster?'':`role="button" aria-label="${names[i]}, ${labels[i]}" tabindex="0" aria-pressed="${active}" data-stage="${i}"`;
      body+=`<g transform="translate(${x} ${y})" class="module" ${attrs}>
        <rect class="area" fill="transparent" rx="12" x="${small?-44:-66}" y="${small?-57:-93}" width="${small?88:132}" height="${small?151:236}"/>
        <g transform="scale(${scale})">
          <ellipse cy="65" rx="70" ry="15" fill="url(#${id}rain)"/>
          <ellipse rx="87" ry="100" opacity="${active?1:.32}" fill="url(#${id}a${i})"/>
          ${art}
        </g>
        ${active?`<rect x="${small?-34:-45}" y="${dy-(small?15:19)}" width="${small?68:90}" height="${small?21:26}" rx="${small?8:10}" fill="${c}" fill-opacity=".18" stroke="${c}" stroke-opacity=".52"/>`:''}
        <g font-family="Arial, sans-serif" text-anchor="middle">
          <text y="${dy}" fill="${active?c:'#eef2ff'}" font-weight="bold" font-size="${small?14:16}">${names[i]}</text>
          <text y="${dy+(small?22:25)}" fill="#b7c2dc" font-size="${small?12.5:15}">${labels[i]}</text>
        </g>
      </g>`;
    });
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" class="netmap ${small?'narrow':'wide'}" role="${poster?'img':'group'}" aria-label="VGG16 stages, with shapes after pooling">${body}</svg>`;
  }
  return {map,names,colors};
})();
if(typeof module!=='undefined' && module.exports) module.exports=Diagram;
