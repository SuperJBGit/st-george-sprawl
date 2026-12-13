export function stage(value:number,label:string) {
  // Parallel layer requests can finish after a sibling fails. Keep the retry reason visible.
  if(document.documentElement.dataset.phase==='failed')return;
  const bar=document.getElementById('load-progress') as HTMLProgressElement;
  bar.value=value;
  document.getElementById('load-step')!.textContent=label;
  performance.mark('campus-stage-'+value);
}
// Give the browser a paint opportunity before a synchronous scene-building step.
export function paintStep(value:number,label:string){
  stage(value,label);
  return new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));
}
// Fetch only after Play. Start the data requests alongside the engine import.
// The main module consumes each result once, including an early network failure.
const pendingLayers = new Map<string, Promise<unknown>>();
async function readLayer(file: string) {
  const response = await fetch(file);
  if (!response.ok) throw Error(String(response.status));
  return response.json();
}
export function startCampusData(mode: 'city'|'osm'|'google') {
  const files = mode === 'city'
    ? ['world.json', 'massing.json', 'street.json', 'road-mesh.json']
    : ['world.json'];
  for (const file of files) {
    if (pendingLayers.has(file)) continue;
    const request = readLayer(file);
    // The import may take longer than the request. campusData reports the labelled error.
    void request.catch(() => {});
    pendingLayers.set(file, request);
  }
}
export async function campusData<T>(file: string, label: string): Promise<T> {
  const request = pendingLayers.get(file);
  pendingLayers.delete(file);
  try {
    return await (request ?? readLayer(file)) as T;
  } catch {
    throw Error('Could not load ' + label + '.');
  }
}
export type Quality='balanced'|'performance';
export function currentQuality():Quality{
  return (document.getElementById('quality') as HTMLSelectElement).value==='performance'?'performance':'balanced';
}
