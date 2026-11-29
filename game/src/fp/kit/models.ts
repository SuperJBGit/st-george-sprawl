import * as THREE from 'three';
import type { World } from '../../world/types';
import type { Massing, MassingPart } from '../massing';
import { Kit } from './kit';
import type { MaterialLib } from './materials';

/** A reference view in Street View, game or Google Earth orbit coordinates. */
export interface View {
  label: string;
  ref?: string;                                   // path/url of the reference image
  imageSize?: [number, number];                    // dimensions of the calibrated reference crop
  lat?: number; lon?: number; heading?: number;   // compass heading, degrees
  pitch?: number;                                 // degrees up
  fov?: number;                                   // horizontal field of view, degrees
  eye?: number;                                   // camera height above ground, m (Street View car ~2.5)
  cam?: [number, number, number]; look?: [number, number, number];   // game coords alternative
  /** Google Earth web camera, straight from its URL @lat,lon,{alt}a,{dist}d,{fov}y,{heading}h,{tilt}t (alt above sea level) */
  earth?: { lat: number; lon: number; alt: number; dist: number; fov: number; heading: number; tilt: number; ground?: number };
}
export interface ModelCtx { world: World; parts: MassingPart[] }
export interface BuildingModel {
  /** massing/OSM name this model replaces (its massing parts are hidden) */
  name: string;
  replaces?: string[];
  /**
   * Overlay: keep the building's generic massing (all unphotographed sides stay as they are) and only
   * add detailed facades on the sides the photos show, placed just in front of the massing walls.
   */
  overlay?: boolean;
  /** facades this model actually draws (for the coverage map): game-coord endpoints, label, photo count */
  facades?: { label: string; a: [number, number]; b: [number, number]; photos: number }[];
  views?: View[];
  build(k: Kit, ctx: ModelCtx): void;
}

const modules = import.meta.glob('../buildings/*.model.ts', { eager: true }) as Record<string, { default: BuildingModel }>;
export const MODELS: BuildingModel[] = Object.values(modules).map((m) => m.default).filter(Boolean);

export function replacedNames(): Set<string> {
  const s = new Set<string>();
  for (const m of MODELS) { if (m.overlay) continue; s.add(m.name); for (const r of m.replaces ?? []) s.add(r); }
  return s;
}

/** Build every hand-made model; one merged group per building. */
export function buildModels(world: World, massing: Massing, lib: MaterialLib, only?: string): THREE.Group {
  const g = new THREE.Group();
  for (const m of MODELS) {
    if (only && m.name !== only) continue;
    const names = new Set([m.name, ...(m.replaces ?? [])]);
    const k = new Kit(lib);
    try {
      m.build(k, { world, parts: massing.parts.filter((p) => p.n && names.has(p.n)) });
      const grp = k.finish(); grp.name = m.name; g.add(grp);
    } catch (e) { console.error('model failed', m.name, e); }
  }
  return g;
}

/** lat/lon <-> game coords, compass heading -> game direction (same transform as the bake) */
export function geoTools(world: World) {
  const G = world.geo, c = Math.cos(-G.theta), s = Math.sin(-G.theta);
  return {
    toGame(lat: number, lon: number): [number, number] {
      const e = (lon - G.lon0) * G.mx, so = -(lat - G.lat0) * G.my;
      return [e * c - so * s - G.x0, e * s + so * c - G.y0];
    },
    dir(headingDeg: number): [number, number] {
      const h = (headingDeg * Math.PI) / 180, e = Math.sin(h), so = -Math.cos(h);
      return [e * c - so * s, e * s + so * c];
    },
  };
}

/** Resolve the same 3D camera and aim point for the render and its map annotation. */
export function viewPose(v: View, geo: ReturnType<typeof geoTools>) {
  if (v.earth) {
    const e = v.earth;
    const [x, z] = geo.toGame(e.lat, e.lon), [dx, dz] = geo.dir(e.heading);
    const tilt = THREE.MathUtils.degToRad(e.tilt);
    const back = e.dist * Math.sin(tilt); // horizontal component of the orbit radius
    const look = new THREE.Vector3(x, e.alt - (e.ground ?? 106.7), z);
    const pos = new THREE.Vector3(x - dx * back, look.y + e.dist * Math.cos(tilt), z - dz * back);
    return { pos, look };
  }
  if (v.cam && v.look) return { pos: new THREE.Vector3(...v.cam), look: new THREE.Vector3(...v.look) };
  if (v.lat === undefined || v.lon === undefined) return null;
  const [x, z] = geo.toGame(v.lat, v.lon), [dx, dz] = geo.dir(v.heading ?? 0);
  const pitch = THREE.MathUtils.degToRad(v.pitch ?? 0);
  const pos = new THREE.Vector3(x, v.eye ?? 2.5, z);
  const look = pos.clone().add(new THREE.Vector3(dx * Math.cos(pitch), Math.sin(pitch), dz * Math.cos(pitch)));
  return { pos, look };
}
