// One invocation uses one shared render browser for the entire batch.
import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { writePreview } from './preview-gallery.mjs';
import { parseArgs } from 'node:util';
import { localUrl, withCapturePage } from './capture-page.mjs';

const usage = [
  'node game/tools/capture-building-views.mjs [--port PORT] [--prefix SLUG] [--whole-building] "Registered building name" [INDEX ...]',
  'Example: node game/tools/capture-building-views.mjs --port 5173 "Thomas Fisher Rare Book Library" 0 1',
  'Use --preview with explicit view indices to create a switchable comparison gallery under .renders/previews.',
  'Use --review SLUG for a checkpoint-ready photo comparison gallery and all four corners. With no indices, capture every calibrated reference.',
  'With no indices, or with --whole-building, include four full-building corner views and their camera JSON.',
  'Indices are zero-based and may also be comma-separated. All selected views must have a registered imageSize.',
  'Saves game/.renders/<slug>-v<index>.png at original dimensions. Each invocation uses one browser and switches views serially.',
].join('\n');
const game = fileURLToPath(new URL('../', import.meta.url));
const seconds = start => ((performance.now() - start) / 1000).toFixed(2) + ' s';

function readOptions() {
  const { values, positionals: [name, ...items] } = parseArgs({
    options: { preview: {type:'boolean'}, 'photo-folder': {type:'string'}, port: { type: 'string', default: '5173' }, prefix: { type: 'string' }, review: {type:'string'}, 'whole-building': { type: 'boolean' }, help: { type: 'boolean', short: 'h' } },
    allowPositionals: true,
  });
  if (values.help) return null;
  if (!name?.trim()) throw Error(usage);
  const indices = items.flatMap(item => item.split(',')).map(item => {
    if (!/^\d+$/.test(item) || !Number.isSafeInteger(Number(item))) throw Error('Invalid view index: ' + JSON.stringify(item));
    return Number(item);
  });
  if (new Set(indices).size !== indices.length) throw Error('Each chosen view index must be unique.');
  const slug = name.normalize('NFKD').toLowerCase().replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const prefix = values.prefix ?? (slug.slice(0, 80) || 'building');
  if (!/^[a-z0-9][a-z0-9_-]{0,79}$/i.test(prefix)) throw Error('Use a --prefix of 1–80 letters, digits, hyphens or underscores, beginning with a letter or digit.');
  const url = localUrl(values.port, '/model.html');
  url.searchParams.set('b', name);
  url.searchParams.set('v', String(indices[0] ?? 0));
  if(values.review!==undefined && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(values.review)) throw Error('Use the research packet folder slug for --review.');
  if(values.preview && (!indices.length || values.review || values['whole-building'])) throw Error('Preview requires explicit view indices and a separate run from full review.');
  const photoFolder=values['photo-folder'] ?? prefix;
  if(!/^[a-z0-9][a-z0-9_-]*$/.test(photoFolder)) throw Error('Invalid photo folder slug');
  return { name, indices, prefix, url, photoFolder, preview:values.preview, review:values.review, wholeBuilding: !!values.review || !items.length || values['whole-building'] };
}

// These two functions execute in the harness page. Pass arguments as JSON data.
function selectViews(name, indices, wholeBuilding, review) {
  const harness = window.__harness;
  const model = harness.models.find(item => item.name === name);
  if (!model) throw Error('Unknown registered building: ' + name);
  const views = model.views ?? [];
  if(review && !indices.length) indices=views.flatMap((v,i)=>v.ref && v.imageSize?[i]:[]);
  if(review && !indices.length) throw Error('Register a source and camera dimensions for each authored side first.');
  const selected = indices.map(index => {
    const view = views[index];
    if (!view) throw Error(name + ' has ' + views.length + ' registered views. Invalid index: ' + index);
    const id = name + ' view ' + index;
    if(review && !view.ref) throw Error(id+' needs its photographic reference.');
    if (!view.imageSize) throw Error(id + ' is a legacy view without imageSize. Register its reference [width, height] before capturing it.');
    if (!Array.isArray(view.imageSize) || view.imageSize.length !== 2 ||
        !view.imageSize.every(n => Number.isSafeInteger(n) && n > 0)) throw Error(id + ' has an invalid imageSize.');
    if (!(view.cam && view.look || view.earth || view.lat != null && view.lon != null)) throw Error(id + ' has no registered camera.');
    return { suffix:'v'+index, view, size: view.imageSize };
  });
  if (!harness.scene.getObjectByName(name)) throw Error('The registered model failed to build in the ordinary scene: ' + name);
  const overview = wholeBuilding ? harness.overviewViews(name) : [];
  for (const view of overview) selected.push({suffix:view.label.toLowerCase().replace(' ','-'),view,size:view.imageSize});
  return { selected, overview, facadeLabels: model.facadeLabels, origin: performance.timeOrigin };
}

function captureView(view, size, origin) {
  if (performance.timeOrigin !== origin) throw Error('The harness reloaded during capture.');
  const harness = window.__harness;
  const [width, height] = size;
  harness.view(view, width, height);
  const canvas = document.querySelector('canvas');
  const gl = canvas?.getContext('webgl2');
  if (!gl || gl.isContextLost() || gl.drawingBufferWidth !== width || gl.drawingBufferHeight !== height ||
      canvas.width !== width || canvas.height !== height) throw Error('WebGL could not render the registered ' + width + ' × ' + height + ' frame.');
  return canvas.toDataURL('image/png');
}

function callInPage(fn, ...args) {
  return '(' + fn.toString() + ')(...' + JSON.stringify(args) + ')';
}

async function saveFrame(output, file, image, [width, height]) {
  const prefix = 'data:image/png;base64,';
  if (!image?.startsWith(prefix)) throw Error('The canvas did not return PNG data for ' + file);
  const png = Buffer.from(image.slice(prefix.length), 'base64');
  if (png.length < 33 || png.toString('ascii', 12, 16) !== 'IHDR' || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
    throw Error('PNG dimensions do not match the registered view: ' + file);
  }
  // Replace the directory entry atomically, including an existing output symlink.
  const temp = join(output, '.capture-' + randomUUID() + '.tmp');
  try {
    await writeFile(temp, png, { flag: 'wx' });
    await rename(temp, join(output, file));
  } finally {
    await rm(temp, { force: true });
  }
  return createHash('sha256').update(png).digest('hex');
}

const escapeHtml=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
async function sourceLink(ref, output, photoFolder) {
  if(!ref || /^https?:\/\//i.test(ref)) return ref;
  for(const base of [join(game,"../map-pipeline/reference/photos",photoFolder),dirname(output),game,dirname(game)]){
    const path=resolve(base,ref);
    if(!(await lstat(path).catch(()=>null))?.isFile()) continue;
    return relative(output,path).replaceAll('\\','/').split('/').map(encodeURIComponent).join('/');
  }
  throw Error('Cannot find local reference '+ref+'. Register its evidence file or original URL.');
}

async function writeReview(output, review) {
  const cards=review.frames.map(f=>{
    const ref=escapeHtml(f.source??''), src=escapeHtml(f.file);
    const reference=!ref?'':/^https?:\/\//i.test(ref)||!/\.(?:jpe?g|png|webp)$/i.test(ref)
      ? '<a href="'+ref+'">Open original reference</a>'
      : '<a href="'+ref+'"><img src="'+ref+'" alt="Reference photo"></a>';
    return '<h2>'+escapeHtml(f.view.label)+'</h2><section>'+reference+'<a href="'+src+'"><img src="'+src+'" alt="Final City render"></a></section>';
  });
  await writeFile(join(output,'index.html'),'<!doctype html><meta charset="utf-8"><title>'+escapeHtml(review.name)+'</title><style>body{font:16px system-ui;margin:2rem}section{display:flex;gap:1rem;align-items:center}section a{flex:1}img{width:100%;max-height:65vh;object-fit:contain}</style><h1>'+escapeHtml(review.name)+'</h1>'+cards.join('\n'));
  const temp=join(output,'.review-'+randomUUID()+'.tmp');
  try {await writeFile(temp,JSON.stringify(review,null,2)+'\n');await rename(temp,join(output,'frames.json'));} finally {await rm(temp,{force:true});}
}

async function main() {
  const options = readOptions();
  if (!options) { console.log(usage); return; }
  const { name, indices, prefix, url, wholeBuilding, review, preview } = options;
  const output=review?resolve(game,'../map-pipeline/reference/photos',review,'builder-review'):preview?join(game,'.renders','previews',prefix):join(game,'.renders');
  const modelFile=join(game,'src/fp/buildings',review+'.model.ts');
  const modelHash=async()=>createHash('sha256').update(await readFile(modelFile)).digest('hex');
  const hash=review?await modelHash():undefined, frames=[];
  await withCapturePage(async ({ navigate, evaluate, waitFor }) => {
    const start = performance.now();
    await navigate(url);
    await waitFor('Boolean(window.__harness)', 'The ordinary model harness did not load at ' + url, 180000);
    if (review) {
      const module='/src/fp/buildings/'+review+'.model.ts?raw';
      const served=await evaluate('import('+JSON.stringify(module)+').then(m=>m.default)');
      if(createHash('sha256').update(served).digest('hex')!==hash) throw Error('The renderer is serving a different model revision. Use the staging server.');
    }
    console.log('Scene load: ' + seconds(start) + ' · ' + name);
    const { selected, overview, facadeLabels, origin } = await evaluate(callInPage(selectViews, name, indices, wholeBuilding, !!review));
    await mkdir(output, { recursive: true });
    if (!(await lstat(output)).isDirectory()) throw Error('Expected game/.renders to be a local directory.');
    for (const { suffix, view, size } of selected) {
      const startView = performance.now();
      const image = await evaluate(callInPage(captureView, view, size, origin), 180000);
      const file = prefix + '-' + suffix + '.png';
      const sha256=await saveFrame(output,file, image, size);
      if(review || preview) frames.push({id:suffix,file,size,view,sha256,source:await sourceLink(view.ref,output,review ?? options.photoFolder)});
      console.log('View ' + suffix + ': ' + seconds(startView) + ' · ' + size.join(' × ') + ' · ' + file + ' · ' + view.label);
    }
    if (overview.length) {
      const temp=join(output,'.cameras-'+randomUUID()+'.tmp');
      try {
        await writeFile(temp,JSON.stringify({building:name,views:overview},null,2)+'\n',{flag:'wx'});
        await rename(temp,join(output,prefix+'-overview.json'));
      } finally { await rm(temp,{force:true}); }
    }
    if(preview){await writePreview(output,name,frames);console.log('Preview: '+join(output,'index.html'));}
    if(review){
      if(hash!==await modelHash()) throw Error('Model changed during capture. Repeat the final views.');
      await writeReview(output,{name,slug:review,modelSha256:hash,facadeLabels,frames});
      console.log('Open and inspect '+join(output,'index.html')+' before handoff.');
    }
  });
}

try { await main(); } catch (error) { console.error(error.message); process.exitCode = 1; }
