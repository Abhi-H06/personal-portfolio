/* Native WebGL, local shaders and mesh geometry. No external 3D dependency. */
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const TAU = Math.PI * 2;
  const unit = v => { const l = Math.hypot(...v) || 1; return v.map(x => x/l); };
  const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const sub = (a,b) => a.map((x,i)=>x-b[i]);
  const matMul = (a,b) => {const c=new Float32Array(16);for(let j=0;j<4;j++)for(let i=0;i<4;i++)for(let k=0;k<4;k++)c[j*4+i]+=a[k*4+i]*b[j*4+k];return c;};
  const rx = a => {const c=Math.cos(a),s=Math.sin(a);return new Float32Array([1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]);};
  const ry = a => {const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);};
  const rz = a => {const c=Math.cos(a),s=Math.sin(a);return new Float32Array([c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]);};
  const translate = (x,y,z) => new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1]);
  const perspective = (fov,aspect,near,far) => {const f=1/Math.tan(fov/2),d=1/(near-far);return new Float32Array([f/aspect,0,0,0,0,f,0,0,0,0,(far+near)*d,-1,0,0,2*far*near*d,0]);};
  const vertex = `attribute vec3 aPos; attribute vec3 aNormal; attribute vec3 aColor;
uniform mat4 uModel; uniform mat4 uMVP; uniform mat4 uMV; varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos;
void main(){vNormal=mat3(uModel)*aNormal; vColor=aColor; vPos=(uMV*vec4(aPos,1.)).xyz; gl_Position=uMVP*vec4(aPos,1.);}`;
  const fragment = `precision mediump float; varying vec3 vNormal; varying vec3 vColor; varying vec3 vPos; uniform float uMetal;
void main(){vec3 n=normalize(vNormal); vec3 v=normalize(-vPos); vec3 r=reflect(-v,n);
float key=max(dot(n,normalize(vec3(-.45,.78,.72))),0.); float fill=max(dot(n,normalize(vec3(.85,-.25,.4))),0.);
float rim=pow(1.-max(dot(n,v),0.),3.); float shine=pow(max(dot(reflect(-normalize(vec3(-.45,.78,.72)),n),v),0.),45.);
float a=(r.y-.54)*10.; float b=(r.x+.45)*13.; float c=(r.y+r.x*.32+.35)*11.; float strip=exp(-a*a); float strip2=exp(-b*b); float stripe=exp(-c*c);
vec3 metal=vColor*(.12+key*.5+fill*.32)+vec3(1.,.04,.04)*strip*.77+vec3(.86,.86,.86)*strip2*.42+vec3(.72,0.,0.)*stripe*.65+vec3(1.,.96,.96)*shine*.72+vec3(.85,0.,0.)*rim*.38;
vec3 matte=vColor*(.40+key*.68+fill*.26)+vec3(.17,0.,0.)*rim;
vec3 color=mix(matte,metal,uMetal); gl_FragColor=vec4(clamp(color,0.,1.),1.);}`;
  function knot(detail=true){
    const N=detail?144:72,M=detail?28:16,points=[],out=[];
    const curve=t=>{const r=1.04+.37*Math.cos(3*t);return [r*Math.cos(2*t),r*Math.sin(2*t),.37*Math.sin(3*t)];};
    for(let i=0;i<N;i++){
      const t=TAU*i/N,p=curve(t),tangent=unit(sub(curve(t+.001),curve(t-.001))),b=unit(cross(tangent,[0,0,1])),n=unit(cross(b,tangent));
      for(let j=0;j<M;j++){const a=TAU*j/M,normal=n.map((x,k)=>x*Math.cos(a)+b[k]*Math.sin(a));const radius=.19+.035*Math.cos(t*6+a*2);const pos=p.map((x,k)=>x+radius*normal[k]);const tint=.88+.12*Math.cos(t*3+a);points.push([...pos,...normal,.86*tint,.012*tint,.012*tint]);}
    }
    for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=((i+1)%N)*M+j,c=((i+1)%N)*M+(j+1)%M,d=i*M+(j+1)%M;for(const k of [a,b,c,a,c,d])out.push(...points[k]);}
    return new Float32Array(out);
  }
  function cityMesh(values,selected){
    const out=[];
    function box(x,y,z,sx,sy,sz,col){const x0=x-sx/2,x1=x+sx/2,y0=y-sy/2,y1=y+sy/2,z0=z-sz/2,z1=z+sz/2;const p=[[x0,y0,z0],[x1,y0,z0],[x1,y1,z0],[x0,y1,z0],[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1]];const fs=[[[0,3,2,1],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,4,7,3],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,7,6,2],[0,1,0]],[[0,1,5,4],[0,-1,0]]];for(const [idx,n] of fs)for(const j of [0,1,2,0,2,3])out.push(...p[idx[j]],...n,...col);}
    box(0,-.12,0,7.15,.19,4.15,[.12,.12,.12]);
    const peak=Math.max(1,...values.map(v=>v??0));
    for(let i=0;i<28;i++){const x=i%7-3,z=Math.floor(i/7)-1.5,v=values[i],sel=i===selected;const height=v==null?.09:v===0?.13:.28+Math.sqrt(v/peak)*2.3;
      box(x,.03,z,.83,.08,.83,sel?[.95,0,0]:[.19,.19,.19]);
      let col=v==null?[.15,.15,.15]:v===0?[.28,.10,.10]:[.55+.45*v/peak,.012,.012];if(sel)col=[1,.10,.10];
      box(x,.07+height/2,z,.63,height,.63,col);
      if(v>0){const bands=Math.min(4,Math.floor(height/.4));for(let j=1;j<=bands;j++){const y=.07+height*j/(bands+1);box(x,y,z,.65,.025,.65,[.35,.01,.01]);}box(x,.07+height+.018,z,.49,.036,.49,[1,.09,.09]);}
    }
    return new Float32Array(out);
  }
  class Scene {
    constructor(canvas,type,onFail){
      this.canvas=canvas;this.type=type;this.onFail=onFail;this.raf=0;this.visible=false;this.enabled=true;this.last=0;this.phase=0;this.drag=null;this.mx=0;this.my=0;this.resetValues();
      try {const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl)throw Error('WebGL unavailable');this.gl=gl;
        const shader=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;};
        const pr=gl.createProgram();gl.attachShader(pr,shader(gl.VERTEX_SHADER,vertex));gl.attachShader(pr,shader(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));this.program=pr;this.buffer=gl.createBuffer();this.attrs=['aPos','aNormal','aColor'].map(s=>gl.getAttribLocation(pr,s));this.uniforms=Object.fromEntries(['uModel','uMVP','uMV','uMetal'].map(s=>[s,gl.getUniformLocation(pr,s)]));gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);this.setMesh(type==='hero'?knot():cityMesh(Array(28).fill(null),-1));
      }catch(err){
        // Preserve interactive motion if GPU rendering is disabled. A new canvas is needed if WebGL already owns the old context.
        try {const fresh=canvas.cloneNode(false);canvas.replaceWith(fresh);canvas=this.canvas=fresh;this.ctx=canvas.getContext('2d');if(!this.ctx)throw Error('Canvas unavailable');this.backend='canvas';this.setMesh(type==='hero'?knot(false):cityMesh(Array(28).fill(null),-1));canvas.dataset.renderer='canvas';}
        catch(fallbackError){this.fail();return;}
      }
      if(!this.backend){this.backend='webgl';canvas.dataset.renderer='webgl';}
      const drawNow=()=>{this.draw();this.schedule();};
      new ResizeObserver(drawNow).observe(canvas);new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;if(this.visible)drawNow();else this.stop();},{threshold:.01}).observe(canvas);
      canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();this.fail()});
      canvas.addEventListener('pointerdown',e=>{if(e.button!==0&&e.pointerType==='mouse')return;this.drag={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);this.schedule();});
      canvas.addEventListener('pointermove',e=>{const r=canvas.getBoundingClientRect();this.mx=(e.clientX-r.left)/r.width*2-1;this.my=(e.clientY-r.top)/r.height*2-1;if(this.drag?.id===e.pointerId){this.y+=(e.clientX-this.drag.x)*.008;this.x=Math.max(-1.5,Math.min(1.5,this.x+(e.clientY-this.drag.y)*.008));this.drag.x=e.clientX;this.drag.y=e.clientY;}if(motion.matches||this.type==='city')this.draw();else this.schedule();});
      for(const ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>{this.drag=null;this.schedule()});canvas.addEventListener('pointerleave',()=>{this.mx=this.my=0;this.schedule()});
      canvas.addEventListener('keydown',e=>{const delta=.15;if(e.key==='ArrowLeft')this.y-=delta;else if(e.key==='ArrowRight')this.y+=delta;else if(e.key==='ArrowUp')this.x=Math.max(-1.5,this.x-delta);else if(e.key==='ArrowDown')this.x=Math.min(1.5,this.x+delta);else if(e.key==='+'||e.key==='=')this.zoomBy(-.5);else if(e.key==='-')this.zoomBy(.5);else if(e.key==='Home')this.reset();else return;e.preventDefault();this.draw();this.schedule();});
      if(type==='city')canvas.addEventListener('wheel',e=>{if(document.activeElement!==canvas&&!e.ctrlKey)return;e.preventDefault();this.zoomBy(e.deltaY*.008)},{passive:false});
      document.addEventListener('visibilitychange',()=>{if(document.hidden)this.stop();else drawNow()});motion.addEventListener('change',()=>{if(motion.matches)this.stop();drawNow()});drawNow();
    }
    fail(){this.enabled=false;this.stop();this.canvas.style.visibility='hidden';this.canvas.tabIndex=-1;this.onFail?.();}
    resetValues(){this.x=this.type==='hero'?.32:.62;this.y=this.type==='hero'?-.45:-.68;this.zoom=this.type==='hero'?5.1:13.5;this.phase=0;this.mx=this.my=0;}
    reset(){this.resetValues();this.draw();this.schedule();}
    zoomBy(d){this.zoom=Math.max(this.type==='hero'?3.8:8,Math.min(this.type==='hero'?8:24,this.zoom+d));this.draw();this.schedule();}
    setMesh(data){if(!this.enabled)return;if(this.backend==='canvas'){this.mesh=data;return;}const gl=this.gl;gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);this.count=data.length/9;}
    setCity(values,selected){if(this.type==='city'&&this.enabled){this.setMesh(cityMesh(values,selected));this.draw();}}
    stop(){if(this.raf)cancelAnimationFrame(this.raf);this.raf=0;}
    schedule(){if(!this.raf&&this.enabled&&this.visible&&!document.hidden&&!motion.matches&&this.type==='hero')this.raf=requestAnimationFrame(t=>this.frame(t));}
    frame(t){this.raf=0;if(!this.enabled||!this.visible||document.hidden||motion.matches)return;if(t-this.last>=(this.backend==='canvas'?42:28)){const dt=Math.min(60,t-this.last||28);this.last=t;if(!this.drag)this.phase+=dt*.00021;this.draw();}this.schedule();}
    drawCanvas(){
      const c=this.canvas,ctx=this.ctx,w=c.clientWidth,h=c.clientHeight;if(!w||!h||!this.mesh)return;const d=Math.min(devicePixelRatio||1,1.25);const W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}ctx.setTransform(d,0,0,d,0,0);ctx.clearRect(0,0,w,h);
      const hero=this.type==='hero',par=hero&&!motion.matches?.18:0,model=matMul(rx(this.x+this.my*par),matMul(ry(this.y+this.mx*par+(hero?this.phase:0)),rz(hero?-.17:0))),aspect=w/h,fov=hero?2*Math.atan(Math.tan(.74/2)/Math.min(1,aspect)):2*Math.atan(Math.tan(.70/2)/Math.min(1,aspect/1.3)),focal=h/(2*Math.tan(fov/2));
      const m=this.mesh,faces=[],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],transform=(x,y,z)=>[model[0]*x+model[4]*y+model[8]*z,model[1]*x+model[5]*y+model[9]*z,model[2]*x+model[6]*y+model[10]*z];const light=unit([-.45,.78,.72]),fillLight=unit([.85,-.25,.4]);
      for(let k=0;k<m.length;k+=27){let pts=[],zSum=0,avg=[0,0,0],cx=0,cy=0;for(let j=0;j<3;j++){const i=k+j*9,p=transform(m[i],m[i+1],m[i+2]),n=transform(m[i+3],m[i+4],m[i+5]);p[1]+=hero?0:-.65;const depth=this.zoom-p[2];pts.push([w/2+p[0]*focal/depth,h/2-p[1]*focal/depth]);zSum+=p[2];cx+=p[0];cy+=p[1];for(let a=0;a<3;a++)avg[a]+=n[a];}const n=unit(avg),v=unit([-cx/3,-cy/3,this.zoom-zSum/3]);if(dot(n,v)<-.04)continue;const key=Math.max(0,dot(n,light)),fill=Math.max(0,dot(n,fillLight)),nv=Math.max(0,dot(n,v)),rim=(1-nv)**3,r=n.map((a,i)=>2*nv*a-v[i]);const s1=Math.exp(-Math.pow((r[1]-.54)*10,2)),s2=Math.exp(-Math.pow((r[0]+.45)*13,2)),s3=Math.exp(-Math.pow((r[1]+r[0]*.32+.35)*11,2)),ref=n.map((a,i)=>2*dot(n,light)*a-light[i]),shine=Math.max(0,dot(ref,v))**45;const color=[0,1,2].map(i=>{const base=m[k+6+i];return Math.round(255*Math.min(1,hero?base*(.12+key*.5+fill*.32)+[1,.04,.04][i]*s1*.77+[.86,.86,.86][i]*s2*.42+[.72,0,0][i]*s3*.65+[1,.96,.96][i]*shine*.72+[.85,0,0][i]*rim*.38:base*(.4+key*.68+fill*.26)+[.17,0,0][i]*rim))});faces.push({pts,z:zSum/3,color:`rgb(${color.join(',')})`});}
      faces.sort((a,b)=>a.z-b.z);ctx.lineWidth=.75;for(const face of faces){ctx.beginPath();ctx.moveTo(...face.pts[0]);ctx.lineTo(...face.pts[1]);ctx.lineTo(...face.pts[2]);ctx.closePath();ctx.fillStyle=ctx.strokeStyle=face.color;ctx.fill();ctx.stroke();}
    }
    draw(){if(!this.enabled)return;if(this.backend==='canvas'){this.drawCanvas();return;}const gl=this.gl,c=this.canvas,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.5);const W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H;}gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.useProgram(this.program);gl.bindBuffer(gl.ARRAY_BUFFER,this.buffer);this.attrs.forEach((a,i)=>{gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,3,gl.FLOAT,false,36,i*12)});
      const hero=this.type==='hero',par=hero&&!motion.matches?.18:0;const model=matMul(rx(this.x+this.my*par),matMul(ry(this.y+this.mx*par+(hero?this.phase:0)),rz(hero?-.17:0)));const view=translate(0,hero?0:-.65,-this.zoom);const mv=matMul(view,model);const aspect=W/H;const fov=hero?2*Math.atan(Math.tan(.74/2)/Math.min(1,aspect)):2*Math.atan(Math.tan(.70/2)/Math.min(1,aspect/1.3));const mvp=matMul(perspective(fov,aspect,.1,60),mv);gl.uniformMatrix4fv(this.uniforms.uModel,false,model);gl.uniformMatrix4fv(this.uniforms.uMV,false,mv);gl.uniformMatrix4fv(this.uniforms.uMVP,false,mvp);gl.uniform1f(this.uniforms.uMetal,hero?1:0);gl.drawArrays(gl.TRIANGLES,0,this.count);
    }
  }
  window.PortfolioScene=Scene;
})();
