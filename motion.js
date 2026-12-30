// One scroll clock. The native page sets all section lengths, including open details.
(() => {
  const by=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
  const strokes=by('.signal g')
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const lite=matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches || /iP(hone|od|ad)|Instagram|FBAN|FBAV/i.test(navigator.userAgent)
  // The bend echoes the trailing x on the printed card.
  const curves=lite?8:39
  for(let i=0;i<curves;i++){
    const t=curves>1?i/(curves-1):0
    const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
    curve.setAttribute('d',`M-150 ${540+t*170} C250 ${750-t*156},520 ${573+t*24},738 ${610+t*47} S1040 ${590-t*186},1196 ${567-t*183} S1519 ${285+t*184},1720 ${145+t*221}`)
    curve.setAttribute('stroke-width', lite ? 1.15 : .95)
    curve.setAttribute('opacity',.22+.65*(1-t)**2)
    strokes.append(curve)
  }

  const gallery=by('.gallery'), projects=all('.project')
  const controls=all('[data-layout]')
  const refresh=()=>window.ScrollTrigger?.refresh()
  controls.forEach(control=>{
    control.onclick=()=>{
      if(control.getAttribute('aria-pressed')==='true')return
      controls.forEach(el=>el.setAttribute('aria-pressed',String(el===control)))
      const art=all('.board')
      const before=art.map(el=>el.getBoundingClientRect())
      gallery.classList.toggle('list',control.dataset.layout==='list')
      refresh()
      if(reduced.matches || !window.gsap)return
      const after=art.map(el=>el.getBoundingClientRect())
      art.forEach((el,i)=>{
        gsap.fromTo(el,{x:before[i].x-after[i].x,y:before[i].y-after[i].y,scale:before[i].width/after[i].width},
          {x:0,y:0,scale:1,duration:.65,ease:'power3.inOut',transformOrigin:'0 0',overwrite:true,clearProps:'transform'})
      })
      gsap.from('.description',{opacity:0,y:10,duration:.4,delay:.24,stagger:.04,ease:'power2.out'})
    }
  })
  all('details').forEach(el=>el.addEventListener('toggle',refresh))
  const sections=all('main > section'),links=all('#nav a[href^="#"]')
  function indicate(){
    const id=sections.filter(el=>el.getBoundingClientRect().top<innerHeight*.36).at(-1)?.id
    for (const a of links){
      if(a.hash==='#'+id)a.setAttribute('aria-current','location')
      else a.removeAttribute('aria-current')
    }
  }
  addEventListener('scroll',indicate,{passive:true})
  indicate()
  // Use pure native scrolling with zero scrub/ticker overhead on mobile, iOS, and in-app WebViews.
  if(lite || !window.gsap || !window.ScrollTrigger)return
  gsap.registerPlugin(ScrollTrigger)
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    let smooth
    if(window.Lenis){
      smooth = new Lenis({lerp:.102, wheelMultiplier:.96, smoothWheel:true, syncTouch:false, anchors:false})
      smooth.on('scroll',ScrollTrigger.update)
      const run=t=>smooth.raf(t*1000)
      gsap.ticker.add(run)
      const dialogs=all('dialog')
      const modalChange=new MutationObserver(()=>dialogs.some(dialog=>dialog.open)?smooth.stop():smooth.start())
      dialogs.forEach(dialog=>modalChange.observe(dialog,{attributeFilter:['open']}))
      const goto=e=>{
        const a=e.target.closest('a[href^="#"]')
        if(!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey)return
        const target=document.getElementById(a.hash.slice(1))
        if(!target)return
        e.preventDefault()
        if(location.hash!==a.hash)history.pushState(null,'',a.hash)
        smooth.scrollTo(target,{offset:0,duration:1.15,
          easing:t=>1-Math.pow(1-t,4),onComplete:()=>{
            target.setAttribute('tabindex','-1')
            target.focus({preventScroll:true})
          }})
      }
      document.addEventListener('click',goto)
      smooth.dispose=()=>{
        gsap.ticker.remove(run)
        modalChange.disconnect()
        document.removeEventListener('click',goto)
        smooth.destroy()
      }
    }

    const opening=gsap.timeline({defaults:{ease:'power4.out'}})
    opening.from('h1 b',{yPercent:102,duration:1.02,stagger:.095},0)
      .from('.intro .eyebrow,.intro p,.base',{opacity:0,y:15,duration:.9,stagger:.085},.19)
      .from('.signal g',{x:-155,opacity:0,duration:1.55},0)
    const hero=gsap.timeline({scrollTrigger:{trigger:'#home',start:'top top',end:'bottom top',scrub:.33}})
    hero.to('.intro',{yPercent:-22,ease:'none'},0)
      .to('.sculpture',{yPercent:8,scale:.72,ease:'none'},0)
      .to('.signal',{yPercent:-17,xPercent:-8,rotation:-7,ease:'none'},0)
    hero.to('.sculpture,.base',{opacity:0,duration:.22,ease:'power1.in'},.26)
    // Flex the ivory leading edge as it enters, then let the reading area settle.
    const bend={p:0}
    const edge=by('.bridge path')
    const rest=edge.getAttribute('d')
    gsap.to(bend,{p:1,ease:'none',scrollTrigger:{trigger:'#services',start:'top 108%',end:'top 14%',scrub:.32},onUpdate(){
      const n=Math.sin(Math.PI*bend.p)
      const x=590+bend.p*300
      edge.setAttribute('d','M0 116 C400 116 420 '+(116-n*113)+' '+x+' '+(116-n*113)+' S1140 116 1440 116V120H0Z')
    }})
    const reveal=(el,props={})=>gsap.from(el,{y:22,duration:.88,ease:'power3.out',...props,scrollTrigger:{trigger:el,start:'top 96%',once:true}})
    all('.work-title,.service-head,.bio,.contact-copy').forEach(el=>reveal(el))
    projects.forEach((project,i)=>{
      const art=project.querySelector('.board')
      const timeline=gsap.timeline({scrollTrigger:{trigger:art,start:'top bottom',end:'bottom top',scrub:.48}})
      const move=(selector,a,b)=>{
        const el=art.querySelector(selector)
        if(el)timeline.fromTo(el,a,{...b,ease:'none'},0)
      }
      move('.vinyl',{rotation:0},{rotation:133})
      move('.first',{yPercent:10,rotation:i?16:-18},{yPercent:-6,rotation:i?5:-6})
      move('.second',{yPercent:-8},{yPercent:8})
      move('.dial',{xPercent:0},{xPercent:-11})
      move('.profile',{rotation:-7,yPercent:4},{rotation:7,yPercent:-3})
      move('.one',{xPercent:-20,yPercent:25},{xPercent:14,yPercent:-18})
      move('.two',{xPercent:45},{xPercent:-85})
      move('.tv',{rotationY:-20,rotationZ:4},{rotationY:9,rotationZ:-5})
      move('.remote',{yPercent:18,rotation:21},{yPercent:-28,rotation:9})
      move('.pm-card',{yPercent:6,rotation:-6},{yPercent:-5,rotation:-1})
      move('.sf-card',{yPercent:6,rotation:6},{yPercent:-5,rotation:1})
      move('.sun-arc',{scale:.92,yPercent:8},{scale:1.08,yPercent:-4})

      reveal(project.querySelector('.description'),{y:16})
      gsap.fromTo(art,{clipPath:'inset(5% 4% 1% 4% round 24px)'},{clipPath:'inset(0% 0% 0% 0% round 0px)',ease:'power1.out',scrollTrigger:{trigger:art,start:'top 105%',end:'top 52%',scrub:.35}})
    })
    all('.services article').forEach(el=>{
      gsap.from(el.querySelectorAll('.echo'),{opacity:0,x:-26,stagger:.08,ease:'none',scrollTrigger:{trigger:el,start:'top 93%',end:'top 43%',scrub:.5}})
    })
    gsap.fromTo('.studio-art img',{scale:1.09},{scale:1,ease:'none',scrollTrigger:{trigger:'.studio-art',start:'top bottom',end:'bottom top',scrub:.5}})
    gsap.from('.preview .card-stage',{rotation:10,yPercent:6,scale:.9,ease:'none',scrollTrigger:{trigger:'#contact',start:'top bottom',end:'bottom 92%',scrub:.45}})
    const wave=by('.word path[stroke]')
    const shape={height:1},d=wave.getAttribute('d')
    gsap.to(shape,{height:0,ease:'none',scrollTrigger:{trigger:'#signature',start:'top bottom',end:'max',scrub:.46},onUpdate(){
      const n=shape.height
      wave.setAttribute('d','M813 198H851C1005 198 979 '+(43+86*n)+' 1107 '+(43+86*n)+'C1230 '+(43+86*n)+' 1221 '+(168-101*n)+' 1320 '+(168-101*n)+'C1420 '+(168-101*n)+' 1417 87 1525 87H1660')
    }})
    return ()=>{smooth?.dispose();edge.setAttribute('d',rest);wave.setAttribute('d',d)}
  })
})()
