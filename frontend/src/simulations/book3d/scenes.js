// Where each scene is seen from, `half` the width that must stay in the picture, and what builds it. `build(kit, state)` gives a fresh group for that state.
import { aquarium, branches, cutting, forest, layering, pond } from './farm'
import { cooker, house, salad, stove } from './home'
import { aid, rescue } from './people'
import { breaker, chisel, filing, joining, saw, tray } from './workshop'

export const SCENES = {
  house: { build: house, outdoor: true, camera: [3.1, 3.3, 8.6], target: [0, 1.35, 0], half: 2.7 },
  salad: { build: salad, camera: [0.5, 6, 5.4], target: [0, 0.2, 0], half: 2.9 },
  cooker: { build: cooker, camera: [-0.9, 5, 6.2], target: [0.1, 0.75, -0.1], half: 2.9 },
  stove: { build: stove, camera: [0.5, 4.1, 6.6], target: [0, 0.5, 0], half: 2.6 },
  cutting: { build: cutting, camera: [0.3, 2.9, 7.2], target: [0, 1, 0], half: 2.5 },
  layering: { build: layering, outdoor: true, camera: [0.8, 2.3, 7.4], target: [0, 1.3, 0], half: 2.7 },
  forest: { build: forest, outdoor: true, camera: [0.9, 2, 7.8], target: [0, -0.1, 0], half: 2.7 },
  pond: { build: pond, outdoor: true, camera: [0.9, 2.9, 7.9], target: [0, -0.5, 0], half: 3.1 },
  joining: { build: joining, camera: [1.9, 3.1, 7.4], target: [0, 1.2, 0], half: 2.9 },
  aid: { build: aid, camera: [0.5, 2.9, 6.3], target: [-0.1, 0.6, 0], half: 2.6 },
  branches: { build: branches, camera: [0, 2.3, 7.6], target: [0, 1, 0], half: 2.9 },
  saw: { build: saw, camera: [3.6, 3.8, 5.8], target: [0.2, 1, 0], half: 2.7 },
  chisel: { build: chisel, camera: [0.4, 2.7, 7.4], target: [0.3, 1.7, 0], half: 2.2 },
  rescue: { build: rescue, camera: [0.4, 3.3, 7], target: [-0.2, 0.9, 0], half: 2.8 },
  tray: { build: tray, camera: [0, 5, 5.6], target: [0, 0.1, 0], half: 2.5 },
  aquarium: { build: aquarium, camera: [0.9, 2, 6.4], target: [0, 0.9, 0], half: 2.2 },
  filing: { build: filing, camera: [1, 2.9, 5.6], target: [0.1, 1.1, 0], half: 2.4 },
  breaker: { build: breaker, camera: [0.4, 2.1, 7.6], target: [0, 1.5, 0], half: 2.5 },
}
