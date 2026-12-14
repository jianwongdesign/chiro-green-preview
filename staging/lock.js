(async()=>{
 const name='chiro-review-20261214', form=document.querySelector('form'),field=document.querySelector('#code');
 const bytes=str=>Uint8Array.from(atob(str),x=>x.charCodeAt(0));
 const data=bytes(document.querySelector('#sealed').content.textContent.trim());
 async function unlock(encoded){
   let plain;
   try{
     const key=await crypto.subtle.importKey('raw',bytes(encoded),'AES-GCM',false,['decrypt']);
     plain=await crypto.subtle.decrypt({name:'AES-GCM',iv:data.slice(0,12)},key,data.slice(12));
   }catch{
     sessionStorage.removeItem(name);document.documentElement.hidden=false;
     form.querySelector('small').textContent='Check your review code and try again.';field.select();return;
   }
   sessionStorage.setItem(name,encoded);
   document.open();document.write(new TextDecoder().decode(plain));document.close();
 }
 form.addEventListener('submit',async e=>{
   e.preventDefault();
   const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(field.value.trim()));
   await unlock(btoa(String.fromCharCode(...new Uint8Array(hash))));
 });
 const cached=sessionStorage.getItem(name);
 if(cached){document.documentElement.hidden=true;await unlock(cached)}
})();
