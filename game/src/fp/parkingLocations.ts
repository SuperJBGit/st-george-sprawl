import type { ParkingRamp } from './parkingRamps';

// Centreline stations are [X, surface Y, Z] in game metres. City aerials locate
// the mouths and thresholds; the vertical profiles are estimates. The closed
// portals stand at the first covered threshold, before either garage interior.
export const campusParkingRamps: readonly ParkingRamp[] = [
  {
    id: 'Landmark Garage ramp', width: 5.74, wallThickness: .20, doorHeight: 2.5, longitudinalSeam: true,
    axis: [[1000.7,.09,1074.24], [998.4,-.06,1074.23], [977.2,-2.91,1074.18],
      [973.56,-3.15,1074.17]],
    mouthProfile: [[0,0],[.09,.025],[.31,.062],[.50,.09],[.67,.08],[.9,.035],[1,0]],
  },
  {
    id: 'McLennan Physics Lot B ramp', width: 5, wallThickness: .22, doorHeight: 3.65, clearanceBarM: 3.65,
    axis: [[632,.09,1227], [632,-.08,1224], [632,-3.74,1195], [632,-3.94,1191.5]],
    mouthProfile: [[0,.025],[.1,.04],[.3,.071],[.5,.09],[.7,.071],[.9,.04],[1,.025]],
  },
];
