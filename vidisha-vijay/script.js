'use strict';
const config=window.INVITATION_CONFIG;
const $=id=>document.getElementById(id);
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const opening=$('opening'),site=$('site');let opened=false,transitioning=false,openingTimer;
const entranceBackground=$('entranceBackground');
entranceBackground.muted=true;entranceBackground.autoplay=!reduced;if(reduced)entranceBackground.pause();else entranceBackground.play().catch(()=>{});
function finishOpening(){if(opened)return;opened=true;clearTimeout(openingTimer);$('transitionVideo').pause();$('entranceBackground').pause();opening.classList.add('open');opening.inert=true;site.inert=false;syncFormalVideo();document.body.classList.remove('locked');$('home').setAttribute('tabindex','-1');$('home').focus({preventScroll:true});setTimeout(()=>opening.remove(),850)}
const transitionVideo=$('transitionVideo');
if(config.transitionVideo){transitionVideo.src=config.transitionVideo;transitionVideo.load()}
function transitionMessage(message,retry=false){
  if(opened)return;
  $('transitionStatus').textContent=message;
  $('transitionRecovery').hidden=!message;
  $('retryTransition').hidden=!retry;
}
function waitingForTransition(){
  clearTimeout(openingTimer);
  transitionMessage('Opening your invitation…');
  openingTimer=setTimeout(()=>transitionMessage('The video is taking a little longer to load.',true),12000);
}
function playTransition(retry=false){
  const v=transitionVideo;
  v.hidden=false;v.loop=false;v.muted=true;v.defaultMuted=true;v.playsInline=true;
  v.onended=finishOpening;
  v.onerror=()=>{clearTimeout(openingTimer);transitionMessage('The video could not load. Tap to retry or skip.',true)};
  v.onwaiting=waitingForTransition;
  v.onstalled=waitingForTransition;
  v.onplaying=()=>{clearTimeout(openingTimer);transitionMessage('')};
  if(retry&&v.error){v.load()}
  waitingForTransition();
  try{const playback=v.play();if(playback)playback.catch(()=>{clearTimeout(openingTimer);transitionMessage('Tap to play the invitation video.',true)})}
  catch{clearTimeout(openingTimer);transitionMessage('Tap to play the invitation video.',true)}
}
function openInvitation(){
  if(opened||transitioning)return;
  transitioning=true;startMusic();burstConfetti(innerWidth/2,innerHeight*.48);
  entranceBackground.pause();
  opening.classList.add('transitioning');$('openInvite').disabled=true;
  $('skipTransition').hidden=false;$('skipTransition').focus();
  if(config.transitionVideo)playTransition();
  else finishOpening();
}
$('retryTransition').addEventListener('click',()=>playTransition(true));
$('openInvite').addEventListener('click',openInvitation);$('skipTransition').addEventListener('click',finishOpening);document.querySelector('.skip-link').addEventListener('click',finishOpening);

const target=new Date((window.WL?WL.d:String)('2027-01-31T18:30:00+05:30')).getTime();function tick(){const d=Math.max(0,target-Date.now());[Math.floor(d/864e5),Math.floor(d%864e5/36e5),Math.floor(d%36e5/6e4),Math.floor(d%6e4/1e3)].forEach((v,i)=>$(['days','hours','minutes','seconds'][i]).textContent=String(v).padStart(2,'0'))}tick();setInterval(tick,1000);
const canvas=$('scratchCanvas'),card=$('scratchCard'),ctx=canvas.getContext('2d');let scratching=false,dateRevealed=false,lastPoint=null,distance=0;
function cover(){if(dateRevealed)return;const r=card.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,2);canvas.width=r.width*d;canvas.height=r.height*d;ctx.setTransform(d,0,0,d,0,0);const g=ctx.createLinearGradient(0,0,r.width,r.height);g.addColorStop(0,'#aa7340');g.addColorStop(.45,'#eed2a0');g.addColorStop(1,'#bb884d');ctx.fillStyle=g;ctx.fillRect(0,0,r.width,r.height);ctx.fillStyle='#612033';ctx.textAlign='center';ctx.font='italic 29px Georgia';ctx.fillText('Scratch here',r.width/2,r.height*.46);ctx.font='13px Arial';ctx.fillText('to reveal our wedding date',r.width/2,r.height*.56);ctx.globalCompositeOperation='destination-out';ctx.lineCap='round';ctx.lineJoin='round';ctx.lineWidth=42}
function revealDate(){if(dateRevealed)return;dateRevealed=true;card.classList.add('done');canvas.tabIndex=-1;canvas.setAttribute('aria-hidden','true');$('revealButton').textContent='Our special day, revealed';$('revealButton').disabled=true;$('revealStatus').textContent='Wedding day: Sunday, 31st January 2027, Hotel de Paris, Varanasi.';$('countdownWrap').hidden=false;$('countdownWrap').classList.add('pop-in');setTimeout(()=>{$('calendarPrompt').hidden=false;$('calendarPrompt').classList.add('pop-in')},650);const r=card.getBoundingClientRect();burstConfetti(r.left+r.width/2,r.top+r.height/2)}
function scratch(e){if(!scratching||dateRevealed)return;const r=canvas.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top};ctx.beginPath();if(lastPoint){ctx.moveTo(lastPoint.x,lastPoint.y);ctx.lineTo(p.x,p.y);ctx.stroke();distance+=Math.hypot(p.x-lastPoint.x,p.y-lastPoint.y)}else{ctx.arc(p.x,p.y,21,0,Math.PI*2);ctx.fill()}lastPoint=p;if(distance>r.width*2.7)revealDate()}
canvas.addEventListener('pointerdown',e=>{scratching=true;lastPoint=null;canvas.setPointerCapture(e.pointerId);scratch(e)});canvas.addEventListener('pointermove',scratch);for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,()=>{scratching=false;lastPoint=null});canvas.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();revealDate()}});$('revealButton').addEventListener('click',revealDate);cover();addEventListener('resize',cover);
const venueMap=["https://www.google.com/maps/search/?api=1&query=Home%20%2857/58%2C%20Buddha%20Vihar%20Colony%29", "https://www.google.com/maps/search/?api=1&query=Hotel%20de%20Paris%2C%20Varanasi", "https://www.google.com/maps/search/?api=1&query=The%20Clarks%2C%20Varanasi", "https://www.google.com/maps/search/?api=1&query=Om%20Resorts%20and%20Marriage%20Lawn%2C%20Khalilabad"];
const venues=["Home (57/58, Buddha Vihar Colony)", "Hotel de Paris, Varanasi", "The Clarks, Varanasi", "Om Resorts and Marriage Lawn, Khalilabad"];
const events=[{"id": "tilak", "title": "Tilak", "hindi": "", "date": "Wednesday, 27 January 2027", "short": "27 JANUARY 2027", "time": "11 am (Departure for Khalilabad)", "color": "#8a633b", "venue": 3, "wardrobe": "", "image": "tilak-ghibli.webp", "meal": ""}, {"id": "haldi", "title": "Golden Glow Gala", "date": "Friday, 29 January 2027", "short": "29 JANUARY 2027", "time": "5 pm onwards", "color": "#a94173", "venue": 0, "wardrobe": "Hues of Pink", "hindi": "हल्दी", "image": "haldi-ghibli.webp", "meal": "(Dinner - 7 pm to 11 pm)"}, {"id": "mehendi", "title": "Henna hues", "date": "Saturday, 30 January 2027", "short": "30 JANUARY 2027", "time": "9 am onwards", "color": "#285345", "venue": 1, "wardrobe": "Shades of green", "hindi": "मेहंदी", "image": "mehendi-ghibli.webp", "meal": "(Lunch - 11 am to 1 pm)"}, {"id": "sangeet", "title": "Nach Baliye", "date": "Saturday, 30 January 2027", "short": "30 JANUARY 2027", "time": "6:30 pm onwards", "color": "#3b3b76", "venue": 2, "wardrobe": "whatever makes you groove", "hindi": "संगीत", "image": "sangeet-ghibli-v2.webp", "meal": "(Dinner - 7 pm to 11 pm)"}, {"id": "wedding", "title": "Eternal vows", "date": "Sunday, 31 January 2027", "short": "31 JANUARY 2027", "time": "6:30 pm onwards", "color": "#741e2c", "venue": 1, "wardrobe": "", "hindi": "शुभ विवाह", "image": "wedding-ghibli-v2.webp", "meal": "(Dinner - 7 pm to 12 am)"}];
for(const e of events){const article=document.createElement('article');article.className='event-card';article.style.setProperty('--event-color',e.color);article.innerHTML=`<div class="event-art"><img src="assets/${e.image}" alt="Hand-painted Ghibli-style illustration of ${e.title}" loading="lazy" width="1024" height="1280"></div><div class="event-details"><p class="eyebrow">${e.short}</p><h3>${e.title}</h3>${e.hindi?`<p class="event-hindi" lang="hi">${e.hindi}</p>`:''}${e.time?`<time>${e.time}</time>`:''}${e.meal?`<p class="event-meal">${e.meal}</p>`:''}<p class="event-venue">${venues[e.venue]}</p>${e.wardrobe?`<p class="wardrobe">Wardrobe: ${e.wardrobe}</p>`:''}<button class="text-link" type="button" aria-label="View ${e.title} details">View celebration details <span class="details-arrow" aria-hidden="true">→</span></button></div>`;article.querySelector('button').addEventListener('click',()=>{$('modalImage').src=`assets/${e.image}`;$('modalImage').alt=`Hand-painted Ghibli-style illustration of ${e.title}`;$('modalDate').textContent=e.date;$('modalTitle').textContent=e.title;$('modalHindi').hidden=!e.hindi;$('modalHindi').textContent=e.hindi||'';$('modalTime').hidden=!e.time;$('modalTime').textContent=e.time;$('modalMeal').hidden=!e.meal;$('modalMeal').textContent=e.meal||'';$('modalText').hidden=!e.wardrobe;$('modalText').textContent=e.wardrobe?'Wardrobe: '+e.wardrobe:'';$('modalVenue').textContent=venues[e.venue];$('modalMap').href=venueMap[e.venue];$('eventModal').showModal()});$('eventGrid').append(article)}
$('addCalendar').addEventListener('click',()=>$('calendarModal').showModal());
for(const dialog of document.querySelectorAll('dialog')){dialog.querySelector('[data-close]').addEventListener('click',()=>dialog.close());dialog.addEventListener('click',e=>{const r=dialog.getBoundingClientRect();if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()})}
$('menuButton').addEventListener('click',()=>{$('mobileMenu').showModal();$('menuButton').setAttribute('aria-expanded','true')});$('mobileMenu').addEventListener('close',()=>$('menuButton').setAttribute('aria-expanded','false'));$('mobileMenu').querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>$('mobileMenu').close()));
const music=$('weddingMusic'),musicButton=$('music');let musicWanted=true;
function syncMusic(){musicButton.dataset.playing=String(!music.paused);musicButton.setAttribute('aria-pressed',String(!music.paused));musicButton.setAttribute('aria-label',music.paused?'Turn music on':'Turn music off')}
async function startMusic(){if(!config.music||!musicWanted||!music.paused)return;music.volume=.35;try{await music.play()}catch{}syncMusic()}
if(config.music){music.src=config.music;musicButton.removeAttribute('aria-disabled');syncMusic();musicButton.addEventListener('click',()=>{musicWanted=music.paused;if(musicWanted)startMusic();else music.pause();syncMusic()});music.addEventListener('play',syncMusic);music.addEventListener('pause',syncMusic);document.addEventListener('pointerdown',e=>{if(!e.target.closest('#music'))startMusic()},{passive:true});document.addEventListener('keydown',e=>{if(e.target!==musicButton)startMusic()});startMusic()}else musicButton.title='Music will be available soon';
function burstConfetti(x,y){if(reduced)return;const burst=document.createElement('div');burst.className='confetti-burst';burst.style.left=x+'px';burst.style.top=y+'px';for(let i=0;i<36;i++){const bit=document.createElement('i'),angle=Math.random()*Math.PI*2,distance=70+Math.random()*180;bit.style.setProperty('--x',Math.cos(angle)*distance+'px');bit.style.setProperty('--y',Math.sin(angle)*distance+100+'px');bit.style.setProperty('--r',(-360+Math.random()*720)+'deg');bit.style.background=['#741e2c','#c59346','#f0c87b','#e6c0a2'][i%4];burst.appendChild(bit)}document.body.append(burst);setTimeout(()=>burst.remove(),1700)}

const formalVideo=$('formalBackground');
let formalVisible=true,formalWanted=!reduced;
function syncFormalVideo(){
  if(opened&&formalVisible&&!document.hidden&&formalWanted)formalVideo.play().catch(()=>{});
  else formalVideo.pause();
}
formalVideo.muted=true;
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{formalVisible=entries[0].isIntersecting;syncFormalVideo()},{threshold:0}).observe($('home'));
document.addEventListener('visibilitychange',syncFormalVideo);

const petalLayer=$('petalLayer');
if(!reduced){
  for(let i=0;i<22;i++){
    const fall=document.createElement('span'),petal=document.createElement('i');
    fall.className='petal-fall';petal.className='floating-petal';
    const size=7+Math.random()*8;
    fall.style.left=(Math.random()*100)+'%';
    fall.style.setProperty('--fall-time',(13+Math.random()*13)+'s');
    fall.style.setProperty('--fall-delay',(-Math.random()*26)+'s');
    fall.style.setProperty('--drift',(-65+Math.random()*130)+'px');
    petal.style.setProperty('--petal-size',size+'px');
    petal.style.setProperty('--petal-opacity',(.28+Math.random()*.26).toFixed(2));
    petal.style.setProperty('--sway-time',(3+Math.random()*4)+'s');
    petal.style.setProperty('--petal-turn',(Math.random()*240)+'deg');
    petal.dataset.tone=String(i%3);
    fall.append(petal);petalLayer.append(fall);
  }
  document.addEventListener('visibilitychange',()=>petalLayer.classList.toggle('page-hidden',document.hidden));
}else{petalLayer.hidden=true}
