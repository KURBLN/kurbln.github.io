// Where on the figure each region sits, and which exercises belong to it. No words in here.
// A spot: [joint, x, y, z, radius, painted?]. x counts outwards on paired blocks.
import { Vector3 as V } from 'three';


export const REGIONS = {
  neck: { spots: [['neck', 0, 0.12, -0.16, 0.44], ['neck', 0, 0.2, 0.1, 0.34, 0], ['head', 0, 0.35, 0, 0.62, 0]], moves: ['chinNod', 'headTurn', 'neckPlank', 'rollRibs', 'sideNeck', 'bandPull', 'side6060', 'backBreath', 'wallReach', 'threadNeedle', 'sideReach', 'catCow'], from: [158, 10] },
  shoulder: { pair: true, spots: [['arm', 0.04, -0.06, 0, 0.5], ['arm', 0, -0.62, 0, 0.44, 0]], moves: ['overhead', 'sideRotation', 'bandPull', 'openBook', 'quadRock', 'shortSide', 'side6060', 'latPost', 'pushHold', 'crab', 'obliqueSit'], from: [34, 10] },
  upperBack: { spots: [['chest', 0, 1.05, -0.44, 0.62], ['chest', 0.5, 0.95, -0.4, 0.5, 0], ['chest', -0.5, 0.95, -0.4, 0.5, 0]], moves: ['catCow', 'openBook', 'frontBreath', 'crab', 'side6060', 'rollRibs', 'wallReach', 'latPost', 'threadNeedle', 'childPose', 'sideReach'], from: [180, 8] },
  chest: { gate: true, spots: [['chest', 0, 0.95, 0.42, 0.62], ['chest', 0.4, 1.2, 0.3, 0.4, 0], ['chest', -0.4, 1.2, 0.3, 0.4, 0]], moves: ['bellyBreath', 'bladeSqueeze', 'chestRoll', 'doorChest', 'openBook', 'catCow', 'overhead', 'backBreath'], from: [0, 8] },
  belly: { spots: [['pelvis', 0, 0.34, 0.3, 0.5], ['chest', 0, 0.1, 0.34, 0.42, 0]], moves: ['ballBelly', 'backBreath', 'side6060', 'frontBreath', 'pelvicTilt', 'bellyBreath', 'crossConnect'], from: [0, 8] },
  lowerBack: { spots: [['pelvis', 0, 0.5, -0.34, 0.54], ['chest', 0, 0.28, -0.36, 0.46, 0]], moves: ['pelvicTilt', 'kneeRolls', 'lyingRunner', 'catCow', 'kneeHug', 'bridge', 'side6060', 'backBreath', 'wallReach', 'rollHip', 'birdDog', 'crossConnect', 'hinge', 'cobra'], from: [180, 8] },
  hip: { pair: true, spots: [['thigh', 0.16, 0.0, -0.18, 0.56], ['thigh', 0.04, -0.28, -0.34, 0.42, 0], ['thigh', 0.1, 0.02, 0.26, 0.4, 0]], moves: ['kneeHug', 'lyingRunner', 'clam', 'bridge', 'uprightRunner', 'rollHip', 'side6060', 'shortSide', 'zSit', 'figure4', 'hipFlexor'], from: [142, 8] },
  thigh: { pair: true, spots: [['thigh', 0, -0.98, 0, 0.58], ['thigh', 0, -0.66, 0, 0.5, 0]], moves: ['heelSlide', 'hamstring', 'heelBridge', 'legRaise', 'hipFlexor', 'hinge', 'wallSit', 'splitHold', 'bridge'], from: [32, 8] },
  knee: { pair: true, spots: [['shin', 0, 0.0, 0.06, 0.42]], moves: ['heelSlide', 'legRaise', 'bridge', 'wallSit', 'clam', 'splitHold', 'uprightRunner', 'heelBridge', 'kneeWall', 'zSit', 'hamstring'], from: [26, 6] },
  calf: { pair: true, spots: [['shin', 0, -0.72, -0.08, 0.54], ['shin', 0, -1.1, 0, 0.42, 0]], moves: ['anklePump', 'towelCalf', 'heelLift', 'calfRaise', 'kneeWall', 'hamstring', 'ankleCircle'], from: [146, 6] },
  foot: { pair: true, spots: [['foot', 0, -0.06, 0.02, 0.36], ['foot', 0, -0.16, 0.44, 0.44], ['shin', 0, -1.6, 0, 0.3, 0]], moves: ['anklePump', 'ankleCircle', 'heelLift', 'towelCalf', 'calfRaise', 'kneeWall', 'toeTuck'], from: [34, 16] },
  elbow: { pair: true, spots: [['fore', 0, 0, 0, 0.36], ['fore', 0, -0.45, 0, 0.36, 0], ['arm', 0, -1.15, 0, 0.3, 0]], moves: ['elbowBend', 'forearmTurn', 'wristStretch'], from: [30, 8] },
  hand: { pair: true, spots: [['hand', 0, 0, 0, 0.3], ['hand', 0, -0.36, 0, 0.42]], moves: ['wristStretch', 'forearmTurn', 'quadRock', 'pushHold'], from: [24, 8] },
};
export const REGION_IDS = Object.keys(REGIONS), PAIRED = ['arm', 'fore', 'hand', 'thigh', 'shin', 'foot'];
const LEVEL = { arm: 'arms', fore: 'arms', thigh: 'legs', shin: 'legs' };
/** Places in the room for the spots of a region on one side (or both). */
export function places(id, side, W, p, painted = true) {
  const out = []; for (const [j, x, y, z, r, paint = 1] of REGIONS[id].spots) { if (painted && !paint) continue;
    for (const s of PAIRED.includes(j) ? (side === 'B' || !side ? ['L', 'R'] : [side]) : ['']) { const g = s === 'R' ? -1 : 1, k = p[LEVEL[j]] ?? 1; out.push([new V(x * g, y * k, z).applyQuaternion(W[j + s].q).add(W[j + s].p), r]); } }
  return out;
}
/** Which region a point on the body belongs to. */
export function regionAt(point, W, p) {
  let best = null, m = 9; for (const id of REGION_IDS) for (const side of REGIONS[id].pair ? ['L', 'R'] : ['']) for (const [c, r] of places(id, side, W, p, false)) { const d = c.distanceTo(point) / r; if (d < m) { m = d; best = { id, side }; } } return best;
}
