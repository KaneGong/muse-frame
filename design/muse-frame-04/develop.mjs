// A local waiting surface. Only the returned image is ever brought into focus.
const escapeText = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
export function imageRatio(setting){
  const parts=String(setting?.size || setting?.ratio || '').match(/^(\d+)[:x×*](\d+)$/)
  const n=parts?Number(parts[1])/Number(parts[2]):0
  return n>=.25 && n<=4?n:0.75
}
export function waitingSurface({phase,label,ratio,source,frame='',last=''}){
  const origin=performance.now()
  const delay=ms=>'-'+Math.floor(origin%ms)+'ms'
  return `<div class="shot-progress" role="status" data-phase="${escapeText(phase)}" data-frame="${escapeText(frame)}" data-last="${escapeText(last)}"
     style="--develop-ratio:${ratio};--drift:${delay(7600)};--pulse:${delay(3800)};--glow:${delay(5600)}">
    <div class="develop-film">
      ${source?`<img alt="" aria-hidden="true" class="develop-source" src="${escapeText(source)}">`:''}
      <div class="develop-light"></div><div class="develop-grain"></div>
      <span class="develop-label">${escapeText(label)}</span>
    </div>
  </div>`
}

// Keep the waiting layer over the image until decoding finishes, including slow originals.
export async function revealPhoto(surface,image){
  surface.setAttribute('aria-hidden','true')
  surface.querySelector('.develop-label').textContent='正在载入成片'
  try{
    if(!image.complete||!image.naturalWidth)await image.decode()
    if(!image.isConnected||!surface.isConnected||!image.naturalWidth)return
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const film=surface.querySelector('.develop-film')
    film.style.setProperty('--develop-ratio',image.naturalWidth/image.naturalHeight)
    const ease='cubic-bezier(.24,.55,.22,1)'
    const fade=surface.animate([{opacity:1},{opacity:0}],{duration:720,easing:'ease-in-out',fill:'forwards'})
    const focus=image.animate([{filter:'blur(25px) brightness(1.08)'},{filter:'blur(0px) brightness(1)'}],{duration:1100,easing:ease})
    await Promise.allSettled([fade.finished,focus.finished])
  }catch{
    // An unavailable preview must never leave the loader running.
  }finally{surface.remove()}
}
