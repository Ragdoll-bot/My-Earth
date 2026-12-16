// Shared by lawns, foliage and green accents throughout the town.
export const townGreen = '#708451';
import * as THREE from "three";

export function mutedBuilding(color) {
  const c = new THREE.Color(color);
  const gray = .2126*c.r + .7152*c.g + .0722*c.b;
  return c.lerp(new THREE.Color().setScalar(gray), .25);
}
