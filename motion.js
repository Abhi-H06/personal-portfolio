/* Original lightweight 3D point projection and particle landscapes. No external assets. */
(() => {
 'use strict';
 const q=s=>document.querySelector(s), qa=s=>Array.from(document.querySelectorAll(s));
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'), tau=Math.PI*2;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let paused=false, clock=0, previous=0, lastPaint=-100, dirty=true;
 const canvases=[];
 function surface(id,draw){const canvas=q(id);if(!canvas)return null;const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return null;const v={canvas,ctx,w:1,h:1,visible:true,draw,yaw:0,pitch:0,dx:0,dy:0,drag:false,shape:0,mix:1};
  const resize=()=>{const r=canvas.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,1.6);v.w=r.width||1;v.h=r.height||1;canvas.width=Math.max(1,Math.round(v.w*d));canvas.height=Math.max(1,Math.round(v.h*d));ctx.setTransform(d,0,0,d,0,0);dirty=true;};resize();new ResizeObserver(resize).observe(canvas);new IntersectionObserver(es=>{v.visible=es[0].isIntersecting;dirty=true},{rootMargin:'100px'}).observe(canvas);canvases.push(v);return v;}
 function dark(v){return !!v.canvas.closest('.motion-showcase,.dark-zone')||document.documentElement.dataset.theme==='dark';}
 function wave(v,t){const {ctx,w,h}=v;ctx.clearRect(0,0,w,h);const night=dark(v),small=w<650,rows=small?33:48,cols=small?65:108;
  const mx=v.dx,my=v.dy;const bend=reduce.matches?0:1;const ybase=h*.19;
  for(let r=0;r<rows;r++){let z=r/(rows-1);const depth=.24+z*.76,spread=w*(.68+z*.68),cy=ybase+Math.pow(z,1.72)*h*.81;for(let c=0;c<cols;c++){let u=c/(cols-1)*2-1,x=u*spread+w/2;const dist=Math.hypot((x-mx)*.75,cy-my),disturb=(v.hover?Math.exp(-dist*dist/12000)*Math.sin(dist*.05-t*3)*h*.09:0)*bend;const ridge=(Math.sin(u*5.9+z*8-t*.72)+.47*Math.cos(u*10-z*6+t*.5)+.24*Math.sin(u*18+z*5))*h*.14*depth;
   const y=cy+ridge+disturb;const a=clamp((.18+z*.64)*(1-Math.max(0,Math.abs(u)-.58)*.5),.03,.83);const bright=(c+r*7)%13===0;ctx.fillStyle=night?`rgba(255,${bright?90:10},${bright?90:10},${a})`:`rgba(240,0,0,${a*.80})`;const size=.45+z*(small?1.9:2.7)+(bright?.55:0);ctx.beginPath();ctx.ellipse(x,y,size,size*.65,0,0,tau);ctx.fill();}}
 }
 function trackWave(v){if(!v)return;const parent=v.canvas.parentElement;parent.addEventListener('pointermove',e=>{const r=v.canvas.getBoundingClientRect();v.dx=e.clientX-r.left;v.dy=e.clientY-r.top;v.hover=true;dirty=true});parent.addEventListener('pointerleave',()=>{v.hover=false;dirty=true})}
 const seeded=(i,j=0)=>{const x=Math.sin(i*127.1+j*311.7)*43758.5453;return x-Math.floor(x)};
 const count=3300;const shapes=[[],[],[]];
 // Solid shield outline and broad curved faces, circuit-board processor, network globe.
 for(let i=0;i<count;i++){
  let u=seeded(i,1),v=seeded(i,2),j=seeded(i,3),k=seeded(i,4),a=u*tau;
  let y=v*2-1,xmax=y<.05?1.04*(.28+.72*(y+1)/1.05):1.05-.13*(y-.05),x=(u*2-1)*xmax,z=(j>.5?1:-1)*(.16+.16*(1-(x/xmax)**2));
  if(i%4===0){x=(i%8===0?-1:1)*xmax;z=(j-.5)*.42} if(i%9===0){y=1-.22*Math.abs(u*2-1);x=(u*2-1)*.94;z=(j-.5)*.4}
  shapes[0].push([x,y,z,k]);
  // Dense chip top, edge pins and an engraved central grid.
  x=(u*2-1)*.92;y=(v*2-1)*.92;z=j>.5?.13:-.13;
  if(i%3===0){const side=i%4,p=(Math.floor(u*19)/18*2-1)*.87,len=.94+v*.34; x=side<2?(side===0?-len:len):p;y=side>=2?(side===2?-len:len):p;z=.03+.045*(j-.5)}
  if(i%13===0){x=Math.round(x*8)/8;y=Math.round(y*8)/8;z=.16}
  shapes[1].push([x,y,z,k]);
  const phi=Math.acos(2*v-1),rad=1.04+(i%8===0?.15:0);shapes[2].push([rad*Math.sin(phi)*Math.cos(a),rad*Math.cos(phi),rad*Math.sin(phi)*Math.sin(a),k]);
 }
 function transform(x,y,z,yaw,pitch){const c=Math.cos(yaw),s=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),xx=x*c+z*s,zz=-x*s+z*c;return [xx,y*cp-zz*sp,y*sp+zz*cp]}
 function pointDraw(v,t){const {ctx,w,h}=v;ctx.clearRect(0,0,w,h);const blend=v.mix===1?1:clamp((clock-v.started)/.7,0,1);const ease=blend*blend*(3-2*blend);if(blend===1)v.mix=1;let src=shapes[v.from??v.shape],dest=shapes[v.shape];const scale=Math.min(w*.31,h*.37),cx=w*.5,cy=h*.48;let yaw=v.yaw+t*.32,pitch=v.pitch+.13+Math.sin(t*.45)*.085;
  const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,scale*1.6);glow.addColorStop(0,'rgba(120,0,0,.19)');glow.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
  // Low-contrast orbital field behind the point model.
  ctx.strokeStyle='#3b1111';ctx.lineWidth=.6;for(let i=0;i<4;i++){ctx.beginPath();ctx.ellipse(cx,cy,scale*(1.2+i*.15),scale*(.45+i*.07),-.12,0,tau);ctx.stroke()}
  const points=[];for(let i=0;i<count;i++){const a=src[i],b=dest[i],jitter=reduce.matches?0:Math.sin(i*.7+t*1.6)*.012;const p=transform(a[0]+(b[0]-a[0])*ease,a[1]+(b[1]-a[1])*ease+jitter,a[2]+(b[2]-a[2])*ease,yaw,pitch);points.push([p[0],p[1],p[2],b[3]])}points.sort((a,b)=>a[2]-b[2]);
  for(const [x,y,z,k] of points){const p=4/(4-z),sx=cx+x*scale*p,sy=cy-y*scale*p,depth=clamp((z+1.6)/3.2,0,1),hot=k>.91,r=(.48+depth*.9+(hot?.55:0))*p;ctx.fillStyle=`rgba(255,${hot?140:Math.round(6+depth*32)},${hot?140:Math.round(8+depth*15)},${.25+depth*.68})`;ctx.fillRect(sx,sy,r*1.6,r*1.6);}
  // Small drifting field points, not a separate network connection claim.
  for(let i=0;i<82;i++){let a=seeded(i,15)*tau+t*.04,rr=(.85+seeded(i,18)*.8)*scale;ctx.fillStyle=`rgba(255,25,25,${.08+seeded(i,19)*.3})`;ctx.fillRect(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr*.66,1.5,1.5)}
 }
 function drag(v,reset){if(!v)return;const c=v.canvas;c.addEventListener('pointerdown',e=>{if(e.button!==0)return;v.drag=true;v.lastX=e.clientX;v.lastY=e.clientY;try{c.setPointerCapture(e.pointerId)}catch{};c.focus({preventScroll:true})});c.addEventListener('pointermove',e=>{if(!v.drag)return;v.yaw+=(e.clientX-v.lastX)*.012;v.pitch=clamp(v.pitch+(e.clientY-v.lastY)*.012,-1.3,1.3);v.lastX=e.clientX;v.lastY=e.clientY;dirty=true});for(const event of ['pointerup','pointercancel','lostpointercapture'])c.addEventListener(event,()=>v.drag=false);c.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(e.key))return;e.preventDefault();if(e.key==='Home')v.yaw=v.pitch=0;if(e.key==='ArrowLeft')v.yaw-=.18;if(e.key==='ArrowRight')v.yaw+=.18;if(e.key==='ArrowUp')v.pitch-=.13;if(e.key==='ArrowDown')v.pitch+=.13;dirty=true});q(reset)?.addEventListener('click',()=>{v.yaw=v.pitch=0;dirty=true});}
 const waveView=surface('#hero-wave',wave);trackWave(waveView);surface('#footer-wave',wave);
 const point=surface('#point-object',pointDraw);drag(point,'#reset-point');
 const slides=[['01 / FINANCIAL SECURITY','FraudShield',' AI NEXUS','A full-stack educational prototype for simulated transaction risk assessment and explainable fraud detection.','fraudshield.html','Explore project'],['02 / SOFTWARE ENGINEERING','Software',' architecture','Building practical applications with Python, React, FastAPI and maintainable systems.','#skills','View technology stack'],['03 / RESEARCH & INTELLIGENCE','AI',' and 6G','Exploring intelligent systems and next-generation radio networks for human-wildlife conflict mitigation.','#research','Explore research']];
 let active=0,manualUntil=0;
 function setSlide(i,manual=false){if(i<0||i>2)return;if(manual)manualUntil=Date.now()+12000;if(i===active)return;active=i;const s=slides[i];q('#show-kicker').textContent=s[0];const em=document.createElement('em');em.textContent=s[1];q('#show-title').replaceChildren(em,document.createTextNode(s[2]));q('#show-desc').textContent=s[3];q('#show-link').href=s[4];q('#show-link').textContent=s[5]+' ›';q('#show-num').textContent='0'+(i+1);qa('[data-show]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.show===i)));if(point){point.from=point.shape;point.shape=i;point.mix=paused||reduce.matches?1:0;point.started=clock;if(point.mix===1)point.from=i;}dirty=true;}
 qa('[data-show]').forEach(b=>b.addEventListener('click',()=>setSlide(+b.dataset.show,true)));
 const pause=q('#motion-pause');pause.addEventListener('click',()=>{paused=!paused;pause.setAttribute('aria-pressed',String(paused));pause.textContent=paused?'▷ Resume motion':'Ⅱ Pause motion';dirty=true});
 function onScroll(){const section=q('#showcase'),r=section.getBoundingClientRect();if(!paused&&!reduce.matches&&innerWidth>780&&Date.now()>manualUntil&&r.top<100&&r.bottom>100){const available=Math.max(1,r.height-q('.showcase-sticky').offsetHeight),n=clamp((100-r.top)/available,0,.999);setSlide(Math.floor(n*3));}dirty=true;}
 addEventListener('scroll',onScroll,{passive:true});
 // Exploded architecture stack with projected three-dimensional faces and circuit traces.
 const layerNames=[['Application','API / processing','Data & storage'],['Access control','Risk engine','Audit data'],['Input','Algorithm','Output']];
 function layerDraw(v,t){const {ctx,w,h}=v;ctx.clearRect(0,0,w,h);const n=dark(v),scale=Math.min(w*.20,h*.28),cx=w*.44,cy=h*.5;const yaw=.66+v.yaw+Math.sin(t*.32)*.10,pitch=.65+v.pitch;const mode=Math.max(0,qa('[role=tab]').findIndex(x=>x.getAttribute('aria-selected')==='true'));
  function p(x,y,z){const a=transform(x,y,z,yaw,pitch);return [cx+a[0]*scale,cy-a[1]*scale,a[2]]}function path(a,fill,stroke){ctx.beginPath();a.forEach((xy,i)=>i?ctx.lineTo(xy[0],xy[1]):ctx.moveTo(xy[0],xy[1]));ctx.closePath();ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.stroke()}
  // Faint connection grid and vertical connectors.
  for(let i=0;i<4;i++){const x=i%2?1:-1,z=i>1?.74:-.74,a=p(x,-1.2,z),b=p(x,1.2,z);ctx.strokeStyle=n?'#8d3434':'#edb2b2';ctx.setLineDash([3,5]);ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke()}ctx.setLineDash([]);
  const labels=[];for(let l=0;l<3;l++){const y=(l-1)*.77+Math.sin(t*.7+l)*.025,th=.14,x=1.22,z=.83;const top=[p(-x,y,z),p(x,y,z),p(x,y,-z),p(-x,y,-z)],bottom=[p(-x,y-th,z),p(x,y-th,z),p(x,y-th,-z),p(-x,y-th,-z)];const fill=l===1?'#d90000':n?'#242424':'#d9dce1',edge=l===1?'#ff4b4b':n?'#777':'#9da1a7';for(let k=0;k<4;k++){let j=(k+1)%4;path([top[k],top[j],bottom[j],bottom[k]],l===1?'#810000':n?'#151515':'#b5b9c0',edge)}path(top,fill,edge);
   for(let i=0;i<7;i++){const x=-.86+i*.28,a=p(x,y+.002,-.59),b=p(x,y+.002,.59);ctx.strokeStyle=l===1?'#ff9999':n?'#555':'#b2b6bd';ctx.beginPath();ctx.moveTo(a[0],a[1]);ctx.lineTo(b[0],b[1]);ctx.stroke();}
   const right=top.reduce((a,b)=>a[0]>b[0]?a:b);labels.push([right[0],right[1],layerNames[mode][2-l]]);
  }
  ctx.font='600 11px Arial';for(const [x,y,text] of labels){const endX=Math.max(x+9,Math.min(w-ctx.measureText(text).width-10,x+28));if(w<410)continue;ctx.strokeStyle=n?'#999':'#737373';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,y);ctx.stroke();ctx.fillStyle=n?'#eee':'#292929';ctx.textAlign='left';ctx.fillText(text,Math.min(endX+4,w-ctx.measureText(text).width-3),y-5);}
 }
 const layers=surface('#layer-scene',layerDraw);drag(layers,'#reset-layers');qa('[data-expertise]').forEach(b=>b.addEventListener('click',()=>dirty=true));q('#expert-panel')?.addEventListener('keydown',()=>dirty=true);
 function globe(v,t){const {ctx,w,h}=v;ctx.clearRect(0,0,w,h);const n=dark(v),cx=w/2,cy=h/2,r=Math.min(w,h)*.34;const pts=shapes[2];const yaw=t*.22+.4,pitch=.35;ctx.strokeStyle=n?'#852020':'#e1a8a8';ctx.lineWidth=1;for(let i=0;i<3;i++){ctx.beginPath();ctx.ellipse(cx,cy,r*(1.18+i*.17),r*(.35+i*.08),-.38+i*.37,0,tau);ctx.stroke()}for(let i=0;i<pts.length;i+=2){const p=transform(...pts[i].slice(0,3),yaw,pitch);const k=4/(4-p[2]),alpha=p[2]>0?.68:.13;ctx.fillStyle=`rgba(235,0,0,${alpha})`;ctx.beginPath();ctx.arc(cx+p[0]*r*k,cy-p[1]*r*k,(p[2]>.2?1.25:.6)*k,0,tau);ctx.fill();}ctx.fillStyle=n?'#fff':'#1b1b1b';ctx.font='700 22px Arial';ctx.textAlign='center';ctx.fillText('AI / 6G',cx,cy+6);}
 surface('#research-globe',globe);
 new MutationObserver(()=>{dirty=true}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});reduce.addEventListener('change',()=>dirty=true);
 function frame(now){let dt=Math.min(50,previous?now-previous:0);previous=now;if(!paused&&!reduce.matches&&!document.hidden)clock+=dt/1000;const animated=!paused&&!reduce.matches&&!document.hidden;if((dirty||animated)&&now-lastPaint>=30){lastPaint=now;dirty=false;for(const v of canvases){if(v.visible||v.w>1&&!v.initial){v.draw(v,clock);v.initial=true;}}}requestAnimationFrame(frame)}requestAnimationFrame(frame);
})();
