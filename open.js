// The page itself is in scanner.bin, scrambled with AES-256. The key comes after the # of the link, which a browser never sends to a server.
(async()=>{
 const locked=t=>{document.getElementById('locked').textContent=t},kept='open',link=location.hash.slice(1)||sessionStorage.getItem(kept)||'',[,key,card]=/^([\w-]{43})\.(.*)$/.exec(link)||[];
 if(!key)return locked('This page is locked. It opens only from its owner\u2019s app.');
 sessionStorage.setItem(kept,link);history.replaceState(null,'',location.pathname); // so the key is not in the address bar or on a screenshot
 let page;
 try{
  const r=await fetch('scanner.bin',{cache:'no-cache'});if(!r.ok)throw 0;const d=await r.arrayBuffer(),raw=Uint8Array.from(atob(key.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
  try{const k=await crypto.subtle.importKey('raw',raw,'AES-CBC',false,['decrypt']);page=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-CBC',iv:d.slice(0,16)},k,d.slice(16))))}
  catch{sessionStorage.removeItem(kept);return locked('This page is locked. The key does not fit. Open it again from the app.')}
 }catch{return locked('The page did not load. Check the connection and open it again.')}
 window.CARD=card;window.FILES={};
 for(const [name,type,text] of page.files)FILES[name]=URL.createObjectURL(new Blob([type==='image/jpeg'?Uint8Array.from(atob(text),c=>c.charCodeAt(0)):text],{type}));
 document.title=page.title;document.head.insertAdjacentHTML('beforeend',page.head);document.body.innerHTML=page.body;
 for(const name of page.run)await new Promise((ok,bad)=>{const s=document.createElement('script');s.src=FILES[name];s.onload=ok;s.onerror=bad;document.body.append(s)});
})();
