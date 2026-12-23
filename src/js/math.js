export const FACTORS = {
  lbPerGal: 8.34,
  galPerFt3: 7.48,
  psiPerFt: 0.433,
  psiPerFtOfficial: 0.43,
  ftPerPsi: 2.31,
  gpmPerMgd: 694,
  cfsPerMgd: 1.547,
  circle: 0.785,
  secondsPerDay: 86400,
  minutesPerDay: 1440,
  hoursPerDay: 24,
};

export function poundsPerDay(mgd, mgL, strength = 1) {
  if (!(strength > 0)) throw new Error("Chemical strength must be greater than 0.");
  return (mgd * FACTORS.lbPerGal * mgL) / strength;
}

export function circleArea(diameterFt) {
  return FACTORS.circle * diameterFt * diameterFt;
}

export function flowCfs(areaFt2, velocityFps) {
  return areaFt2 * velocityFps;
}

export function cfsToGps(cfs) {
  return cfs * FACTORS.galPerFt3;
}

export function detentionHoursFromGph(volumeGal, flowGph) {
  return volumeGal / flowGph;
}

export function detentionHoursFromMgd(volumeMg, flowMgd) {
  return (volumeMg / flowMgd) * FACTORS.hoursPerDay;
}

export function psiFromHead(headFt, factor = FACTORS.psiPerFt) {
  return headFt * factor;
}

export function headFromPsi(psi) {
  return psi * FACTORS.ftPerPsi;
}

export function cylinderVolume(diameterFt, heightFt) {
  const ft3 = FACTORS.circle * diameterFt * diameterFt * heightFt;
  return { ft3, gallons: ft3 * FACTORS.galPerFt3 };
}

export function rectVolume(lengthFt, widthFt, heightFt) {
  const ft3 = lengthFt * widthFt * heightFt;
  return { ft3, gallons: ft3 * FACTORS.galPerFt3 };
}

export function ctValue(residualMgL, contactMin) {
  return residualMgL * contactMin;
}

export function chlorineDose(demand, residual) {
  return demand + residual;
}

export function mgdToGpm(mgd) {
  return mgd * FACTORS.gpmPerMgd;
}

export function gpmToMgd(gpm) {
  return gpm / FACTORS.gpmPerMgd;
}

export function ft3ToGal(ft3) {
  return ft3 * FACTORS.galPerFt3;
}

export function galToFt3(gal) {
  return gal / FACTORS.galPerFt3;
}

export function round(value, digits = 4) {
  const f = 10 ** digits;
  return Math.round((value + Number.EPSILON) * f) / f;
}
