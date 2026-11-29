/** World pixels per metre. All physics is in metres; multiply by WS to draw. */
export const WS = 8;
/** Ground is painted in square chunks of this many metres... */
export const CHUNK_M = 100;
/** ...at this many texture pixels per metre (crisp up to ~1.6x zoom). */
export const CHUNK_PPM = 12;
/** Max ground chunks kept in GPU memory. */
export const CHUNK_CACHE = 36;
/** Virtual camera height in metres: sets how strongly buildings lean in 2.5D. */
export const CAM_H = 170;
/** Overview map (minimap / full map) pixels per metre. */
export const OV_PPM = 0.5;
/** Direction sunlight travels (normalised): shadows fall down-right. */
export const LIGHT = { x: 0.45, y: 0.893 };

export const DEPTH = { ground: 0, skids: 1, carShadow: 2, car: 3, player: 4, buildings: 6, labels: 7 };
