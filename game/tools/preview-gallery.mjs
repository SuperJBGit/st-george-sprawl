import {writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');

export async function writePreview(folder, name, frames) {
  const cards = frames.map(frame => {
    const ref = frame.source ?? '';
    const local = ref && !/^https?:/i.test(ref) && /\.(?:jpe?g|png|webp)$/i.test(ref);
    return `<section><h2>${esc(frame.view.label)}</h2><div class="images"><img class="render" src="${esc(frame.file)}" alt="Game render"><img class="photo" ${local ? 'src="'+esc(ref)+'"' : ''} alt="Selected reference" hidden></div>
    <p><button type="button" ${local?'':'disabled'}>Show reference</button> <label>Choose reference photo <input type="file" accept="image/*"></label> ${ref?'<a href="'+esc(ref)+'">Open original source</a>':''}</p><small>${esc(frame.id)} · ${frame.size.join(' × ')}</small></section>`;
  });
  const html = `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(name)} preview</title>
  <style>body{background:#f1f2ed;color:#192724;font:16px/1.5 "Segoe UI",sans-serif;margin:auto;padding:1rem;max-width:1150px}section{margin:2rem 0}.images{background:#28332e;display:grid}.images img{grid-area:1/1;width:100%;max-height:68vh;object-fit:contain}.images img[hidden]{display:none}button{padding:.4rem .8rem}label,a{margin-left:.6rem}</style>
  <h1>${esc(name)}</h1>${cards.join('\n')}
  <script>for(const card of document.querySelectorAll('section')){
    const photo=card.querySelector('.photo'), render=card.querySelector('.render'), button=card.querySelector('button');
    function showPhoto(show){photo.hidden=!show;render.hidden=show;button.textContent=show?'Show render':'Show reference';}
    button.onclick=()=>showPhoto(photo.hidden);
    photo.onload=()=>{button.disabled=false;};
    photo.onerror=()=>{button.disabled=true;showPhoto(false);};
    card.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;if(photo.src.startsWith('blob:'))URL.revokeObjectURL(photo.src);photo.src=URL.createObjectURL(f);showPhoto(true);};
  }</script></html>`;
  await writeFile(join(folder,'index.html'),html);
}
