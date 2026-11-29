import type { Building, World } from './types';

export const GROUND = '#cbc6b8';
export const PARK = '#7fa65a';
export const PITCH = '#6a9a48';
export const PATH = '#e4dfd2';
export const CURB = '#9a968d';
export const ASPHALT = '#4b4c53';
export const SERVICE = '#5a5b61';
export const YELLOW_LINE = '#e3bf45';
export const WHITE_LINE = '#e9e9e4';
export const RAIL = '#8f8a80';

export function shade(c: number, f: number): number {
  const r = Math.min(255, Math.round(((c >> 16) & 255) * f));
  const g = Math.min(255, Math.round(((c >> 8) & 255) * f));
  const b = Math.min(255, Math.round((c & 255) * f));
  return (r << 16) | (g << 8) | b;
}
export function mix(a: number, b: number, t: number): number {
  const ch = (s: number) => Math.round(((a >> s) & 255) * (1 - t) + ((b >> s) & 255) * t);
  return (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
export function css(c: number): string {
  return '#' + c.toString(16).padStart(6, '0');
}
function hash(i: number): number {
  let x = (i + 1) * 2654435761;
  x ^= x >>> 15; x = Math.imul(x, 2246822519); x ^= x >>> 13;
  return ((x >>> 0) % 10007) / 10007;
}
function pick(list: number[], i: number, salt: number): number {
  return list[Math.floor(hash(i * 31 + salt) * list.length) % list.length];
}

const WALL: Record<Building['k'], number[]> = {
  uoft: [0xb9a688, 0xa0583f, 0xcfc6b4, 0x9c8e79, 0xb5aea3, 0x8f5a45],
  school: [0xa4583f, 0xb06a4c],
  worship: [0xa79a83, 0x8e8270, 0x9c6b52],
  house: [0xa45a44, 0xb8a37f, 0x8f8f8b, 0xc9b896, 0x9b6b55, 0x7f6a5c, 0xb7b0a2],
  residential: [0xa7a39b, 0x9a5a46, 0xbab3a5, 0x8d969f, 0xc2b9a7],
  commercial: [0x9aa3ad, 0x7f8fa3, 0xb3ab99, 0x8c8c8c, 0xa9b4bf],
  civic: [0xc6bca6, 0xa89d86],
  other: [0xa39c92, 0x8f8a83, 0xb2a690],
};
const ROOF: Record<Building['k'], number[]> = {
  uoft: [0x8d929b, 0x9a9b98, 0x7f8790, 0xa29f97],
  school: [0x8a8c8f],
  worship: [0x6f9a8b, 0x5f6670, 0x7aa596],
  house: [0x5e5450, 0x6b5f5a, 0x55595f, 0x7a4f3f, 0x4f4a48, 0x6d6762],
  residential: [0x9b9a96, 0x8a8985, 0xa7a5a0],
  commercial: [0xa3a39f, 0x8f9091, 0xb0afaa, 0x9a9da1],
  civic: [0x8f8e88, 0x6f8f86],
  other: [0x9a9893, 0x8b8884, 0xa19d95],
};

export interface BStyle {
  wall: number;
  roof: number;
  inset: number;
  unit: number;
  unitSide: number;
  edge: number;
  glass: number;
  /** windows drawn per floor */
  windows: boolean;
}

export function makeStyles(world: World): BStyle[] {
  return world.buildings.map((b, i) => {
    const wall = b.wc ?? pick(WALL[b.k], i, 1);
    const roof = b.rc ?? pick(ROOF[b.k], i, 2);
    return {
      wall,
      roof,
      inset: shade(roof, 0.86),
      unit: mix(roof, 0xd8d8d4, 0.55),
      unitSide: shade(mix(roof, 0xd8d8d4, 0.55), 0.7),
      edge: shade(roof, 0.62),
      glass: b.k === 'house' ? 0x39414b : b.k === 'commercial' ? 0x34506b : 0x2e3d4f,
      windows: b.s !== 0,
    };
  });
}
