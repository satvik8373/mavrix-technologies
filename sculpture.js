// Build the two pieces of the supplied M from its original 860 x 500 outline.
// A rounded profile is swept along each closed contour, then capped at both ends.
(() => {
  const canvas = document.querySelector('#monogram')
  const host = canvas.parentNode
  // Skip WebGL entirely on mobile/iOS/in-app WebViews and show the static monogram image.
  const lite = matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches || /iP(hone|od|ad)|Instagram|FBAN|FBAV/i.test(navigator.userAgent)
  if (lite) { canvas.remove(); return }
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' })
  if (!gl) { canvas.tabIndex=-1;canvas.setAttribute("aria-label","Mavrix mark");return }
  const bars = [
    [[24,415],[232,24],[336,24],[505,377],[450,477],[277,132],[137,416]],
    [[440,170],[524,24],[640,24],[836,415],[722,415],[573,129],[494,269]]
  ]
  const vertices = []
  const cross = (a,b,c) => (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0])
  function cap(ring, sign) {
    const points = ring.slice()
    const normal = [0,0,sign]
    while (points.length>2) {
      const n = points.length
      const i = points.findIndex((p,i) => {
        const a=points[(i+n-1)%n],c=points[(i+1)%n]
        if (cross(a,p,c)>=0) return false
        return !points.some(q=>q!==a && q!==p && q!==c &&
          cross(a,p,q)<=0 && cross(p,c,q)<=0 && cross(c,a,q)<=0)
      })
      if (i<0) break
      for (const j of [(i+n-1)%n,i,(i+1)%n]) vertices.push(...points[j],...normal,0)
      points.splice(i,1)
    }
  }
  function outline(corners) {
    const result = []
    const unit=(x,y)=>[x/Math.hypot(x,y),y/Math.hypot(x,y)]
    corners.forEach(([x,y],i)=>{
      const relative=([a,b])=>unit(a-x,b-y)
      const [ax,ay]=relative(corners[(i+corners.length-1)%corners.length])
      const [bx,by]=relative(corners[(i+1)%corners.length])
      for (let j=0;j<=12;j++) {
        const t=j/12,s=1-t, r=.047
        const [dx,dy]=unit(t*bx-s*ax,t*by-s*ay)
        result.push([x+r*(ax*s*s+bx*t*t),y+r*(ay*s*s+by*t*t),-dy,dx])
      }
    })
    return result
  }
  function plate(edge, z, half, bevel, inset, material) {
    let last
    for (const sign of [-1,1]) {
      for (let k=0;k<=8;k++) {
        const angle = (sign<0 ? 8-k : k)*Math.PI/16
        const u = Math.cos(angle),v = Math.sin(angle)
        const depth = z+sign*(half-bevel+bevel*v)
        const offset = inset+bevel*(1-u)
        const ring=edge.map(([x,y,nx,ny])=>[x-nx*offset,y-ny*offset,depth,nx*u,ny*u,sign*v,material])
        if (last) {
          ring.forEach((a,i)=>{
            const j=(i+1)%ring.length
            vertices.push(...a,...last[i],...ring[j],...ring[j],...last[i],...last[j])
          })
        }
        if (v>.999) cap(ring.map(p=>p.slice(0,3)),sign)
        last=ring
      }
    }
  }
  bars.forEach(bar=>{
    const edge=outline(bar.map(([x,y])=>[(x-430)/406,(224-y)/406]))
    for(const sign of [-1,1]){
      plate(edge,sign*.158,.046,.012,0,0)
      plate(edge,sign*.097,.015,.004,.007,1)
      plate(edge,sign*.067,.014,.003,.005,1)
    }
    plate(edge,0,.054,.006,.007,2)
  })
  const shader = (type, source)=>{
    const stage=gl.createShader(type)
    gl.shaderSource(stage, source)
    gl.compileShader(stage)
    if (!gl.getShaderParameter(stage,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(stage))
    return stage
  }
  const prog=gl.createProgram()
  gl.attachShader(prog,shader(gl.VERTEX_SHADER,`
    attribute vec3 pos, normal;
    attribute float material;
    uniform vec3 angles;
    uniform vec2 size;
    varying vec3 P, N, uvw;
    varying float layer;
    void main(){
      vec3 c=cos(angles),s=sin(angles);
      mat3 X=mat3(1.,0.,0.,0.,c.x,s.x,0.,-s.x,c.x);
      mat3 Y=mat3(c.y,0.,-s.y,0.,1.,0.,s.y,0.,c.y);
      mat3 Z=mat3(c.z,s.z,0.,-s.z,c.z,0.,0.,0.,1.);
      mat3 R=Z*X*Y;
      uvw=pos;
      P=R*pos;
      N=R*normal;
      layer=material;
      float w=1.-P.z/3.9;
      gl_Position=vec4(P.xy*size,-P.z*.37,w);
    }
  `))
  gl.attachShader(prog,shader(gl.FRAGMENT_SHADER,`
    precision highp float;
    varying vec3 P,N,uvw;
    varying float layer;
    uniform float light;
    float g(float x,float w) { return exp(-(x*x)/(w*w)); }
    float grain(vec2 p){
      vec3 f=fract(p.xyx*vec3(.1031,.1030,.0973));
      f+=dot(f,f.yzx+33.33);
      return fract((f.x+f.y)*f.z);
    }
    void main(){
      vec3 n=normalize(N);
      vec3 eye=normalize(vec3(0.,0.,3.9)-P);
      vec3 r=reflect(-eye,n);
      float edge=pow(1.-abs(dot(n,eye)),3.);
      float x=uvw.x,y=uvw.y,z=abs(uvw.z);
      float line=x*.63-y*.76+.35*r.x-.2*r.y+light;
      
      float cap=smoothstep(.201,.204,z);
      vec3 acid=vec3(.817,1.,.193);
      vec3 ice=vec3(.942,.961,1.);
      float strip=.5*r.x+.67*r.y+.27*r.z+.27*P.x+light;
      float key=.57*g(strip+.2,.128)+.25*g(strip+.22,.42)+.85*g(strip-.57,.04);
      float fill=g(r.y+.62,.09)+.7*g(r.z+.46,.18)+.3*g(r.y-.16,.06);
      float shade=.045+key+.5*fill+.13*edge;
      float face=.065+.15*g(line-.75,.36)+.71*g(line+.62,.37)+.135*g(line+.31,.067)+.075*g(line-.06,.2);
      face+=.052*g(line-.83,.06)+.025*y;
      float shine=max(g(line+.53,.26),g(line-.97,.35));
      vec3 metal=mix(ice*shade,mix(ice,vec3(1.,.993,.948),shine)*face,cap);
      float rim=g(z-.197,.004)*.95+g(z-.116,.003)*.54;
      metal+=ice*rim*(.28+key+edge);
      metal+=acid*(.105*g(line+.91,.12)*cap+(.25+.5*edge)*g(z-.117,.017));
      if(layer>1.5){
        metal=acid* (.84+.22*g(z,.02)+.18*g(strip-.3,.055)) + .18*vec3(g(strip+.04,.3));
      }else if(layer>.5){
        metal=ice*(.045+.49*key)+acid*(.53*g(z-.054,.018)+.19*g(z-.084,.005)+.55*g(z-.106,.002));
      }
      float noise=grain(gl_FragCoord.xy)-.5;
      float brush=grain(floor(vec2((x+y*.25)*10.,(y-x*.25)*1510.)))-.5;
      metal+=(noise*.049+brush*.028)*(.72+.28*cap);
      gl_FragColor=vec4(metal,1.);
    }
  `))
  gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW)
  const count=vertices.length/7
  vertices.length=0
  for (const [name,len,offset] of [['pos',3,0],['normal',3,3],['material',1,6]]) {
    const a=gl.getAttribLocation(prog,name)
    gl.enableVertexAttribArray(a)
    gl.vertexAttribPointer(a,len,gl.FLOAT,false,28,offset*4)
  }
  const uniform=name=>gl.getUniformLocation(prog,name)
  const size=uniform('size'),angles=uniform('angles'),light=uniform('light')
  gl.enable(gl.DEPTH_TEST)
  const modal=document.querySelector("#card-viewer")
  if (modal) new MutationObserver(()=>{if (!modal.open)update()}).observe(modal,{attributeFilter:["open"]})
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const pose={progress:0,entrance:0,tilt:0}
  const target={x:0,y:0}, mouse={x:0,y:0}
  let frame=0, last=0, phase=0, drag=null, visible=true, dirty=true
  function draw(time) {
    frame=0
    if (!visible || document.hidden || modal?.open || gl.isContextLost()) return
    const animate=!reduced.matches
    const dt=Math.min((time-last)*.001,.042)
    if (!dirty && animate && dt<.022 && !drag) return start()
    last=time
    if(animate)phase+=dt
    const ease=animate ? 1-Math.exp(-dt*8) : 1
    for(const k of ['x','y']) mouse[k]+=(target[k]-mouse[k])*ease
    const y=mouse.x*.25+pose.progress*1.27+pose.entrance
    const drift=animate?Math.sin(phase*.72):0
    gl.uniform3f(angles,-.32+mouse.y*.18+drift*.045+pose.progress*.42,
      -.48+y+drift*.075+pose.tilt,.24+mouse.x*.024+drift*.027+pose.progress*.24-pose.entrance*.18)
    gl.uniform1f(light,drift*.12+mouse.x*.105+pose.progress*.5)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.drawArrays(gl.TRIANGLES,0,count)
    host.classList.add('lit')
    dirty=false
    if(animate)start()
  }
  function start(){
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw)
  }
  function update(){dirty=true;start()}
  function resize(){
    if (!host.clientWidth || !host.clientHeight) return
    const d=Math.min(devicePixelRatio*1.4,2,1450/host.clientWidth)
    const w=canvas.width=Math.max(1,Math.round(host.clientWidth*d)),h=canvas.height=Math.max(1,Math.round(host.clientHeight*d))
    gl.viewport(0,0,w,h)
    gl.uniform2f(size,.795,.795*w/h)
    update()
  }
  new ResizeObserver(resize).observe(host)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting; if (visible)update()}).observe(host)
  document.addEventListener('visibilitychange',update)
  reduced.addEventListener('change',update)
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();visible=false;host.classList.remove('lit')})
  const home=document.querySelector('#home')
  home.addEventListener('pointermove',e=>{
    if(drag!==null){
      pose.tilt=drag.angle+(e.clientX-drag.x)/host.clientWidth*6.28
      update()
    }else if(e.pointerType==='mouse'&&!reduced.matches){
      target.x=e.clientX/innerWidth*2-1
      target.y=e.clientY/innerHeight*2-1
    }
  })
  home.addEventListener('pointerleave',()=>{target.x=target.y=0})
  canvas.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return
    canvas.setPointerCapture(e.pointerId)
    window.gsap?.killTweensOf(pose,'tilt')
    drag={x:e.clientX,angle:pose.tilt}
  })
  function settle(){
    if(reduced.matches || !window.gsap){pose.tilt=0;update();return}
    gsap.to(pose,{tilt:Math.round(pose.tilt/(Math.PI*2))*Math.PI*2,ease:'power3.out',duration:1.05,onUpdate:update})
  }
  canvas.addEventListener('lostpointercapture',e=>{
    if(!drag)return
    if(Math.abs(e.clientX-drag.x)<5 && !reduced.matches)pose.tilt+=.4
    drag=null
    settle()
  })
  canvas.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      pose.tilt+=e.key==='ArrowLeft'?-.24:.24
      update()
      e.preventDefault()
    }
    if(e.key==='Escape'||e.key==='Home')settle()
  })
  resize()
  if(window.gsap && window.ScrollTrigger){
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      gsap.from(pose,{entrance:-.82,duration:1.65,ease:'power4.out',onUpdate:update})
      gsap.to(pose,{progress:1,ease:'none',onUpdate:update,scrollTrigger:{
        trigger:'#home',start:'top top',end:'bottom top',scrub:.38
      }})
    })
  }
})()

