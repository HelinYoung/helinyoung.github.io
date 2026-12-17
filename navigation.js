(()=>{
 function updateTenure(){
   const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Shanghai',year:'numeric',month:'numeric'}).formatToParts(new Date());
   const value=t=>Number(parts.find(p=>p.type===t).value);
   const now=value('year')*12+value('month');
   function months(s){const [y,m]=s.split('-').map(Number);return y*12+m}
   document.querySelectorAll('[data-since]').forEach(el=>{
     const total=Math.max(0,(el.dataset.until?months(el.dataset.until):now)-months(el.dataset.since));
     const years=Math.floor(total/12),rest=total%12;
     el.textContent=[years&&years+' 年',rest&&rest+' 个月'].filter(Boolean).join(' ')||'不足 1 个月';
   });
 }
 updateTenure();
 window.addEventListener('pageshow',updateTenure);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateTenure()});

 const bar=document.querySelector('.sitebar');
 const groups=[...bar.querySelectorAll('.navgroup')];
 const buttons=groups.map(group=>group.querySelector('button'));
 let active=-1, timer,hover=false;
 function open(i=-1,temporary=false){
   clearTimeout(timer);active=i;hover=temporary;
   groups.forEach((g,j)=>{
     buttons[j].setAttribute('aria-expanded',String(j===i));
     g.querySelector('.navitems').hidden=j!==i;
   });
 }
 groups.forEach((group,i)=>{
   buttons[i].onclick=()=>open(active===i&&!hover?-1:i);
   group.onpointerenter=e=>{
     clearTimeout(timer);
     if(e.pointerType==='mouse'&&active!==i&&matchMedia('(hover:hover)').matches)open(i,true)
   };
   group.onpointerleave=()=>{if(hover&&active===i&&!group.contains(document.activeElement))timer=setTimeout(()=>open(),160)};
   group.onkeydown=e=>{
     if(!['ArrowUp','ArrowDown'].includes(e.key))return;
     e.preventDefault();open(i);
     const links=[...group.querySelectorAll('.navitems a')],pos=links.indexOf(e.target),step=e.key==='ArrowDown'?1:-1;
     links[pos<0?(step>0?0:links.length-1):(pos+step+links.length)%links.length].focus()
   };
 });
 for(const ev of ['pointerdown','focusin'])document.addEventListener(ev,e=>{if(active>=0&&!groups[active].contains(e.target))open()});
 bar.addEventListener('click',e=>{if(e.target.closest('a'))open()});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&active>=0){const b=buttons[active];open();b.focus()}});
 const keys=[...bar.querySelectorAll('[data-nav]')];
 function mark(){
   const onHome=/\/(index\.html)?$/.test(location.pathname);
   let current='work';
   if(onHome){
     const reached=id=>document.getElementById(id).getBoundingClientRect().top<=145;
     current=reached('career')?'career':reached('work')?'work':reached('skills')?'skills':'home';
     if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)current='contact';
   }
   for(const a of keys){
     if(a.dataset.nav===current)a.setAttribute('aria-current','location');
     else a.removeAttribute('aria-current')
   }
 }
 window.addEventListener('pageshow',()=>{open();mark()});
 window.addEventListener('scroll',mark,{passive:true});mark()
})();
