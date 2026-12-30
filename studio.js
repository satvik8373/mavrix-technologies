(() => {
 const $ = selector => document.querySelector(selector)
 const bar = $('#bar'), menu = $('#menu'), nav = $('#nav')
 const mobile=matchMedia("(max-width: 760px)")
 function setMenu(open){
   nav.hidden = mobile.matches && !open
   menu.setAttribute('aria-expanded',String(open))
   menu.querySelector('span').textContent = open ? 'Close' : 'Menu'
 }
 mobile.addEventListener("change",()=>setMenu(false))
 setMenu(false)
 menu.onclick=()=>setMenu(nav.hidden)
 document.addEventListener('click',e=>{if(!menu.contains(e.target))setMenu(false)})
 document.addEventListener('focusin',e=>{if(!e.target.closest('.bar-left'))setMenu(false)})
 document.addEventListener('keydown',e=>{
   if(e.key==='Escape'&&mobile.matches&&!nav.hidden){setMenu(false);menu.focus()}
 })
 const scroll=()=>bar.classList.toggle('scrolled',window.scrollY>60)
 window.addEventListener('scroll',scroll,{passive:true})
 scroll()
 const formatter=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',hour12:true})
 function clock(){
   const time=formatter.format(new Date())
   $('#time').textContent=time
   const [hours,minutes]=time.match(/\d+/g).map(Number)
   $('.clock').style.setProperty('--hr',(hours*30+minutes*.5)+'deg')
   $('.clock').style.setProperty('--min',minutes*6+'deg')
 }
 clock()
 setInterval(clock,15000)

 for(const icon of document.querySelectorAll('.service-symbol')){
   const shape=icon.querySelector('g')
   for(let i=1;i<=6;i++){
     const echo=shape.cloneNode(true)
     echo.setAttribute('class','echo')
     echo.setAttribute('transform','translate('+(-3*i)+' '+(i*1.25)+')')
     icon.prepend(echo)
   }
 }

 const film=$('#brand-film'),movie=film.querySelector('video')
 $('.watch').onclick=()=>{
   film.showModal()
   movie.currentTime=0
   movie.play().catch(()=>{ /* Native controls are available if autoplay is restricted. */ })
 }
 film.querySelector('.dismiss').onclick=()=>film.close()
 film.addEventListener('click',e=>{if(e.target===film)film.close()})
 film.addEventListener('close',()=>{
   movie.pause()
   $('.watch').focus({preventScroll:true})
 })
 const lite=matchMedia('(max-width: 760px), (hover: none) and (pointer: coarse)').matches || /iP(hone|od|ad)|Instagram|FBAN|FBAV/i.test(navigator.userAgent)
 const dialog=$('#card-viewer')
 const viewer = document.createElement('iframe')
 viewer.title='Satvik Patel’s interactive Mavrix card'
 let opener
 function openCard(link){
   opener=link
   viewer.src=link.href
   dialog.append(viewer)
   dialog.showModal()
   viewer.focus()
 }
 for(const a of document.querySelectorAll('[data-card]')){
   a.addEventListener('click', e=>{
     if(lite || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !dialog.showModal)return
     e.preventDefault()
     openCard(a)
   })
 }
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin && !(location.protocol==='file:'&&e.origin==='null'))return
   if(e.source===viewer.contentWindow && e.data==='mavrix:close')dialog.close()
 })
 dialog.addEventListener('close',()=>{
   viewer.remove()
   const focus=opener.closest('nav')?menu:opener
   focus.focus({preventScroll:true})
 })
})()
