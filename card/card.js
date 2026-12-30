// Orient the card in screen space. Quaternions let a vertical drag pass
// through either pole without flipping the direction of the next drag.
(() => {
  const find = selector => document.querySelector(selector)
  const stage = find('.stage'), handle = find('.handle'), card = find('.solid')
  const shadow = find('.shadow'), spin = find('.spin'), status = find('#side')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const pi = Math.PI
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  const unit = q => {
    const len = Math.hypot(...q)
    return q.map(v => v / len)
  }
  function product([w,x,y,z], [a,b,c,d]) {
    return unit([w*a-x*b-y*c-z*d, w*b+x*a+y*d-z*c, w*c+y*a+z*b-x*d, w*d+z*a+x*c-y*b])
  }
  function rotation(x,y,z) {
    const angle = Math.hypot(x,y,z)
    const k = angle ? Math.sin(angle/2)/angle : 0
    return [Math.cos(angle/2),x*k,y*k,z*k]
  }
  function interpolate(a,b,t) {
    const dot = a.reduce((n,v,i) => n+v*b[i],0)
    const angle = Math.acos(clamp(Math.abs(dot),0,1))
    const blend = f => angle < .001 ? f : Math.sin(f*angle) / Math.sin(angle)
    const k = blend(1-t), l = blend(t) * (dot < 0 ? -1 : 1)
    return unit(a.map((v,i) => v*k + b[i]*l))
  }
  const front = [1,0,0,0], back = [0,0,1,0]
  const neutral = product(rotation(0,0,-.105), product(rotation(0,-.27,0),rotation(.16,0,0)))
  const labels = [status.textContent,'Back. Mavrix Technologies. mavrixtechnologies.online. Mavrixfy and SubTrack AI on Google Play. QR code for Satvik’s portfolio.']
  let q = reduce.matches ? front : neutral, side = 0
  let width, frameWidth, frameHeight
  let tween = null, playing = false, velocity = [0,0,0], frame = 0, last = 0
  function paint() {
    const [w,x,y,z] = q
    const nx = 2*(x*z+w*y), ny = 2*(y*z-w*x), nz = 1-2*(x*x+y*y)
    const next = nz < 0 ? 1 : 0
    if (side !== next) {
      side = next
      status.textContent = labels[side]
    }
    // Project the four corners. Only shrink the card on turns where it
    // would extend off-screen, so even a rolled card stays within reach.
    const ax = 1-2*(y*y+z*z), ay = 2*(x*y+w*z), az = 2*(x*z-w*y)
    const bx = 2*(x*y-w*z), by = 1-2*(x*x+z*z), bz = 2*(y*z+w*x)
    let sx = 0, sy = 0
    for (const u of [-.5,.5]) for (const v of [-241/766,241/766]) {
      const depth = 1 - (u*az + v*bz)/2.45
      sx = Math.max(sx, Math.abs(u*ax+v*bx)/depth)
      sy = Math.max(sy, Math.abs(u*ay+v*by)/depth)
    }
    const size = Math.min(1, frameWidth*.479/(width*sx), frameHeight*.477/(width*sy))
    const radians = 2*Math.acos(clamp(w,-1,1))
    card.style.transform = 'rotate3d('+x+','+y+','+z+','+radians+'rad) scale3d('+size+','+size+','+size+')'
    const highlights = (nx*(side ? -1 : 1) + ny*.45)
    card.style.setProperty('--hx', 37+highlights*84+'%')
    card.style.setProperty('--hy', 10+ny*87+'%')
    card.style.setProperty('--light', .055+.13*Math.abs(highlights))
    card.style.setProperty('--glint', clamp(49+highlights*93,-16,118)+'%')
    shadow.style.setProperty('--drop', Math.min(frameHeight*.46,width*(.43+.12*(1-Math.abs(nz))))+'px')
    shadow.style.setProperty('--offset', width*(.035-az*.115)+'px')
    shadow.style.setProperty('--spread', width*(.31+.49*size*Math.abs(ax)+.19*Math.abs(bx))+'px')
    shadow.style.setProperty('--density', .29+Math.abs(nz)*.25)
  }
  function layout() {
    frameWidth = stage.clientWidth
    frameHeight = stage.clientHeight
    width = Math.max(1,Math.min(920,frameWidth*.886,frameHeight*.99,Math.max(570,frameWidth*.56)))
    handle.style.setProperty('--w',width+'px')
    handle.style.setProperty('--persp',2.45*width+'px')
    paint()
  }
  new ResizeObserver(layout).observe(stage)
  layout()
  function schedule() {
    if (!frame) frame = requestAnimationFrame(tick)
  }
  function tick(now) {
    frame = 0
    const dt = clamp((now-last)/1000,0,.04)
    last = now
    if (tween) {
      const t = clamp((now-tween.time)/tween.duration,0,1)
      q = interpolate(tween.from,tween.to,t*t*(3-2*t))
      if (t>=1) tween = null
    } else if (playing) {
      q = product(rotation(0,dt*.88,0),q)
    } else if (Math.hypot(...velocity)>.025) {
      q = product(rotation(...velocity.map(v=>v*dt)),q)
      velocity = velocity.map(v=>v*Math.exp(-6.5*dt))
    }
    paint()
    if (tween || playing || Math.hypot(...velocity)>.025) schedule()
  }
  function stop() {
    playing = false
    spin.setAttribute('aria-pressed','false')
    spin.title = 'Spin'
    tween = null
    velocity = [0,0,0]
  }
  function turn(to,duration=620) {
    stop()
    if (reduce.matches) { q = to; paint(); return }
    tween = {from:q,to,duration,time:performance.now()}
    schedule()
  }
  function flip() { turn(side ? front : back) }
  function reset() { turn(front,440) }
  // Some mobile browsers eat the first synthetic click after a fast drag.
  function control(button, action) {
    let touchTime = -Infinity
    button.addEventListener('pointerup', e => {
      if (e.pointerType!=='touch' || !e.isPrimary) return
      const rect = button.getBoundingClientRect()
      if (e.clientX<rect.left || e.clientX>rect.right || e.clientY<rect.top || e.clientY>rect.bottom) return
      touchTime = performance.now()
      action()
    })
    button.onclick = e => {
      if (!e.detail || performance.now() - touchTime > 550) action()
    }
  }
  control(find('.flip'),flip)
  control(find('.reset'),reset)
  control(spin, () => {
    const begin = !playing
    stop()
    if (begin) {
      playing = true
      spin.setAttribute('aria-pressed','true')
      spin.title = 'Pause'
      schedule()
    }
  })
  // The stage captures the pointer even when the card turns edge-on.
  const points = new Map()
  let moved = false, previousTime = 0, startX = 0, startY = 0
  const twist = () => {
    const [a,b] = [...points.values()]
    return Math.atan2(b.y-a.y,b.x-a.x)
  }
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || points.size>=2 || (e.pointerType==='touch' && points.size===0 && !handle.contains(e.target))) return
    stop()
    if (!points.size) {
      startX = e.clientX
      startY = e.clientY
      moved = false
    } else moved = true
    previousTime = e.timeStamp
    handle.setPointerCapture(e.pointerId)
    points.set(e.pointerId,{x:e.clientX,y:e.clientY})
  })
  handle.addEventListener('pointermove',e => {
    const point = points.get(e.pointerId)
    if (!point) return
    if (!moved && Math.hypot(e.clientX-startX,e.clientY-startY)<5) return
    moved = true
    const dx = e.clientX-point.x, dy = e.clientY-point.y
    const roll = points.size === 2, prev = roll ? twist() : 0
    point.x = e.clientX
    point.y = e.clientY
    const scale = 4.35/width
    const step = roll ? [0,0,twist()-prev] : e.shiftKey ? [0,0,dx*scale] : [-dy*scale,dx*scale,0]
    q = product(rotation(...step),q)
    const dt = Math.max(8,e.timeStamp-previousTime)
    velocity = step.map((v,i)=>roll || reduce.matches ? 0 : .46*velocity[i]+.54*clamp(1000*v/dt,-6,6))
    previousTime = e.timeStamp
    paint()
  })
  function finish(e) {
    if (!points.delete(e.pointerId) || points.size) return
    if (e.type!=='pointerup' || e.timeStamp-previousTime>70) velocity = [0,0,0]
    if (moved) schedule()
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) handle.addEventListener(type,finish)
  handle.addEventListener('click',e => {
    if (!moved || e.detail===0) flip()
  })
  document.addEventListener('keydown',e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key==='Home') {e.preventDefault();reset();return}
    const x = Number(e.key==='ArrowUp') - Number(e.key==='ArrowDown')
    const y = Number(e.key==='ArrowRight') - Number(e.key==='ArrowLeft')
    if (!x && !y) return
    e.preventDefault()
    stop()
    q = product(rotation(x*pi/12,e.shiftKey?0:y*pi/12,e.shiftKey?y*pi/12:0),q)
    paint()
  })
  if (!reduce.matches) {
    q = product(rotation(.14,-.23,-.09),neutral)
    turn(neutral,860)
  }
  const close = find('.close')
  if (window.parent !== window) {
    close.addEventListener('click', e => {
      e.preventDefault()
      parent.postMessage('mavrix:close',location.protocol==='file:' || location.origin==='null' ? '*' : location.origin)
    })
  }
  document.addEventListener('keydown', e => {
    if (e.key==='Escape' && !document.documentElement.classList.contains('preview')) {e.preventDefault();close.click()}
  })
})()
