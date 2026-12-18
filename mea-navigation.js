/* MEA shared adaptive floating navigation */
(()=>{
 const header=document.querySelector('.site-header.mea-header'); if(!header)return;
 const nav=header.querySelector('.desktop-nav'); const actions=header.querySelector('.header-actions');
 if(nav&&actions){
  const about=actions.querySelector('a[href="about.html"]');
  if(about){about.classList.add('header-text-link');nav.insertBefore(about,nav.firstChild)}
  const shop=nav.querySelector('.nav-dropdown'); const world=[...nav.querySelectorAll('a')].find(a=>a.getAttribute('href')==='index.html#our-world');
  if(shop&&world)nav.appendChild(shop);
 }
 const menu=header.querySelector('.menu-toggle');
 if(menu&&nav&&!menu.dataset.meaBound){menu.dataset.meaBound='1';menu.addEventListener('click',()=>{const open=nav.getAttribute('data-open')==='yes';nav.setAttribute('data-open',open?'no':'yes');menu.setAttribute('aria-expanded',String(!open));menu.setAttribute('aria-label',open?'Open menu':'Close menu')})}
 const setTone=()=>{
  const y=window.scrollY||0;header.classList.toggle('is-floating',y>55);header.classList.toggle('is-scrolled',y>55);
  let tone='dark';
  if(y<80){tone='dark'}else{
   const x=Math.min(window.innerWidth-2,Math.max(2,Math.round(window.innerWidth*.5)));
   const sample=document.elementFromPoint(x,Math.min(window.innerHeight-2,header.getBoundingClientRect().bottom+12));
   const section=sample&&sample.closest('section,main,footer,body');
   if(section){const cls=section.classList||{contains:()=>false};
    if(cls.contains('story-dark')||cls.contains('new-wave-section')||cls.contains('mea-hero')||cls.contains('category-showcase'))tone='dark';
    else if(cls.contains('editorial-white')||cls.contains('collectibles-section')||cls.contains('mea-intro')||cls.contains('product-detail-page')||cls.contains('mea-footer'))tone='light';
    else {const c=getComputedStyle(section).backgroundColor;const m=c.match(/[\\d.]+/g);if(m&&m.length>=3){const lum=(.2126*+m[0]+.7152*+m[1]+.0722*+m[2]);tone=lum>155?'light':lum<75?'dark':'mid'}}
   }
  }
  header.classList.remove('nav-tone-dark','nav-tone-light','nav-tone-mid');header.classList.add('nav-tone-'+tone);
 };
 let ticking=false;const onScroll=()=>{if(!ticking){requestAnimationFrame(()=>{setTone();ticking=false});ticking=true}};
 window.addEventListener('scroll',onScroll,{passive:true});window.addEventListener('resize',setTone);setTone();
})();
