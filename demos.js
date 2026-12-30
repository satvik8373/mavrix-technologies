// Small, local previews. The phone images are the original app screens.
(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  function preview(id, first, second){
    const scene = document.querySelector('#'+id+' .board')
    const control = scene.querySelector('.try')
    const label = control.querySelector('span')
    const foreground = scene.querySelector('.first'), rear = scene.querySelector('.second')
    control.onclick = () => {
      const changed = scene.classList.toggle('alternate')
      label.textContent = changed ? second : first
      if (reduced.matches || !window.gsap) return
      if (foreground) {
        const swap = gsap.timeline()
        swap.to([foreground,rear],{xPercent:i=>(i===0?-1:1)*(changed?34:-34),duration:.23,ease:'power2.out',overwrite:'auto'})
          .to([foreground,rear],{xPercent:0,duration:.4,ease:'power3.out'})
      } else {
        gsap.fromTo(scene.querySelector('.profile'),{scale:.92},{scale:1,overwrite:'auto',ease:'back.out(1.5)',duration:.44})
      }
    }
  }
  preview('mavrixfy','Show library','Show player')
  preview('subtrack','View calendar','View dashboard')
  preview('biolinks','Try retro theme','Try ocean theme')

  const board=document.querySelector('.meflix')
  const tools=board.querySelector('.tv-tools')
  const tv=board.querySelector('.tv-list')
  const launch=board.querySelector('.try')
  const labels=[...tv.querySelectorAll('b')]
  const next=tools.querySelector('.tv-next')
  let selected=0
  function browse(delta){
    selected=(selected+delta+labels.length)%labels.length
    tv.dataset.current=selected
    labels.forEach((label,i)=>label.classList.toggle('active',i===selected))
    tools.querySelector('output').textContent=labels[selected].textContent
    if(!reduced.matches && window.gsap)gsap.fromTo(tv.querySelectorAll('i'),{x:20*Math.sign(delta),opacity:.3},{x:0,opacity:1,duration:.3,stagger:.038,overwrite:true})
  }
  function show(active){
    board.classList.toggle('on',active)
    tv.hidden=tools.hidden=!active
    launch.hidden=active
    if(active)browse(0)
    ;(active?next:launch).focus({preventScroll:true})
  }
  launch.onclick=()=>show(true)
  next.onclick=()=>browse(1)
  tools.querySelector('.tv-prev').onclick=()=>browse(-1)
  tools.querySelector('.tv-exit').onclick=()=>show(false)
  tools.onkeydown=e=>{
    if(e.key==='Escape')show(false)
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault()
      browse(e.key==='ArrowLeft'?-1:1)
    }
  }
})()
