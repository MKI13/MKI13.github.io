(function(){
"use strict";
const images={
  "67": "assets/optimized/tisch-holz-631b9a52-1279.webp",
  "23": "assets/optimized/esstisch-02-16157492-1600.webp",
  "22": "assets/optimized/esstisch-01-2001cdb4-1600.webp",
  "29": "assets/optimized/garderobe-schrank-innen-01-f1592eec-576.webp",
  "25": "assets/optimized/garderobe-bank-01-e75e2945-549.webp",
  "53": "assets/optimized/innenausbau-garderobe-flur-010d9e7b-1600.webp",
  "19": "assets/optimized/20-kueche-farblos-lackiert-muenchen-card-1f083272-1200.webp",
  "69": "assets/optimized/treppe-02-eab620d2-720.webp"
};
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const icon=name=>'<svg class="fs-ic" aria-hidden="true"><use href="#'+name+'"></use></svg>';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const UI={
 de:['Sprache','Vorheriges Bild','Nächstes Bild','Außen','Innen','Sitzbank','Gesamtansicht','Detail','Tischkante','Fotos','Vergrößern','Verkleinern'],
 en:['Language','Previous photo','Next photo','Exterior','Interior','Bench','Full view','Detail','Table edge','Photos','Zoom in','Zoom out'],
 el:['Γλώσσα','Προηγούμενη φωτογραφία','Επόμενη φωτογραφία','Εξωτερικά','Εσωτερικά','Πάγκος','Γενική άποψη','Λεπτομέρεια','Ακμή τραπεζιού','Φωτογραφίες','Μεγέθυνση','Σμίκρυνση'],
 fr:['Langue','Photo précédente','Photo suivante','Extérieur','Intérieur','Banc','Vue d’ensemble','Détail','Chant de la table','Photos','Agrandir','Réduire'],
 es:['Idioma','Foto anterior','Foto siguiente','Exterior','Interior','Banco','Vista general','Detalle','Canto de la mesa','Fotos','Ampliar','Reducir'],
 it:['Lingua','Foto precedente','Foto successiva','Esterno','Interno','Panca','Vista completa','Dettaglio','Bordo del tavolo','Foto','Ingrandisci','Riduci']
};
const localeNames={de:'Deutsch',en:'English',fr:'Français',el:'Ελληνικά',it:'Italiano',es:'Español','de-AT':'Deutsch (AT)'};
let words=UI.de,dict={},hero=0,group=0,num=0;
const galleries=[[67,23,22],[53,29,25],[19],[69]];
const keyList=['home.case.3.title','home.portfolio.i7','home.redesign.projectKitchenTitle','home.redesign.projectStairsTitle'];
const label=(g,n)=>g===0?[words[8],words[6],words[7]][n]:g===1?words[3+n]:dict[keyList[g]];
const titleButton=(el,t)=>{el.title=t;el.setAttribute('aria-label',t)};
const make=(tag,cls,inner='')=>{const el=document.createElement(tag);el.className=cls;el.innerHTML=inner;return el};
const control=(name,svg)=>'<button type="button" class="'+name+'">'+icon(svg)+'</button>';
const loop=(n,count)=>((n%count)+count)%count;
const animate=(el,list,ms=525,delay=0)=>!motion.matches&&el.animate&&el.animate(list,{duration:ms,delay,easing:'cubic-bezier(.2,.7,.25,1)',fill:'backwards'});

function setup(){
 const sw=$('#lang-sw'),right=$('#nav-right');
 if(!sw||!right||!window.HTMLDialogElement||!HTMLDialogElement.prototype.showModal)return;
 document.body.classList.add('fs-active');
 document.body.insertAdjacentHTML('beforeend',"<svg aria-hidden=\"true\" class=\"icons\" xmlns=\"http://www.w3.org/2000/svg\"><defs>\n<symbol id=\"arr\" viewBox=\"0 0 24 24\"><path d=\"M3 12h17m-7-7 7 7-7 7\"/></symbol>\n<symbol id=\"prev\" viewBox=\"0 0 24 24\"><path d=\"M21 12H4m7-7-7 7 7 7\"/></symbol>\n<symbol id=\"diag\" viewBox=\"0 0 24 24\"><path d=\"M5 19 19 5M6 5h13v13\"/></symbol>\n<symbol id=\"down\" viewBox=\"0 0 24 24\"><path d=\"M5 9l7 7 7-7\"/></symbol>\n<symbol id=\"cross\" viewBox=\"0 0 24 24\"><path d=\"M5 19 19 5M5 5l14 14\"/></symbol>\n<symbol id=\"phone\" viewBox=\"0 0 24 24\"><path d=\"M7.1 3.2c-.3-.8-1-1.1-1.7-.9l-2 .6c-3.5 2 .3 9.4 4.3 13.4 4.8 4.8 11.6 7.3 13.3 4.5l.8-2.2a1.4 1.4 0 0 0-.8-1.8l-4.1-1.9a1.4 1.4 0 0 0-1.6.3l-1.5 1.5a17.2 17.2 0 0 1-6.5-6.5L9 8.6a1.5 1.5 0 0 0 .1-1.6Z\"/></symbol>\n<symbol id=\"lang\" viewBox=\"0 0 24 24\"><circle cx=\"12\" cy=\"12\" r=\"9.5\"/><path d=\"M2.5 12h19M12 2.5q-8 9.5 0 19 8-9.5 0-19Z\"/></symbol>\n<symbol id=\"zoom\" viewBox=\"0 0 24 24\"><path d=\"M9 4H4v5m11-5h5v5M9 20H4v-5m11 5h5v-5\"/></symbol>\n</defs></svg>");
 const chooser=make('div','fs-chooser','<button class="fs-locale" type="button" aria-controls="lang-sw" aria-expanded="false">'+icon('lang')+'<span>DE</span>'+icon('down')+'</button>');
 right.after(chooser);chooser.append(sw);
 all('#lang-sw .lang-btn').forEach(b=>{b.append(make('span','fs-language',localeNames[b.dataset.langCode]));});
 const language=$('.fs-locale');
 function menu(open){
   language.setAttribute('aria-expanded',String(open));sw.hidden=!open;
   if(open){
     animate(sw,[{opacity:.1,transform:'translateY(-5px)'},{opacity:1,transform:'none'}],230);
     sw.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
   }
 }
 menu(false);
 language.onclick=()=>menu(sw.hidden);
 sw.addEventListener('click',e=>{if(e.target.closest('button')){menu(false);language.focus({preventScroll:true});}});
 document.addEventListener('pointerdown',e=>{if(!sw.hidden&&!chooser.contains(e.target))menu(false)});
 document.addEventListener('focusin',e=>{if(!sw.hidden&&!chooser.contains(e.target))menu(false)});
 chooser.addEventListener('keydown',e=>{
   if(e.key==='Escape'){menu(false);language.focus();}
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){
     e.preventDefault();if(sw.hidden){menu(true);return;}
     const a=all('#lang-sw .lang-btn');a[loop(a.indexOf(document.activeElement)+(e.key==='ArrowDown'?1:-1),a.length)].focus();
   }
 });
 const figure=$('.home-hero-photo'),original=figure.querySelector('img'),caption=figure.querySelector('figcaption');
 const shot=make('button','fs-shot','<span class="fs-zoom">'+icon('zoom')+'</span>');
 shot.type='button';original.replaceWith(shot);shot.prepend(original);
 original.draggable=false;
 original.removeAttribute('data-i18n-alt');
 original.setAttribute('data-view','0');
 const nav=make('div','fs-nav',control('fs-back','prev')+'<div class="fs-step" aria-hidden="true"><i></i><i></i><i></i></div>'+control('fs-next','arr'));
 caption.removeAttribute('data-i18n');caption.innerHTML='<span class="fs-name"></span>';caption.append(nav);
 nav.querySelector('.fs-back').onclick=()=>turn(-1);
 nav.querySelector('.fs-next').onclick=()=>turn(1);
 const box=make('dialog','fs-box','<div class="fs-head"><strong id="fs-title"></strong>'+control('fs-close','cross')+'</div><div class="fs-stage"><button type="button" class="fs-big"><img alt="" draggable="false"></button></div><div class="fs-foot">'+control('fs-back','prev')+'<div class="fs-tabs"></div>'+control('fs-next','arr')+'</div>');
 box.setAttribute('aria-labelledby','fs-title');document.body.append(box);
 const photo=$('.fs-big img'),big=$('.fs-big'),stage=$('.fs-stage');
 let magnified=false;
 function zoom(state,e){
   magnified=state;big.classList.toggle('magnified',state);
   big.setAttribute('aria-pressed',String(state));
   titleButton(big,state?words[11]:words[10]);
   if(state){
     let x=.5,y=.5;
     if(e?.detail>0){
       const r=stage.getBoundingClientRect();x=(e.clientX-r.left)/r.width;y=(e.clientY-r.top)/r.height;
     }
     stage.scrollLeft=(stage.scrollWidth-stage.clientWidth)*x;stage.scrollTop=(stage.scrollHeight-stage.clientHeight)*y;
   }else{stage.scrollTo(0,0)}
 }
 big.onclick=e=>zoom(!magnified,e);
 function show(n){
   const list=galleries[group],prev=num;
   num=loop(n,list.length);zoom(false);
   photo.src=images[list[num]];
   big.classList.toggle('fs-wide-source',group===0&&num>0);
   photo.alt=dict[keyList[group]]+(list.length===1?'':' · '+label(group,num));
   if(box.open)animate(photo,[{opacity:.5,transform:'translateX('+(num>prev?11:-11)+'px)'},{opacity:1,transform:'none'}],380);
   all('.fs-tabs button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===num)));
 }
 function open(g,n=0){
   group=g;
   box.dataset.series=String(g);
   const list=galleries[g],tabs=$('.fs-tabs');
   $('#fs-title').textContent=dict[keyList[g]];
   $('.fs-foot').hidden=list.length===1;
   tabs.textContent='';
   list.forEach((id,i)=>{
     const b=make('button','fs-tab');b.type='button';b.textContent=label(g,i);b.onclick=()=>show(i);tabs.append(b);
   });
   show(n);box.showModal();
   document.documentElement.classList.add('fs-lock');
   animate(box,[{opacity:.15,transform:'scale(.965)'},{opacity:1,transform:'none'}],350);
 }
 box.querySelector('.fs-close').onclick=()=>box.close();
 box.querySelector('.fs-back').onclick=()=>show(num-1);
 box.querySelector('.fs-next').onclick=()=>show(num+1);
 box.addEventListener('close',()=>{document.documentElement.classList.remove('fs-lock');zoom(false)});
 box.addEventListener('click',e=>{
   if(e.target!==box)return;
   const r=box.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)box.close();
 });
 function drawHero(){
   const name=dict[keyList[0]];
   $('.fs-name').textContent=name;
   original.alt=hero===0?dict['home.redesign.heroAlt']:name+' · '+label(0,hero);
   titleButton(shot,dict['portfolio.lightbox.open']+' · '+original.alt);
   all('.fs-step i').forEach((e,i)=>e.classList.toggle('current',i===hero));
   figure.setAttribute('aria-label',name+' · '+label(0,hero)+' ('+(hero+1)+'/3)');
 }
 function turn(step){
   const last=original.cloneNode(false);
   original.removeAttribute('srcset');
   last.removeAttribute('id');last.removeAttribute('fetchpriority');last.setAttribute('aria-hidden','true');
   hero=loop(hero+step,3);original.dataset.view=hero;original.src=images[galleries[0][hero]];drawHero();
   original.getAnimations().forEach(x=>x.cancel());
   if(!motion.matches&&original.animate){
     shot.querySelectorAll('.fs-old').forEach(el=>el.remove());
     last.classList.add('fs-old');shot.prepend(last);
     const a=animate(original,[{opacity:0,transform:'translateX('+(step*3)+'%) scale(1.09)'},{opacity:1,transform:'scale(1)'}],740);
     animate(last,[{transform:'scale(1)'},{transform:'translateX('+(-step*3)+'%) scale(1.07)'}],740);
     a.onfinish=a.oncancel=()=>last.remove();
   }
 }
 shot.onclick=()=>open(0,hero);
 function arrows(container,fn){
   container.addEventListener('keydown',e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowRight','ArrowLeft'].includes(e.key))return;
     if(container===box&&magnified)return;
     e.preventDefault();fn(e.key==='ArrowLeft'?-1:1);
   });
 }
 function swipe(el,fn,blocked=()=>false){
   let start=null;
   el.addEventListener('touchstart',e=>{start=!blocked()&&e.touches.length===1?e.touches[0]:null},{passive:true});
   el.addEventListener('touchcancel',()=>start=null,{passive:true});
   el.addEventListener('touchend',e=>{
     if(!start||blocked())return;
     const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;start=null;
     if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.6){
       if(e.cancelable)e.preventDefault();fn(dx<0?1:-1);
     }
   },{passive:false});
 }
 swipe(shot,turn);swipe(stage,d=>show(num+d),()=>magnified||galleries[group].length<2);
 arrows(figure,turn);arrows(box,d=>{if(galleries[group].length>1)show(num+d)});
 all('.portfolio-case-study').forEach((article,i)=>{
   const img=article.querySelector('img'),trigger=make('button','fs-work','<span class="fs-zoom">'+icon('zoom')+'</span>');
   trigger.type='button';img.replaceWith(trigger);trigger.prepend(img);
   if(i===0)trigger.append(make('span','fs-count'));
   trigger.onclick=()=>open(i+1);
 });
 function translate(){
   const loc=window.EFSINN_I18N;dict=loc.dict;words=UI[loc.lang]||UI.de;
   language.querySelector('span').textContent=loc.lang==='de-AT'?'AT':loc.lang==='el'?'EL':loc.lang.toUpperCase();
   titleButton(language,words[0]+' · '+localeNames[loc.lang]);
   all('.fs-back').forEach(b=>titleButton(b,words[1]));
   all('.fs-next').forEach(b=>titleButton(b,words[2]));
   titleButton($('.fs-close'),dict['portfolio.lightbox.close']);
   all('.fs-work').forEach((b,i)=>titleButton(b,dict['portfolio.lightbox.open']+' · '+dict[keyList[i+1]]));
   $('.fs-count').textContent='3 '+words[9];drawHero();
 }
 translate();document.addEventListener('efSinn:i18nApplied',translate);
 function introduce(){
   ['.home-hero .home-eyebrow','.home-headline','.home-hero-lead','.home-actions','.home-hero-note'].forEach((s,i)=>{
     animate($(s),[{opacity:.22,transform:'translateY(12px)'},{opacity:1,transform:'none'}],600,55*i);
   });
   animate(shot,[{clipPath:'inset(0 11% 0 0 round 5px)',opacity:.45},{clipPath:'inset(0 0% 0 0 round 5px)',opacity:1}],850);
   animate(original,[{transform:'scale(1.065)'},{transform:'scale(1)'}],3200);
 }
 introduce();
 if('IntersectionObserver' in window){
   const appear=new IntersectionObserver(rows=>{
     rows.forEach(row=>{
       if(!row.isIntersecting)return;
       const item=row.target;
       const rank=Array.from(item.parentElement.children).indexOf(item);
       const delay=item.offsetWidth>item.parentElement.clientWidth*.55?0:Math.min(rank%3,2)*78;
       animate(item,[{opacity:.25,transform:'translateY(16px)'},{opacity:1,transform:'none'}],585,delay);
       appear.unobserve(item);
     });
   },{threshold:.04});
   all('.service-card-link,.portfolio-case-study,.small-jobs-card,.timeline-item,.home-workshop-grid,.location-panel').forEach(el=>appear.observe(el));
 }
 all('details.faq-item').forEach(el=>el.addEventListener('toggle',()=>{
   if(el.open)animate(el.querySelector('.faq-answer'),[{opacity:.1,transform:'translateY(-7px)'},{opacity:1,transform:'none'}],320);
 }));
 motion.addEventListener('change',()=>{if(motion.matches)document.getAnimations().forEach(a=>a.cancel())});
}
// The production site loads its language dictionary asynchronously.
if (window.EFSINN_I18N?.dict?.['home.case.3.title']) setup();
else document.addEventListener('efSinn:i18nApplied',setup,{once:true});

})();
