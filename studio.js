const one=q=>document.querySelector(q),dialog=one('dialog'),brief=one('#brief'),notice=one('#notice'),nav=one('nav'),toggle=one('#burger')
function menu(open){toggle.setAttribute('aria-expanded',open);nav.classList.toggle('open',open)}
toggle.onclick=()=>menu(!nav.classList.contains('open'))
document.addEventListener('click',e=>{if(!toggle.contains(e.target))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
one('.close').onclick=()=>dialog.close()
dialog.onclick=e=>{if(e.target===dialog){const b=dialog.getBoundingClientRect();if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close()}}
one('#privacy').onclick=()=>{notice.hidden=false;brief.hidden=true;dialog.showModal()}
document.querySelectorAll('[data-brief]').forEach(btn=>btn.onclick=()=>{
 notice.hidden=true;brief.hidden=false;one('#service').value=btn.dataset.brief||'Chcę darmowy projekt'
 one('#status').textContent='Wyślij wiadomość ze swojej poczty na kontakt@studioszyld.eu.'
 dialog.showModal()
})
const draft=()=>one('#service').value+' — '+one('#message').value.trim()
brief.onsubmit=e=>{
 e.preventDefault()
 one('#status').textContent='Jeśli poczta się nie otworzyła, skopiuj treść i wyślij na kontakt@studioszyld.eu.'
 location.href='mailto:kontakt@studioszyld.eu?subject='+encodeURIComponent(one('#service').value)+'&body='+encodeURIComponent(one('#message').value.trim())
}
one('.copy').onclick=async()=>{
 if(!brief.reportValidity())return
 try{await navigator.clipboard.writeText(draft());one('#status').textContent='Skopiowano. Adres do wysyłki: kontakt@studioszyld.eu'}
 catch{one('#message').select();one('#status').textContent='Zaznaczyłem wiadomość. Skopiuj ją i wyślij na kontakt@studioszyld.eu.'}
}
