const reel=document.querySelector('#showreel');
const play=document.querySelector('#play');
document.querySelectorAll('[data-film]').forEach(button=>button.addEventListener('click',()=>{
  document.querySelectorAll('[data-film]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
  reel.poster='media/showcase/'+button.dataset.film+'.jpg';
  reel.src='media/showcase/'+button.dataset.film+'.mp4';
  reel.nextElementSibling.textContent=button.dataset.caption+', rendered in Blender with One Click FireScatter.';
  reel.play().catch(()=>{});
}));
play.addEventListener('click',()=>{if(reel.paused)reel.play().catch(()=>{});else reel.pause()});
reel.addEventListener('play',()=>play.textContent='Pause film');
reel.addEventListener('pause',()=>play.textContent='Play film');
const scrub=document.querySelector('#scrub');
const clip=document.querySelector('#scrub-video');
const position=document.querySelector('#position');
const lastFrameTime=()=>Math.max(0,clip.duration-.04);
clip.addEventListener('timeupdate',()=>{
  const end=lastFrameTime();
  if(!Number.isFinite(end)||end===0)return;
  scrub.value=Math.min(100,Math.round(100*clip.currentTime/end));
  position.value=scrub.value+'%';
});
scrub.addEventListener('input',()=>{
  clip.pause();
  position.value=scrub.value+'%';
  if(Number.isFinite(clip.duration))clip.currentTime=Number(scrub.value)/100*lastFrameTime();
});
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('seen');observer.unobserve(entry.target)}
  }),{threshold:.1});
  document.querySelectorAll('h1,h2,.intro p,.intro .button,.film-gallery article,.burn-stills figure,.workflow li,.faq details').forEach(el=>observer.observe(el));
}
