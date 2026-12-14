(()=>{
 const name='chiro-review-20261214',note=document.querySelector('.review-notice');
 let timer;
 document.addEventListener('click',e=>{
   const a=e.target.closest('a[href="#review-only"]');
   if(!a)return;
   e.preventDefault();clearTimeout(timer);
   note.textContent='Design preview only. No message, call or order was placed.';
   note.hidden=false;timer=setTimeout(()=>note.hidden=true,3500);
 },true);
 document.querySelector('.review-lock').onclick=()=>{sessionStorage.removeItem(name);location.reload()};
 addEventListener('pageshow',()=>{if(!sessionStorage.getItem(name))location.reload()});
 if(location.hash)requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
