// Viewer of the link map that ExportAllModulesIntoHTML.dxl exports. It is copied to DoorsExport\LinkMap.
// The data files call LM.index, LM.links and LM.texts. They are scripts because a page that is opened
// from the disk (file://) is not allowed to read other files in any other way.
'use strict';
let D=null,failed=0,app=null;const LINKS=[],DIR='LinkMap/';
const LM={index(d){D=d},links(i,a){LINKS[i]=a},texts(i,a){if(app)app.texts(i,a)}};
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),nf=n=>n.toLocaleString();
const load=src=>new Promise(done=>{const s=document.createElement('script');s.src=DIR+src;s.onload=()=>{s.remove();done(true)};s.onerror=()=>{s.remove();done(false)};document.head.append(s)});
async function loadAll(names,at,step){let k=0,bad=0;await Promise.all(Array.from({length:at},async()=>{while(k<names.length){const n=names[k++];if(!await load(n))bad++;if(step)step(k)}}));return bad}
// ---------- Opening screen ----------
// Shows the progress and stays for at least 2.8 s, unless it is clicked, a key is pressed or the system asks for less motion
const intro=(()=>{const el=$('intro'),y=[30,98,172,250,332],w=[44,84,124,164,204],c=['#f6f7f9','#fbd065','#13c9ba','#8abbff','#bdadff'];let skip,h='';
 for(let i=4;i>=0;i--){h+='<div style="--y:'+y[i]+'px;--w:'+w[i]+'px;--c:'+c[i]+';--t:'+(.1+(4-i)*.13)+'s"></div>'; // the lowest floor first, so that the upper ones cover it
  if(i)for(let k=0,n=i+2;k<n;k++){const f=(k+.5)/n-.5,a=f*w[i-1]*1.1,b=f*w[i]*1.25,d=y[i]-y[i-1];
   h+='<s style="--y:'+y[i-1]+'px;--x:'+a+'px;--h:'+Math.hypot(b-a,d)+'px;--a:'+Math.atan2(a-b,d)+'rad;--c:'+c[i]+';--t:'+(.75+i*.12+k*.03)+'s"></s>'}}
 $('tower').innerHTML=h;
 const wait=matchMedia('(prefers-reduced-motion:reduce)').matches?Promise.resolve():Promise.race([new Promise(r=>setTimeout(r,2800)),new Promise(r=>skip=r)]);
 el.onclick=e=>{if(!e.target.closest('a')&&skip)skip()};const key=e=>{if(skip&&e.key!=='Tab'&&!(e.target.closest&&e.target.closest('a')))skip()};addEventListener('keydown',key);
 return{step(part,text){$('bar').firstChild.style.transform='scaleX('+part+')';$('stage').textContent=text},
  async end(){await wait;removeEventListener('keydown',key);el.classList.add('out');setTimeout(()=>el.remove(),800)}}})();
(async()=>{
 if(!await load('index.js')||!D){$('cnt').textContent='There is no link data. Run "Export all modules in folder to HTML" in DOORS first.';intro.end();return}
 const n=D.exported.length;
 failed=await loadAll(D.exported.map(i=>'links_'+i+'.js'),8,k=>intro.step(k/n*.9,'Loading module '+k+' of '+n));
 intro.step(.95,'Building the map');await new Promise(r=>setTimeout(r,30)); // lets the browser show the text first
 try{app=start()}catch(e){intro.end();throw e}
 intro.step(1,app?nf(app.n)+' objects, '+nf(app.links)+' links':'');intro.end().then(()=>app&&app.enter());
 if(app)loadAll(D.exported.map(i=>'texts_'+i+'.js'),3); // the texts are only needed for reading and searching, so they come last
})();

function start(){
// ---------- Data ----------
// D.levels: "name:text,text;..."  D.modules: the paths of all modules by index  D.exported: the indexes of the exported modules
// LINKS[index]: [[absolute number, ID, flag, [target module index, target absolute number, ...]], ...]
// flag: 0 not a requirement, 1 requirement, 2 derived requirement
const PAL=['#f6f7f9','#fbd065','#13c9ba','#8abbff','#bdadff','#d69fd6','#d1980b','#a7b6c2'];
const DEF=D.levels.split(';').map(s=>{const p=s.split(':');return[p[0].trim(),(p[1]||'').split(',').map(t=>t.trim().toUpperCase()).filter(Boolean)]});
DEF.push(['Other',[]]);const OTHER=DEF.length-1;
const MODS=D.exported.filter(i=>LINKS[i]&&LINKS[i].length).map(idx=>{const path=D.modules[idx],objs=LINKS[idx],name=path.split('/').pop(),up=name.toUpperCase();
 let d=DEF.findIndex(l=>l[1].some(t=>up.includes(t)));if(d<0)d=OTHER;return{idx,path,name,d,objs,n:objs.length}});
const used=[...new Set(MODS.map(m=>m.d))].sort((a,b)=>a-b),LV=used.map((d,i)=>[DEF[d][0],PAL[i%PAL.length]]),nl=LV.length;
const COL=LV.map(l=>[1,3,5].map(i=>parseInt(l[1].slice(i,i+2),16)));
const O=[],M_=[],byAbs=new Map,read=new Set(D.exported);   // O: object records, M_: module of each object
MODS.forEach((m,mi)=>{m.i=mi;m.lv=used.indexOf(m.d);m.first=O.length;const a=new Map;byAbs.set(m.idx,a);
 for(const o of m.objs){a.set(o[0],O.length);O.push(o);M_.push(mi)}m.objs=null;LINKS[m.idx]=null});
const N=O.length,ID=i=>O[i][1],TXT=new Array(N).fill(''),TX=i=>TXT[i],lvOf=i=>MODS[M_[i]].lv,ext=new Map;
let ea=[],eb=[];
for(let i=0;i<N;i++){const to=O[i][3],s=ea.length;for(let k=0;k<to.length;k+=2){const mm=byAbs.get(to[k]),t=mm&&mm.get(to[k+1]);
  if(t!==undefined){let dup=t===i;for(let j=s;j<ea.length;j++)if(eb[j]===t)dup=true;if(!dup){ea.push(i);eb.push(t)}}
  else if(!read.has(to[k])){if(!ext.has(i))ext.set(i,[]);ext.get(i).push(D.modules[to[k]]+' #'+to[k+1])}}} // a missing object of an exported module is a deleted one
const E=ea.length,EA=Uint32Array.from(ea),EB=Uint32Array.from(eb);ea=eb=null;
function csr(from,to){const s=new Uint32Array(N+1),t=new Uint32Array(E);for(let e=0;e<E;e++)s[from[e]+1]++;for(let i=0;i<N;i++)s[i+1]+=s[i];
 const p=s.slice();for(let e=0;e<E;e++)t[p[from[e]]++]=to[e];return{s,t}}
const UP=csr(EA,EB),DOWN=csr(EB,EA),deg=(g,i)=>g.s[i+1]-g.s[i];   // out-links lead up, in-links lead down
const OR=new Uint8Array(N);let orCount=0;
for(let i=0;i<N;i++){const m=MODS[M_[i]];if(O[i][2]===1&&m.lv>0&&m.d!==OTHER&&!deg(UP,i)&&!ext.has(i)){OR[i]=1;orCount++}}
$('cnt').textContent=D.root+'  |  '+D.date+'  |  '+nf(N)+' objects  |  '+nf(E)+' links  |  '+MODS.length+' modules'+(D.partial?'  |  The export is not finished, so the map is incomplete':'')+(failed?'  |  '+failed+' data files could not be read':'');
// ExportAllModulesIntoHTML writes <folder path>/<module>.html with an anchor X<Absolute Number> for every object
const href=(m,i)=>m.path.split('/').filter(Boolean).map(encodeURIComponent).join('/')+'.html'+(i===undefined?'':'#X'+O[i][0]);

// ---------- Impact: hop[i] < 0 upper objects that affect the selection, > 0 lower objects that it affects ----------
const NONE=32767,hop=new Int16Array(N).fill(NONE);let sel=null,chain=[],dir='both',maxHop=0;
function trace(){hop.fill(NONE);chain=[];if(!sel)return;
 const walk=(g,sign)=>{let q=sel.seeds,h=0;while(q.length&&(!maxHop||h<maxHop)){h++;const nx=[];
   for(const i of q)for(let k=g.s[i];k<g.s[i+1];k++){const t=g.t[k];if(hop[t]===NONE){hop[t]=sign*h;chain.push(t);nx.push(t)}}q=nx}};
 for(const i of sel.seeds){hop[i]=0;chain.push(i)}
 if(dir!=='down')walk(UP,-1);if(dir!=='up')walk(DOWN,1)}
const inPath=e=>{const a=hop[EA[e]],b=hop[EB[e]];return a!==NONE&&b!==NONE&&a*b>=0};

// ---------- Layouts: pos holds x, y, z and a random delay for the transition of each object ----------
const TW=2048,TH=Math.max(1,Math.ceil(N/TW)),rnd=new Float32Array(N).map(()=>Math.random()),GA=2.399963;
const blank=()=>{const p=new Float32Array(TW*TH*4);for(let i=0;i<N;i++)p[i*4+3]=rnd[i];return p};
const put=(p,i,x,y,z)=>{p[i*4]=x;p[i*4+1]=y;p[i*4+2]=z};
const ring=(g,c,x,y,z,r,a)=>{const n=r>12?72:28;for(let k=0;k<n;k++){const p=j=>[x+Math.cos(j*2*Math.PI/n)*r,y,z+Math.sin(j*2*Math.PI/n)*r];g.push([c,p(k),p(k+1),a])}};
function pack(cs,gap){ // Places circles {r} next to each other around 0,0, the largest in the middle. Returns the radius around all.
 cs.sort((a,b)=>b.r-a.r);let R=0;const big=cs.length>400;
 cs.forEach((c,k)=>{c.x=c.y=0;if(big){const d=(cs[0].r+gap)*1.9*Math.sqrt(k);c.x=Math.cos(k*GA)*d;c.y=Math.sin(k*GA)*d}
  else if(k)for(let s=1;;s++){const d=(c.r+gap)*.16*Math.sqrt(s)*2,a=s*GA;c.x=Math.cos(a)*d;c.y=Math.sin(a)*d;let ok=true;
   for(let j=0;j<k&&ok;j++){const q=cs[j],w=c.r+q.r+gap;if((c.x-q.x)**2+(c.y-q.y)**2<w*w)ok=false}if(ok)break}
  });
 // Move the content so that the circle around it is as small as possible
 let x=0,y=0,st=0;const far=()=>{let b=null,d=-1;for(const c of cs){const q=Math.hypot(c.x-x,c.y-y)+c.r;if(q>d){d=q;b=c}}return[b,d]};
 st=far()[1]/2;for(let k=0;k<90&&cs.length>1;k++){const b=far()[0],l=Math.hypot(b.x-x,b.y-y)||1;x+=(b.x-x)/l*st;y+=(b.y-y)/l*st;st*=.9}
 R=far()[1];for(const c of cs){c.x-=x;c.y-=y}return R}
const clampDot=v=>Math.max(.16,Math.min(1,v));
const LAY={
pyramid(){const pos=blank(),guide=[],lab=[],xs=new Map;let gap=9;
 LV.forEach((l,v)=>{const ms=MODS.filter(m=>m.lv===v),tot=ms.reduce((a,m)=>a+m.n,0),sd=nl>1?13+67*v/(nl-1):50,h=sd/2,y=nl>1?29-59*v/(nl-1):0;
  // Order the modules of a floor by the place of the modules they link to, so that fewer links cross
  ms.forEach(m=>{let s=0,c=0;for(let i=m.first;i<m.first+m.n;i++)for(let k=UP.s[i];k<UP.s[i+1];k++){const q=xs.get(M_[UP.t[k]]);if(q!==undefined){s+=q;c++}}m.b=c?s/c:0});
  ms.sort((a,b)=>a.b-b.b);
  const q=[[-h,-h],[h,-h],[h,h],[-h,h]];q.forEach((a,i)=>{const b=q[(i+1)%4];guide.push([v,[a[0],y,a[1]],[b[0],y,b[1]],.7])});
  let x=-h;ms.forEach((m,j)=>{const w=sd*m.n/tot,cols=Math.max(1,Math.round(Math.sqrt(m.n*w/sd))),rows=Math.ceil(m.n/cols);
   if(j)guide.push([v,[x,y,-h],[x,y,h],.4]);gap=Math.min(gap,Math.max(w/cols,sd/rows));
   for(let k=0;k<m.n;k++){const z=(Math.floor(k/cols)+.5)/rows*sd-h;put(pos,m.first+k,x+(k%cols+.5)/cols*w,y,OR[m.first+k]?(z<0?-1:1)*(h+4):z)}
   xs.set(m.i,(x+w/2)/sd);lab.push([m.name,v,[x+w/2,y-1,h+1],m.n,m.i]);x+=w})});
 return{pos,guide,lab,d:118,yaw:.45,pitch:.3,dot:clampDot(gap*.65),arc:0,spin:1,cap:'Each floor is a level, each strip a module. Untraced requirements stick out of the edge of their floor.'}},
folders(){const pos=blank(),guide=[],lab=[],root={name:'',kid:new Map,mods:[]};
 for(const m of MODS){let f=root;for(const p of m.path.split('/').filter(Boolean).slice(0,-1)){if(!f.kid.has(p))f.kid.set(p,{name:p,kid:new Map,mods:[]});f=f.kid.get(p)}f.mods.push(m)}
 let top=root;while(top.kid.size===1&&!top.mods.length)top=[...top.kid.values()][0];
 const measure=f=>{f.cs=[...[...f.kid.values()].map(k=>(measure(k),k)),...f.mods.map(m=>({m,r:.62*Math.sqrt(m.n)+1.2}))];f.r=pack(f.cs,1)+1.3;f.n=f.cs.reduce((a,c)=>a+(c.m?c.m.n:c.n),0)};
 measure(top);const s=54/top.r;
 const place=(f,x,z,y)=>{ring(guide,-1,x,y,z,f.r*s,.55);if(f.name)lab.push([f.name,-1,[x,y,z+f.r*s],1e9/(1+y),-1]);
  for(const c of f.cs){const cx=x+c.x*s,cz=z+c.y*s,cy=y+1.5;if(!c.m){place(c,cx,cz,cy);continue}
   const m=c.m;ring(guide,m.lv,cx,cy,cz,c.r*s,.6);lab.push([m.name,m.lv,[cx,cy+1.5,cz-c.r*s],m.n,m.i]);
   for(let k=0;k<m.n;k++){const i=m.first+k,q=.62*Math.sqrt(k+.5)*s;put(pos,i,cx+Math.cos(k*GA)*q,OR[i]?cy+3:cy,cz+Math.sin(k*GA)*q)}}};
 place(top,0,0,-3);
 return{pos,guide,lab,d:122,yaw:.3,pitch:1.02,dot:clampDot(.8*s),arc:.24,spin:1,cap:'Each circle is a folder, nested as in DOORS, with its modules inside. Untraced requirements float above their module.'}},
modules(){const pos=blank(),guide=[],lab=[],K=MODS.length,W2=new Map;
 for(let e=0;e<E;e++){const a=M_[EA[e]],b=M_[EB[e]];if(a!==b){const k=Math.min(a,b)*K+Math.max(a,b);W2.set(k,(W2.get(k)||0)+1)}}
 const ls=[...W2].map(([k,w])=>[Math.floor(k/K),k%K,Math.log2(1+w)]),r=MODS.map(m=>.8+.62*Math.cbrt(m.n));
 const p=MODS.map((m,i)=>[Math.cos(i*GA)*(8+i*.6),(nl/2-m.lv)*9,Math.sin(i*GA)*(8+i*.6)]),it=Math.max(40,Math.min(260,Math.floor(4e7/(K*K+1))));
 for(let n=0;n<it;n++){const f=p.map(q=>q.map(v=>-v*.012)),cool=1-n/it;
  for(let a=0;a<K;a++)for(let b=a+1;b<K;b++){const dx=p[a][0]-p[b][0],dy=p[a][1]-p[b][1],dz=p[a][2]-p[b][2],d2=dx*dx+dy*dy+dz*dz+.01,d=Math.sqrt(d2),
   min=(r[a]+r[b])*1.5,g=(150/d2+(d<min?(min-d)*.35:0))/d;f[a][0]+=dx*g;f[a][1]+=dy*g;f[a][2]+=dz*g;f[b][0]-=dx*g;f[b][1]-=dy*g;f[b][2]-=dz*g}
  for(const[a,b,w]of ls)for(let c=0;c<3;c++){const g=(p[b][c]-p[a][c])*.006*w;f[a][c]+=g;f[b][c]-=g}
  p.forEach((q,i)=>{const l=Math.hypot(...f[i]),m=Math.min(1,(1+5*cool)/(l||1));q.forEach((v,c)=>q[c]+=f[i][c]*m)})}
 let R=1;p.forEach((q,i)=>R=Math.max(R,Math.hypot(...q)+r[i]));const s=Math.min(3,42/R);
 // dots smaller than the gaps between them, or the spheres of large modules turn into flat discs
 const dot=Math.max(.05,Math.min(1.1*s,...MODS.map((m,i)=>m.n>200?2.2*r[i]*s/Math.sqrt(m.n):9)));
 MODS.forEach((m,mi)=>{const[x,y,z]=p[mi].map(v=>v*s),q=r[mi]*s;
  for(let k=0;k<m.n;k++){const i=m.first+k,h=1-2*(k+.5)/m.n,w=Math.sqrt(1-h*h),u=OR[i]?q*1.45:q;put(pos,i,x+Math.cos(k*GA)*w*u,y+h*u,z+Math.sin(k*GA)*w*u)}
  ring(guide,m.lv,x,y,z,q*1.25,.5);lab.push([m.name,m.lv,[x,y+q*1.3,z],m.n,mi])});
 return{pos,guide,lab,d:92,yaw:.5,pitch:.2,dot,arc:.1,spin:1,cap:'Each sphere is a module. Modules with many links between them are pulled together. Untraced requirements float outside.'}},
impact(){const pos=VIEW.pos.slice(),guide=[],lab=[],layers=new Map;
 for(const i of chain){const h=hop[i];if(!layers.has(h))layers.set(h,new Map);const l=layers.get(h),m=M_[i];if(!l.has(m))l.set(m,[]);l.get(m).push(i)}
 let R=0,lo=0,hi=0;const ly=[...layers].map(([h,l])=>{const cs=[...l].map(([m,a])=>({m,a,r:.6*Math.sqrt(a.length)+.7}));const r=pack(cs,1.2);R=Math.max(R,r);lo=Math.max(lo,h);hi=Math.min(hi,h);return{h,cs,r}});
 R=Math.max(R,5);const gap=Math.max(7,R*.62),tall=(lo-hi)*gap,s=Math.min(6,56/R,70/Math.max(tall,1)),mid=(lo+hi)/2;
 for(const{h,cs,r}of ly){const y=(mid-h)*gap*s;if(h)ring(guide,-1,0,y,0,(r+1.5)*s,.35);
  const n=cs.reduce((a,c)=>a+c.a.length,0);
  if(h)lab.push([(h<0?'Affected by: ':'Affects: ')+nf(n)+', '+Math.abs(h)+(Math.abs(h)>1?' links away':' link away'),-1,[-(r+1.5)*s,y,0],1e9-Math.abs(h),-1]);
  for(const c of cs){const m=MODS[c.m],x=c.x*s,z=c.y*s;ring(guide,m.lv,x,y,z,c.r*s,.6);
   lab.push([c.a.length===1?ID(c.a[0]):m.name+' ('+nf(c.a.length)+')',m.lv,[x,y+1.6,z],h?c.a.length:1e9,c.a.length===1?-1:c.m]);
   c.a.sort((a,b)=>a-b).forEach((i,k)=>{const q=.6*Math.sqrt(c.a.length>1?k+.5:0)*s;put(pos,i,x+Math.cos(k*GA)*q,y,z+Math.sin(k*GA)*q)})}}
 return{pos,guide,lab,d:104,yaw:.35,pitch:.16,dot:clampDot(.62*s),arc:0,spin:1,cap:'The selection is in the middle: above it everything that affects it, below it everything that it affects, one ring per link.'}}};
if(!N){$('cnt').textContent='The export has no requirements and no links.';return null}
const cache={};let view='pyramid',VIEW=cache.pyramid=LAY.pyramid();

// ---------- WebGL 2. Positions and states are textures, so the links are only pairs of indexes ----------
// The canvas is not opaque (alpha:false) on purpose: Chromium then cuts off a strip of it behind the bars
const cv=$('cv'),gl=cv.getContext('webgl2',{antialias:false,powerPreference:'high-performance'});
if(!gl)$('msg').textContent='This page needs a browser with WebGL 2.';
const HEAD='#version 300 es\nprecision highp float;precision highp int;\n';
const COMMON=HEAD+`uniform sampler2D A,B,S,H;uniform mat4 M;uniform float mixT,age,time,dist,px,dotS,arc,la;
ivec2 at(uint i){return ivec2(int(i)%2048,int(i)/2048);}
vec3 P(uint i){vec4 a=texelFetch(A,at(i),0),b=texelFetch(B,at(i),0);float k=clamp(mixT*1.6-b.w*.6,0.,1.);k=k*k*(3.-2.*k);
 vec3 p=mix(a.xyz,b.xyz,k);p.y+=sin(k*3.1416)*distance(a.xyz,b.xyz)*.12*(b.w-.3);return p;}
float shown(float hop){return smoothstep(hop*.3-.05,hop*.3+.3,age);}
float fog(float w){return clamp(1.55-w/(dist*2.1),.25,1.);}
vec3 curve(vec3 a,vec3 b,float t){vec3 c=(a+b)*.5;c.y+=arc*distance(a,b);return mix(mix(a,c,t),mix(c,b,t),t);}
`;
function program(v,f){const p=gl.createProgram();
 [[v,gl.VERTEX_SHADER],[f,gl.FRAGMENT_SHADER]].forEach(([s,t])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);
  if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h));gl.attachShader(p,h)});
 gl.linkProgram(p);const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return{p,u}}
let PDot,PLine,PRib,PGuide,PBlur,PMix,texA,texB,texS,texH,vaoE,vaoC,vaoG,vaoN,bufC,bufG,chainE=0,guideN=0;
const tex=(int,fmt,type,w,h,data,lin)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,int,w,h,0,fmt,type,data);
 const f=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};
const sub=(t,type,data)=>{gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,TW,TH,gl.RGBA,type,data)};
const stS=new Uint8Array(TW*TH*4),stH=new Uint8Array(TW*TH*4);
if(gl){
 PDot=program(COMMON+`out vec4 k;flat out float seed;void main(){uint i=uint(gl_VertexID);vec4 s=texelFetch(S,at(i),0),h=texelFetch(H,at(i),0);gl_Position=M*vec4(P(i),1.);
  float w=max(gl_Position.w,.1),r=h.g>.5?shown(h.r*255.):1.;seed=h.b;float a=h.g>.5?mix(.12,1.,r):s.a;k=vec4(s.rgb,a*(h.g>.5?1.:fog(w)));
  gl_PointSize=clamp(px*dotS*(h.g>.5?1.+.25*r:.9)/w,h.g>.5?5.:1.5,60.);if(seed>.5)gl_PointSize=max(gl_PointSize,9.*px/700.)*2.2;if(s.a==0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  HEAD+`in vec4 k;flat in float seed;out vec4 o;void main(){float r=length(gl_PointCoord-.5)*2.,e=fwidth(r)*1.2,a=1.-smoothstep(1.-e*1.5,1.,r);
  if(seed>.5){float core=1.-smoothstep(.46-e,.46,r),ring=smoothstep(.76-e,.76,r)*(1.-smoothstep(.92-e,.92,r));o=vec4(k.rgb*core+vec3(1.)*ring,max(core,ring));return;}
  o=vec4(k.rgb*a*k.a,a*k.a);}`);
 const LINK=`layout(location=0) in uvec2 e;uniform int seg;out vec4 k;out float t;flat out float r;`;
 PLine=program(COMMON+LINK+`void main(){t=float(gl_VertexID)/float(seg);vec3 a=P(e.x),b=P(e.y);vec4 sa=texelFetch(S,at(e.x),0),sb=texelFetch(S,at(e.y),0);
  gl_Position=M*vec4(curve(a,b,t),1.);r=fract(float(gl_InstanceID)*.618034);k=vec4(mix(vec3(.6,.68,.78),mix(sa.rgb,sb.rgb,t),.45),sa.a*sb.a==0.?0.:min(sa.a,sb.a)*la*fog(max(gl_Position.w,.1)));if(k.a==0.)gl_Position=vec4(2.,2.,2.,1.);}`,
  HEAD+`in vec4 k;in float t;flat in float r;uniform float time,flow;out vec4 o;void main(){float p=fract(t+time*(.12+.1*r)+r*7.);float a=min(1.,k.a*(1.+flow*3.*pow(p,30.)));o=vec4(k.rgb*.8*a,a);}`);
 PRib=program(COMMON+LINK+`uniform vec2 res;uniform float wid;out float v;void main(){int j=gl_VertexID/2;t=float(j)/float(seg);v=float(gl_VertexID%2)*2.-1.;vec3 a=P(e.x),b=P(e.y);
  vec4 p=M*vec4(curve(a,b,t),1.),q=M*vec4(curve(a,b,t+.02),1.);vec2 d=(q.xy/max(q.w,.1)-p.xy/max(p.w,.1))*res;d=length(d)>0.?normalize(d):vec2(1.,0.);
  p.xy+=vec2(-d.y,d.x)*v*wid/res*max(p.w,.1);gl_Position=p;float ha=texelFetch(H,at(e.x),0).r*255.,hb=texelFetch(H,at(e.y),0).r*255.;vec4 sa=texelFetch(S,at(e.x),0),sb=texelFetch(S,at(e.y),0);
  r=fract(float(gl_InstanceID)*.618034);float up=max(texelFetch(H,at(e.x),0).a,texelFetch(H,at(e.y),0).a);k=vec4(up>.5?vec3(.925,.604,.235):vec3(.298,.565,.941),sa.a*sb.a==0.?0.:shown(max(ha,hb)-.4));}`,
  HEAD+`in vec4 k;in float t,v;flat in float r;uniform float time,flow,la;out vec4 o;void main(){float p=fract(t+time*(.35+.15*r)+r*7.),c=exp(-v*v*4.);
  float w=flow*pow(p,12.),a=min(1.,k.a*c*la*(.7+1.6*w));o=vec4(mix(k.rgb,vec3(1.),.45*w)*a,a);}`);
 PGuide=program(COMMON+`layout(location=0) in vec3 p;layout(location=1) in vec4 c;out vec4 k;void main(){gl_Position=M*vec4(p,1.);float a=c.a*fog(max(gl_Position.w,.1))*smoothstep(.6,1.,mixT);k=vec4(c.rgb*a,a);}`,
  HEAD+`in vec4 k;out vec4 o;void main(){o=k;}`);
 const QUAD=HEAD+`out vec2 u;void main(){u=vec2(float(gl_VertexID&1)*2.,float(gl_VertexID>>1)*2.);gl_Position=vec4(u*2.-1.,0.,1.);}`;
 PBlur=program(QUAD,HEAD+`in vec2 u;uniform sampler2D T;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(T,u).rgb*.2;
  for(int i=1;i<5;i++){float w=.2*exp(-float(i*i)*.12);c+=(texture(T,u+d*float(i)*1.4).rgb+texture(T,u-d*float(i)*1.4).rgb)*w;}o=vec4(c*.72,1.);}`);
 PMix=program(QUAD,HEAD+`in vec2 u;uniform sampler2D T,G;uniform float glow,cell;out vec4 o;void main(){vec4 t=texture(T,u);vec2 g=abs(mod(gl_FragCoord.xy,cell)-cell*.5);
  vec3 b=vec3(.067,.078,.094)+vec3(.09,.1,.115)*(1.-step(cell/26.,max(g.x,g.y))),c=t.rgb+texture(G,u).rgb*glow;o=vec4(b*(1.-t.a)+c,1.);}`);
 texA=tex(gl.RGBA32F,gl.RGBA,gl.FLOAT,TW,TH,VIEW.pos);texB=tex(gl.RGBA32F,gl.RGBA,gl.FLOAT,TW,TH,VIEW.pos);
 texS=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,TW,TH,stS);texH=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,TW,TH,stH);
 const pairs=buf=>{const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.enableVertexAttribArray(0);gl.vertexAttribIPointer(0,2,gl.UNSIGNED_INT,0,0);gl.vertexAttribDivisor(0,1);return v};
 const all=new Uint32Array(E*2);for(let e=0;e<E;e++){all[e*2]=EA[e];all[e*2+1]=EB[e]}
 const bufE=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufE);gl.bufferData(gl.ARRAY_BUFFER,all,gl.STATIC_DRAW);vaoE=pairs(bufE);bufC=gl.createBuffer();vaoC=pairs(bufC);
 vaoN=gl.createVertexArray();vaoG=gl.createVertexArray();bufG=gl.createBuffer();gl.bindVertexArray(vaoG);gl.bindBuffer(gl.ARRAY_BUFFER,bufG);
 gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);gl.enable(gl.BLEND)}

// ---------- State ----------
const on=LV.map(()=>true),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let onlyOr=false,dirty=true,anim=!still,t0=performance.now(),selAt=0,mixT=1;
function paint(){dirty=true;const imp=view==='impact',some=!!sel;
 for(let i=0;i<N;i++){const l=lvOf(i),h=some&&hop[i]!==NONE,seed=h&&hop[i]===0,c=onlyOr&&OR[i]?[231,106,110]:COL[l],j=i*4;
  stS[j]=c[0];stS[j+1]=c[1];stS[j+2]=c[2];stS[j+3]=!on[l]&&!seed?0:h?255:imp?0:some||onlyOr?(onlyOr&&OR[i]?255:26):215;
  stH[j]=h?Math.min(255,Math.abs(hop[i])):0;stH[j+1]=h||(onlyOr&&OR[i])?255:0;stH[j+2]=seed&&sel.seeds.length===1?255:0;stH[j+3]=h&&hop[i]<0?255:0}
 if(!gl)return;sub(texS,gl.UNSIGNED_BYTE,stS);sub(texH,gl.UNSIGNED_BYTE,stH);
 const ce=[];if(some)for(let e=0;e<E;e++)if(inPath(e))ce.push(EA[e],EB[e]);chainE=ce.length/2;
 gl.bindBuffer(gl.ARRAY_BUFFER,bufC);gl.bufferData(gl.ARRAY_BUFFER,Uint32Array.from(ce),gl.DYNAMIC_DRAW);
 const g=[];for(const[l,a,b,o]of VIEW.guide){if(l>=0&&!on[l])continue;const c=l<0?[143,153,168]:COL[l],v=c.map(x=>x/255);g.push(...a,...v,o*(some&&!imp?.3:.55),...b,...v,o*(some&&!imp?.3:.55))}
 guideN=g.length/7;gl.bindBuffer(gl.ARRAY_BUFFER,bufG);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(g),gl.DYNAMIC_DRAW)}

// ---------- Camera, frame buffers and drawing ----------
const cam={t:[0,0,0],y:.45,p:.3,d:128,dot:VIEW.dot,arc:0},goal={t:[0,0,0],d:128,y:null,p:null},S=1.7;
let W=1,H=1,ox=0,oy=.1,fr={},spin=true,lab=[],Q=2,auto=true,FB=null;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],home=()=>{const w=W-(W>900?248:0)-(sel&&W>760?372:0),h=sel&&W<=760?H*.5-88:H-76;return VIEW.d*Math.max(1.02*H/h,1.2*H/w)};
function buffers(){if(!gl)return;if(FB){[FB.f,FB.r,FB.g1,FB.g2].forEach(f=>gl.deleteFramebuffer(f));gl.deleteRenderbuffer(FB.rb);[FB.t,FB.b1,FB.b2].forEach(t=>gl.deleteTexture(t))}
 const s=[.75,1,Math.min(devicePixelRatio||1,1.75)][Q],w=cv.width=Math.max(4,Math.round(W*s)),h=cv.height=Math.max(4,Math.round(H*s)),w4=Math.ceil(w/4),h4=Math.ceil(h/4);
 const fb=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f};
 const t=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,w,h,null,1),b1=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,w4,h4,null,1),b2=tex(gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,w4,h4,null,1);
 FB={w,h,w4,h4,t,b1,b2,r:fb(t),g1:fb(b1),g2:fb(b2),f:null,rb:null};
 if(Q===2){FB.f=gl.createFramebuffer();FB.rb=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,FB.rb);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,4,gl.RGBA8,w,h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,FB.f);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,FB.rb)}dirty=true}
function size(){W=innerWidth;H=innerHeight;buffers();if(!sel)goal.d=cam.d=home();dirty=true}
function labels(){$('labels').textContent='';lab=VIEW.lab.slice().sort((a,b)=>b[3]-a[3]).slice(0,W>760?60:14).map(([t,l,p,n,m])=>{const s=document.createElement('button');s.textContent=t;
 s.style.setProperty('--c',l<0?'#738091':LV[l][1]);if(m>=0)s.dataset.m=m;else{s.tabIndex=-1;s.style.pointerEvents='none'}$('labels').append(s);return{s,l,p,m,w:s.offsetWidth}})}
function axes(){const cp=Math.cos(cam.p),sp=Math.sin(cam.p),cy=Math.cos(cam.y),sy=Math.sin(cam.y),f=[-cp*sy,-sp,-cp*cy],r=[cy,0,-sy];
 const u=[r[1]*f[2]-r[2]*f[1],r[2]*f[0]-r[0]*f[2],r[0]*f[1]-r[1]*f[0]];fr={f,r,u,e:cam.t.map((v,i)=>v-f[i]*cam.d)}}
function proj(p){const e=fr.e,q=[p[0]-e[0],p[1]-e[1],p[2]-e[2]],w=dot(fr.f,q);return[(1+S*dot(fr.r,q)/w*H/W+ox)*W/2,(1-S*dot(fr.u,q)/w-oy)*H/2,w]}
function render(now){axes();const{f,r,u,e}=fr,k=S*H/W,rows=[r.map((v,i)=>v*k+f[i]*ox),u.map((v,i)=>v*S+f[i]*oy),f.map(v=>v*1.0005),f];
 const M=[0,1,2].flatMap(c=>rows.map(w=>w[c])).concat([-dot(rows[0],e),-dot(rows[1],e),-dot(rows[2],e)-.4,-dot(f,e)]),time=(now-t0)/1000%3600,age=still?99:(now-selAt)/1000;
 const use=P=>{gl.useProgram(P.p);const q=P.u,set=(n,v)=>q[n]&&gl.uniform1f(q[n],v);[[texA,'A'],[texB,'B'],[texS,'S'],[texH,'H']].forEach(([t,n],i)=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);if(q[n])gl.uniform1i(q[n],i)});
  gl.uniformMatrix4fv(q.M,false,M);set('mixT',mixT);set('age',age);set('time',time);set('dist',cam.d);set('px',FB.h*.85);set('dotS',cam.dot);set('arc',cam.arc);set('flow',anim?1:0);return set};
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.f||FB.r);gl.viewport(0,0,FB.w,FB.h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA); // not additive: dense links keep their colour
 if(guideN){use(PGuide);gl.bindVertexArray(vaoG);gl.drawArrays(gl.LINES,0,guideN)}
 if(E&&view!=='impact'){const set=use(PLine),seg=cam.arc<.01?1:E>60000?6:12;set('la',Math.max(.012,Math.min(.2,420/E))*(sel||onlyOr?2:1));gl.uniform1i(PLine.u.seg,seg);gl.bindVertexArray(vaoE);gl.drawArraysInstanced(gl.LINE_STRIP,0,seg+1,E)}
 if(chainE){const set=use(PRib),seg=chainE>20000?4:cam.arc<.01?6:16;set('la',Math.max(.1,Math.min(1,260/chainE)));gl.uniform1i(PRib.u.seg,seg);gl.uniform2f(PRib.u.res,FB.w,FB.h);set('wid',(chainE>3000?1.1:1.9)*FB.h/H);
  gl.bindVertexArray(vaoC);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,(seg+1)*2,chainE)}
 use(PDot);gl.bindVertexArray(vaoN);gl.drawArrays(gl.POINTS,0,N);gl.disable(gl.BLEND);
 if(FB.f){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.r);gl.blitFramebuffer(0,0,FB.w,FB.h,0,0,FB.w,FB.h,gl.COLOR_BUFFER_BIT,gl.NEAREST)}
 gl.activeTexture(gl.TEXTURE0);
 if(Q){gl.useProgram(PBlur.p);gl.uniform1i(PBlur.u.T,0);gl.viewport(0,0,FB.w4,FB.h4);
  [[FB.t,FB.g1,1,0],[FB.b1,FB.g2,0,1]].forEach(([t,f,x,y])=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform2f(PBlur.u.d,x/FB.w4,y/FB.h4);gl.drawArrays(gl.TRIANGLES,0,3)})}
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,FB.w,FB.h);gl.useProgram(PMix.p);gl.uniform1i(PMix.u.T,0);gl.uniform1i(PMix.u.G,1);gl.uniform1f(PMix.u.glow,Q?.1:0);gl.uniform1f(PMix.u.cell,Math.round(26*FB.h/H));
 gl.bindTexture(gl.TEXTURE_2D,FB.t);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,FB.b2);gl.drawArrays(gl.TRIANGLES,0,3)}
function placeLabels(){const boxes=[],busy=mixT<1; // the most important labels come first, a label that would cover one of them is hidden
 for(const{s,l,p,w:sw}of lab){let show=false,x=0,y=0,w;if(!busy){[x,y,w]=proj(p);show=w>4&&(l<0||on[l])&&x>-99&&x<W+99&&y>0&&y<H+20&&!boxes.some(b=>Math.abs(b[0]-x)<(b[2]+sw)/2+4&&Math.abs(b[1]-y)<24)}
  if(show){boxes.push([x,y,sw]);s.style.transform='translate('+x.toFixed(1)+'px,'+y.toFixed(1)+'px) translate(-50%,-100%)';s.style.opacity=sel&&view!=='impact'?.6:1}s.style.visibility=show?'visible':'hidden'}}
const keys=new Set;let last=0,slow=0,frames=0,hover=null;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(100,now-last),k=dt/16.7;last=now;let mv=false;
 if(mixT<1){mixT=still?1:Math.min(1,mixT+dt/1500);mv=true}
 if(spin&&anim){cam.y+=.0011*k;mv=true}
 if(keys.size){const v=cam.d*.012*k,a=(x,s)=>goal.t=goal.t.map((q,i)=>q+x[i]*s*v);axes();if(keys.has('w'))a(fr.f,1);if(keys.has('s'))a(fr.f,-1);if(keys.has('a'))a(fr.r,-1);if(keys.has('d'))a(fr.r,1);mv=true}
 const z=still?1:1-Math.pow(.9,k),to=(a,b)=>{if(Math.abs(b-a)<.002)return b;mv=true;return a+(b-a)*z};
 cam.t=cam.t.map((v,i)=>to(v,goal.t[i]));cam.d=to(cam.d,goal.d);cam.dot=to(cam.dot,VIEW.dot);cam.arc=to(cam.arc,VIEW.arc);
 if(goal.y!==null){cam.y=to(cam.y,goal.y);cam.p=to(cam.p,goal.p);if(cam.y===goal.y&&cam.p===goal.p)goal.y=null}
 const L=W>900?248:0,Rt=sel&&W>760?372:0,top=W>760?48:88,bot=sel&&W<=760?H*.5:28;ox=to(ox,(L-Rt)/W);oy=to(oy,(bot-top)/H);
 if(sel&&now-selAt<6000)mv=true;
 if(gl&&(mv||dirty||anim)){dirty=false;render(now);placeLabels();
  // Lower the quality when the graphics card cannot keep up
  if(auto&&Q&&document.hasFocus()&&dt<100){frames++;slow+=dt;if(frames>=50){if(slow/frames>34){Q--;buffers()}frames=slow=0}}}
 if(hover){const[x,y]=hover;hover=null;const h=hit(x,y),t=$('tip');cv.classList.toggle('hit',h!==null);t.hidden=h===null;
  if(h!==null){t.textContent=ID(h)+': '+TX(h);t.style.transform='translate('+Math.min(x+14,W-290)+'px,'+Math.min(y+14,H-110)+'px)'}}}

// ---------- Views and selection ----------
function setView(v,quiet){
 if(v==='impact'&&!sel){let b=0;for(let i=0;i<N;i++)if(lvOf(i)<lvOf(b)||(lvOf(i)===lvOf(b)&&deg(DOWN,i)>deg(DOWN,b)))b=i;sel={seeds:[b],mod:-1};trace();selAt=performance.now()}
 const old=VIEW.pos;if(v!=='impact'&&!cache[v])cache[v]=LAY[v]();
 VIEW=v==='impact'?LAY.impact():cache[v];view=v;$('cap').textContent=VIEW.cap;
 $('vw').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v));
 if(gl){sub(texA,gl.FLOAT,old);sub(texB,gl.FLOAT,VIEW.pos)}mixT=0;
 if(!quiet){const tau=2*Math.PI;cam.y-=Math.round((cam.y-VIEW.yaw)/tau)*tau;goal.y=VIEW.yaw;goal.p=VIEW.pitch}
 spin=!sel||v==='impact';focus();labels();paint();panel()}
function focus(){if(!sel||view==='impact'){goal.t=[0,0,0];goal.d=home();return}
 const p=VIEW.pos,c=[0,0,0];for(const i of chain)for(let a=0;a<3;a++)c[a]+=p[i*4+a]/chain.length;
 let R=0,n=0;for(const i of chain){R+=Math.hypot(p[i*4]-c[0],p[i*4+1]-c[1],p[i*4+2]-c[2]);n++}goal.t=c;goal.d=Math.max(30,Math.min(home(),R/n*2.8+26))}
const past=[];
function pick(s,back){if(sel&&s&&!back)past.push(sel);if(!s)past.length=0;sel=s;$('tip').hidden=true;$('res').hidden=true;$('msg').textContent='';refresh()}
function refresh(){trace();selAt=performance.now();document.body.classList.toggle('sel',!!sel);if(view==='impact')setView(sel?'impact':'pyramid',!!sel);else{spin=!sel;focus();paint();panel()}}
const one=i=>({seeds:[i],mod:-1}),whole=m=>({seeds:Array.from({length:MODS[m].n},(x,k)=>MODS[m].first+k),mod:m});
const li=i=>'<li><button data-i="'+i+'" style="--c:'+LV[lvOf(i)][1]+'"><b>'+esc(ID(i))+'</b> '+esc(TX(i))+'</button></li>';
function group(sign){const a=chain.filter(i=>hop[i]*sign>0),g=new Map;for(const i of a){if(!g.has(M_[i]))g.set(M_[i],[]);g.get(M_[i]).push(i)}
 return{a,g:[...g].sort((x,y)=>(MODS[x[0]].lv-MODS[y[0]].lv)*sign||y[1].length-x[1].length)}}
let shownGroups=[];
function section(sign,title,endTitle){const{a,g}=group(sign);if((sign<0&&dir==='down')||(sign>0&&dir==='up'))return'';
 const mx=Math.max(1,...g.map(x=>x[1].length)),end=a.filter(i=>!deg(sign<0?UP:DOWN,i)).sort((x,y)=>(lvOf(y)-lvOf(x))*sign);
 let h='<section style="--d:var(--'+(sign<0?'up':'dn')+')"><h3><b>'+nf(a.length)+'</b>'+title+'</h3>';
 if(end.length)h+='<div class="ends"><p class="path">'+endTitle+': '+nf(end.length)+'</p>'+end.slice(0,8).map(i=>'<button data-i="'+i+'" style="--c:'+LV[lvOf(i)][1]+'">'+esc(ID(i))+'</button>').join('')+(end.length>8?'<span class="path">and '+nf(end.length-8)+' more</span>':'')+'</div>';
 return h+g.map(([m,l])=>{shownGroups.push(l);return'<details data-g="'+(shownGroups.length-1)+'" style="--c:'+LV[MODS[m].lv][1]+';--w:'+Math.max(2,l.length/mx*100)+'%"><summary><i></i><span>'+esc(MODS[m].name)+'</span><b>'+nf(l.length)+'</b></summary></details>'}).join('')+'</section>'}
function panel(){const pn=$('pn');pn.hidden=!sel;$('ml').querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',!!sel&&sel.mod===+b.dataset.m));if(!sel)return;shownGroups=[];
 const mod=sel.mod>=0,i=sel.seeds[0],m=MODS[M_[i]],x=ext.get(i),col=LV[m.lv][1],row=(k,v)=>'<dt>'+k+'</dt><dd>'+v+'</dd>';
 const seg=(id,label,l,v)=>'<div class="seg" id="'+id+'" role="group" aria-label="'+label+'">'+l.map(([k,t])=>'<button data-k="'+k+'" aria-pressed="'+(String(k)===String(v))+'">'+t+'</button>').join('')+'</div>';
 pn.innerHTML='<div class="top"><div class="tools">'+(past.length?'<button id="bk" aria-label="Back to the previous selection">\u2190</button>':'')+'<button id="cl" aria-label="Close">\u00d7</button></div>'+
  '<span class="tag" style="--c:'+col+'">'+esc(LV[m.lv][0])+'</span><span class="path">'+(mod?'Module':'Object')+'</span><h2>'+esc(mod?m.name:ID(i))+'</h2><div class="path">'+esc(m.path)+'</div></div><div class="body">'+
  (mod?'':'<p>'+esc(TX(i))+'</p>')+(!mod&&OR[i]?'<p class="warn">Untraced: no link to an upper level.</p>':'')+
  '<div class="acts"><a class="go" id="go" target="_blank" rel="noopener" href="'+esc(href(m,mod?undefined:i))+'">Open report</a>'+(view==='impact'?'':'<button id="im">Impact view</button>')+'<button id="cp">Copy list</button></div><dl>'+
  (mod?row('Objects',nf(m.n)):row('Type',['Not a requirement','Requirement','Derived requirement'][O[i][2]])+row('Direct out-links',nf(deg(UP,i)+(x?x.length:0)))+row('Direct in-links',nf(deg(DOWN,i))))+'</dl>'+
  seg('dr','Direction',[['both','Both'],['up','Affected by'],['down','Affects']],dir)+seg('hp','Distance',[[0,'All'],[1,'1 link'],[2,'2 links'],[3,'3 links']],maxHop)+'</div>'+
  section(-1,'upper objects affect it','Highest')+section(1,'lower objects are affected by it','Lowest')+
  (!mod&&x?'<section style="--d:#738091"><h3><b>'+x.length+'</b>out-links leave this export</h3><div class="ends">'+x.map(t=>'<p class="path">'+esc(t)+'</p>').join('')+'</div></section>':'');
 pn.scrollTop=0;pn.querySelectorAll('details').forEach(d=>d.ontoggle=()=>{if(!d.open||d.querySelector('ul'))return;const l=shownGroups[+d.dataset.g];
  d.insertAdjacentHTML('beforeend','<ul>'+l.slice(0,300).map(li).join('')+'</ul>'+(l.length>300?'<p class="path">'+nf(l.length-300)+' more, use Copy list.</p>':''))})}
function copyList(b){const clean=s=>String(s).replace(/[\t\r\n]+/g,' '),t=['Relation\tLinks away\tLevel\tModule\tID\tText'].concat(chain.slice().sort((a,c)=>hop[a]-hop[c]||a-c).map(i=>[hop[i]<0?'Affects the selection':hop[i]>0?'Affected by the selection':'Selection',Math.abs(hop[i]),LV[lvOf(i)][0],MODS[M_[i]].path,ID(i),TX(i)].map(clean).join('\t'))).join('\n');
 const old=()=>{const a=document.createElement('textarea');a.value=t;document.body.append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}a.remove();return ok},say=ok=>{b.textContent=ok?'Copied':'Copy failed'};
 if(navigator.clipboard&&isSecureContext)navigator.clipboard.writeText(t).then(()=>say(true),()=>say(old()));else say(old())}
$('pn').onclick=e=>{const b=e.target.closest('button');if(!b)return;const p=b.parentNode.id;
 if(b.id==='cl')pick(null);else if(b.id==='bk')pick(past.pop(),true);else if(b.id==='im')setView('impact');else if(b.id==='cp')copyList(b);
 else if(p==='dr'){dir=b.dataset.k;refresh()}else if(p==='hp'){maxHop=+b.dataset.k;refresh()}else if(b.dataset.i)pick(one(+b.dataset.i))};
$('labels').onclick=e=>{const m=e.target.dataset.m;if(m!==undefined)pick(whole(+m))};
$('vw').onclick=e=>{const v=e.target.dataset.v;if(v)setView(v)};

// ---------- Bottom bar and search ----------
const cntLv=LV.map((l,v)=>MODS.reduce((a,m)=>a+(m.lv===v?m.n:0),0));
$('lv').innerHTML=LV.map((l,i)=>'<button data-l="'+i+'" aria-pressed="true" style="--c:'+l[1]+'"><i></i><span>'+esc(l[0])+'</span><b>'+nf(cntLv[i])+'</b></button>').join('')+
 '<button id="orph" aria-pressed="false"><i></i><span>Untraced requirements</span><b>'+nf(orCount)+'</b></button>';
$('ml').innerHTML=[...MODS].sort((a,b)=>a.lv-b.lv||a.path.localeCompare(b.path)).map(m=>'<button data-m="'+m.i+'" title="'+esc(m.path)+'" style="--c:'+LV[m.lv][1]+'"><i></i><span>'+esc(m.name)+'</span><b>'+nf(m.n)+'</b></button>').join('');
$('ml').onclick=e=>{const b=e.target.closest('button');if(b)pick(whole(+b.dataset.m))};
$('opts').innerHTML='<button id="hm">Reset view</button><button id="an" aria-pressed="'+anim+'">Animation: '+(anim?'on':'off')+'</button><button id="ql">Quality: auto</button>';
const press=(b,v)=>b.setAttribute('aria-pressed',v),lvBtn=l=>$('lv').querySelector('[data-l="'+l+'"]');
$('lv').onclick=$('opts').onclick=e=>{const b=e.target.closest('button');if(!b)return;
 if(b.id==='hm'){onlyOr=false;on.fill(true);LV.forEach((l,i)=>press(lvBtn(i),true));press($('orph'),false);dir='both';maxHop=0;pick(null);setView(view)}
 else if(b.id==='orph'){onlyOr=!onlyOr;press(b,onlyOr);pick(null)}
 else if(b.id==='an'){anim=!anim;press(b,anim);b.textContent='Animation: '+(anim?'on':'off');dirty=true}
 else if(b.id==='ql'){const n=auto?'high':Q===2?'low':'auto';auto=n==='auto';Q=n==='low'?0:2;frames=slow=0;b.textContent='Quality: '+n;buffers()}
 else{const l=+b.dataset.l;on[l]=!on[l];press(b,on[l]);paint()}};
function search(v,max){v=v.trim().toUpperCase();if(!v)return[];const a=[],b=[],c=[];
 for(let i=0;i<N;i++){const id=ID(i).toUpperCase();if(id===v)a.push(i);else if(id.startsWith(v)){if(b.length<max)b.push(i)}else if(c.length<max&&TX(i).toUpperCase().includes(v))c.push(i)}return a.concat(b,c).slice(0,max)}
$('q').oninput=e=>{const r=search(e.target.value,12);$('msg').textContent='';$('res').hidden=!r.length;$('res').innerHTML='<ul>'+r.map(li).join('')+'</ul>'};
$('q').onkeydown=e=>{if(e.key==='Escape')$('res').hidden=true;if(e.key!=='Enter'||!e.target.value.trim())return;const r=search(e.target.value,1);
 if(!r.length){$('msg').textContent='Nothing found.';return}e.target.blur();go(r[0])};
const go=i=>{const l=lvOf(i);on[l]=true;press(lvBtn(l),true);pick(one(i))};
$('res').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};

// ---------- Mouse, touch and keyboard ----------
function hit(x,y){if(mixT<1)return null;const{f,r,u,e}=fr,p=VIEW.pos,sx=S*H/2,R=H*.42*VIEW.dot,cx=(1+ox)*W/2,cy=(1-oy)*H/2;let b=null,bd=1e9;
 for(let i=0,j=0;i<N;i++,j+=4){const s=stS[j+3];if(!s||(onlyOr&&!OR[i]))continue;const X=p[j]-e[0],Y=p[j+1]-e[1],Z=p[j+2]-e[2],w=f[0]*X+f[1]*Y+f[2]*Z;if(w<.5)continue;
  const dx=cx+sx*(r[0]*X+r[1]*Y+r[2]*Z)/w-x,dy=cy-sx*(u[0]*X+u[1]*Y+u[2]*Z)/w-y,d=Math.sqrt(dx*dx+dy*dy);
  if(d<Math.max(8,R/w)){const q=d+w*.05-(s===255?12:0);if(q<bd){bd=q;b=i}}}return b}
const pt=new Map;let moved=0,pinch=0;const zoom=d=>Math.max(3,Math.min(600,d));
function pan(dx,dy){const k=2*cam.d/(S*H);cam.t=cam.t.map((v,i)=>v+(-fr.r[i]*dx+fr.u[i]*dy)*k);goal.t=[...cam.t]}
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pt.set(e.pointerId,[e.clientX,e.clientY]);if(pt.size===1)moved=0;pinch=0;spin=false;goal.y=null;$('tip').hidden=true;$('res').hidden=true};
cv.onpointermove=e=>{const o=pt.get(e.pointerId),x=e.clientX,y=e.clientY;if(!o){if(e.pointerType==='mouse')hover=[x,y];return}
 const dx=x-o[0],dy=y-o[1];moved+=Math.abs(dx)+Math.abs(dy);pt.set(e.pointerId,[x,y]);
 if(pt.size===2){const[a,b]=[...pt.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)goal.d=cam.d=zoom(cam.d*pinch/d);pinch=d;pan(dx/2,dy/2)}
 else if(e.shiftKey||e.buttons&6)pan(dx,dy);else{cam.y-=dx*.006;cam.p=Math.max(-1.5,Math.min(1.5,cam.p+dy*.006))}dirty=true};
cv.onpointerup=e=>{const single=pt.size===1;pt.delete(e.pointerId);pinch=0;if(single&&moved<8&&e.button===0){const h=hit(e.clientX,e.clientY);if(h!==null)pick(one(h));else if(sel&&view!=='impact')pick(null)}};
cv.onpointercancel=e=>{pt.delete(e.pointerId);pinch=0};
cv.oncontextmenu=e=>e.preventDefault();cv.onpointerleave=()=>{hover=null;$('tip').hidden=true};
cv.addEventListener('wheel',e=>{e.preventDefault();spin=false;goal.d=zoom(goal.d*Math.exp(e.deltaY*.0012))},{passive:false});
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;const k=e.key.toLowerCase();
 if(['w','a','s','d'].includes(k)){keys.add(k);spin=false}else if(k==='escape')pick(null)});
addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));addEventListener('blur',()=>keys.clear());addEventListener('resize',()=>{size();labels()});
size();setView('pyramid');cam.d=goal.d;
// LinkMap.html#HLR_12 opens the page with that object selected
{let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch(e){}const r=h?search(h,1):[];if(r.length&&ID(r[0]).toUpperCase()===h.toUpperCase())go(r[0])}
requestAnimationFrame(loop);
// the camera comes closer when the opening screen goes
return{n:N,links:E,enter(){if(!still&&!sel)cam.d=goal.d*2.4},texts(idx,a){const m=MODS.find(m=>m.idx===idx);if(!m)return;for(let k=0;k<m.n;k++)TXT[m.first+k]=a[k]||'';if(sel&&M_[sel.seeds[0]]===m.i)panel()}}}
