// Keep navigation native. Some embedded readers ignore requests for a new window.
function sourceLink(url,label){
 const dest=escapeHTML(url)
 return `<span class="sourcePair"><a href="${dest}" target="_blank" rel="noopener noreferrer">${label}</a><button type="button" class="copySource" aria-label="Copy link for ${label}" title="Copy link"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V4a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h1"/></svg></button></span>`
}
const sourceBox=document.createElement('dialog')
sourceBox.id='sourceBox'
sourceBox.innerHTML=`<form method="dialog"><button class="close" aria-label="Close source">✕</button></form><small>External reference</small><h2></h2><p>Open this address in your browser. You can also press and hold the address to copy it.</p><input readonly aria-label="Source URL"><div class="row"><button class="secondary" id="copyURL">Copy link</button><a target="_blank" rel="noopener noreferrer" class="secondary">Try new tab</a></div><button class="secondary" id="sendURL">Share link</button>`
document.body.append(sourceBox)
const sourceField=sourceBox.querySelector('input')
let pendingSource
function clearSource(){clearTimeout(pendingSource)}
window.addEventListener('pagehide',clearSource)
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearSource()})
document.addEventListener('pointerdown',clearSource,true)
function offerSource(a){
 if(!a.isConnected||document.hidden)return
 sourceField.value=a.href
 sourceBox.querySelector('h2').textContent=a.textContent
 sourceBox.querySelector('a').href=a.href
 document.getElementById('copyURL').textContent='Copy link'
 document.getElementById('sendURL').style.display=navigator.share?'flex':'none'
 if(!sourceBox.open)sourceBox.showModal()
}
async function copyAddress(url){
 try{await navigator.clipboard.writeText(url);return true}catch{return false}
}
document.getElementById('copyURL').onclick=async e=>{
 if(await copyAddress(sourceField.value))e.target.textContent='Copied'
 else{sourceField.focus();sourceField.select();sourceField.setSelectionRange(0,sourceField.value.length);e.target.textContent='Select & copy'}
}
document.getElementById('sendURL').onclick=async()=>{try{await navigator.share({url:sourceField.value})}catch{}}
document.addEventListener('click',async e=>{
 const copy=e.target.closest('.copySource')
 if(copy){
  const a=copy.previousElementSibling
  if(!await copyAddress(a.href)){offerSource(a);return}
  if(copy.dataset.copied)return
  const original=copy.innerHTML;copy.dataset.copied='1';copy.textContent='✓'
  setTimeout(()=>{copy.innerHTML=original;delete copy.dataset.copied},1600)
  return
 }
 const a=e.target.closest('a[href^="http"]')
 if(!a||sourceBox.contains(a)||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
 clearSource()
 if(a.target==="_blank")return
 pendingSource=setTimeout(()=>offerSource(a),1800)
},true)
