import {
  FACTORS,
  poundsPerDay,
  circleArea,
  flowCfs,
  cfsToGps,
  detentionHoursFromGph,
  detentionHoursFromMgd,
  psiFromHead,
  headFromPsi,
  cylinderVolume,
  rectVolume,
  ctValue,
  chlorineDose,
  mgdToGpm,
  gpmToMgd,
  ft3ToGal,
  galToFt3,
  round,
} from "./math.js";

function num(id) {
  const value = Number(document.getElementById(id).value);
  return Number.isFinite(value) ? value : NaN;
}

function show(id, html) {
  document.getElementById(id).innerHTML = html;
}

function steps(lines, result) {
  return `<div class="steps"><p class="result">${result}</p><ol>${lines.map((line) => `<li>${line}</li>`).join("")}</ol></div>`;
}

function fail(message) {
  return `<p class="flag">${message}</p>`;
}

function pounds() {
  const solve = document.getElementById("pounds-solve").value;
  const mgd = num("pounds-mgd");
  const dose = num("pounds-dose");
  const lbs = num("pounds-lbs");
  const strengthPct = num("pounds-strength");
  const strength = Number.isFinite(strengthPct) && strengthPct > 0 ? strengthPct / 100 : 1;
  try {
    if (solve === "lbs") {
      if (!(mgd >= 0) || !(dose >= 0)) return show("pounds-out", fail("Enter flow in MGD and dose in mg/L."));
      const pure = mgd * FACTORS.lbPerGal * dose;
      const fed = poundsPerDay(mgd, dose, strength);
      const lines = [
        `Formula: lbs/day = Flow (MGD) × Dose (mg/L) × 8.34`,
        `${mgd} × 8.34 × ${dose} = ${round(pure, 4)} lb/day of pure chemical`,
      ];
      if (strength !== 1) {
        lines.push(`This chemical is ${strengthPct}% strength, so divide by ${strength}: ${round(pure, 4)} ÷ ${strength} = ${round(fed, 4)} lb/day`);
      }
      lines.push("Worked check: 2.0 MGD × 1.5 mg/L × 8.34 = 25.02 lb/day.");
      return show("pounds-out", steps(lines, `${round(fed, 4)} lb/day`));
    }
    if (solve === "mgd") {
      if (!(lbs >= 0) || !(dose > 0)) return show("pounds-out", fail("Enter pounds/day and dose in mg/L."));
      const pureLbs = lbs * strength;
      const flow = pureLbs / (FACTORS.lbPerGal * dose);
      return show("pounds-out", steps([
        "Rearranged: Flow (MGD) = lbs/day ÷ (8.34 × dose)",
        strength !== 1 ? `Convert feed pounds to pure pounds: ${lbs} × ${strength} = ${round(pureLbs, 4)}` : "Chemical strength is treated as 100%.",
        `${round(pureLbs, 4)} ÷ (8.34 × ${dose}) = ${round(flow, 6)} MGD`,
      ], `${round(flow, 6)} MGD`));
    }
    if (!(lbs >= 0) || !(mgd > 0)) return show("pounds-out", fail("Enter pounds/day and flow in MGD."));
    const pureLbs = lbs * strength;
    const doseOut = pureLbs / (FACTORS.lbPerGal * mgd);
    return show("pounds-out", steps([
      "Rearranged: Dose (mg/L) = lbs/day ÷ (Flow × 8.34)",
      strength !== 1 ? `Pure chemical pounds: ${lbs} × ${strength} = ${round(pureLbs, 4)}` : "Chemical strength is treated as 100%.",
      `${round(pureLbs, 4)} ÷ (${mgd} × 8.34) = ${round(doseOut, 4)} mg/L`,
    ], `${round(doseOut, 4)} mg/L`));
  } catch (error) {
    show("pounds-out", fail(error.message));
  }
}

function flow() {
  const solve = document.getElementById("flow-solve").value;
  const diameterIn = num("flow-diameter");
  const area = num("flow-area");
  const velocity = num("flow-velocity");
  const q = num("flow-q");
  let areaFt2 = area;
  const lines = [];
  if (Number.isFinite(diameterIn) && diameterIn > 0) {
    const diameterFt = diameterIn / 12;
    areaFt2 = circleArea(diameterFt);
    lines.push(`Pipe diameter ${diameterIn} in = ${round(diameterFt, 4)} ft`);
    lines.push(`Area = 0.785 × D² = 0.785 × ${round(diameterFt, 4)}² = ${round(areaFt2, 4)} ft²`);
  }
  if (solve === "q") {
    if (!(areaFt2 > 0) || !(velocity >= 0)) return show("flow-out", fail("Enter area or diameter, plus velocity in ft/sec."));
    const cfs = flowCfs(areaFt2, velocity);
    const gps = cfsToGps(cfs);
    lines.push("Q (ft³/sec) = velocity (ft/sec) × area (ft²)");
    lines.push(`${velocity} × ${round(areaFt2, 4)} = ${round(cfs, 4)} ft³/sec`);
    lines.push(`${round(cfs, 4)} × 7.48 = ${round(gps, 4)} gal/sec`);
    return show("flow-out", steps(lines, `${round(cfs, 4)} ft³/sec (${round(gps, 4)} gal/sec)`));
  }
  if (solve === "v") {
    if (!(areaFt2 > 0) || !(q >= 0)) return show("flow-out", fail("Enter area or diameter, plus flow in ft³/sec."));
    const v = q / areaFt2;
    lines.push("Velocity = Q ÷ Area");
    lines.push(`${q} ÷ ${round(areaFt2, 4)} = ${round(v, 4)} ft/sec`);
    return show("flow-out", steps(lines, `${round(v, 4)} ft/sec`));
  }
  if (!(velocity > 0) || !(q >= 0)) return show("flow-out", fail("Enter velocity and flow to solve for area."));
  const a = q / velocity;
  lines.push("Area = Q ÷ Velocity");
  lines.push(`${q} ÷ ${velocity} = ${round(a, 4)} ft²`);
  return show("flow-out", steps(lines, `${round(a, 4)} ft²`));
}

function detention() {
  const mode = document.getElementById("dt-mode").value;
  if (mode === "gph") {
    const volume = num("dt-gal");
    const flowGph = num("dt-gph");
    if (!(volume >= 0) || !(flowGph > 0)) return show("dt-out", fail("Enter volume in gallons and flow in gal/hr."));
    const hours = detentionHoursFromGph(volume, flowGph);
    return show("dt-out", steps([
      "DT (hr) = Volume (gal) ÷ Flow (gal/hr)",
      `${volume} ÷ ${flowGph} = ${round(hours, 4)} hr`,
      `${round(hours, 4)} × 60 = ${round(hours * 60, 2)} min`,
    ], `${round(hours, 4)} hours`));
  }
  const volumeMg = num("dt-mg");
  const flowMgd = num("dt-mgd");
  if (!(volumeMg >= 0) || !(flowMgd > 0)) return show("dt-out", fail("Enter volume in MG and flow in MGD."));
  const hours = detentionHoursFromMgd(volumeMg, flowMgd);
  return show("dt-out", steps([
    "DT (hr) = [Volume (MG) ÷ Flow (MGD)] × 24",
    `(${volumeMg} ÷ ${flowMgd}) × 24 = ${round(hours, 4)} hr`,
  ], `${round(hours, 4)} hours`));
}

function pressure() {
  const solve = document.getElementById("psi-solve").value;
  const useOfficial = document.getElementById("psi-official").checked;
  const factor = useOfficial ? FACTORS.psiPerFtOfficial : FACTORS.psiPerFt;
  if (solve === "psi") {
    const head = num("psi-head");
    if (!(head >= 0)) return show("psi-out", fail("Enter head in feet."));
    const psi = psiFromHead(head, factor);
    return show("psi-out", steps([
      `PSI = Head (ft) × ${factor}`,
      `${head} × ${factor} = ${round(psi, 4)} psi`,
      "The official SWRCB formula sheet rounds 1 ft of water to 0.43 psi. This calculator defaults to 0.433 and can switch to 0.43.",
      `Head from psi uses 1 psi = 2.31 ft: ${round(psi, 4)} × 2.31 = ${round(headFromPsi(psi), 4)} ft`,
    ], `${round(psi, 4)} psi`));
  }
  const psi = num("psi-psi");
  if (!(psi >= 0)) return show("psi-out", fail("Enter pressure in psi."));
  const head = useOfficial ? psi / FACTORS.psiPerFtOfficial : headFromPsi(psi);
  return show("psi-out", steps([
    useOfficial ? "Head (ft) = psi ÷ 0.43" : "Head (ft) = psi × 2.31",
    useOfficial ? `${psi} ÷ 0.43 = ${round(head, 4)} ft` : `${psi} × 2.31 = ${round(head, 4)} ft`,
  ], `${round(head, 4)} ft of head`));
}

function tank() {
  const shape = document.getElementById("tank-shape").value;
  if (shape === "cylinder") {
    const d = num("tank-d");
    const h = num("tank-h");
    if (!(d > 0) || !(h > 0)) return show("tank-out", fail("Enter diameter and height in feet."));
    const vol = cylinderVolume(d, h);
    return show("tank-out", steps([
      "V (ft³) = 0.785 × D² × H",
      `0.785 × ${d}² × ${h} = ${round(vol.ft3, 4)} ft³`,
      `Gallons = ft³ × 7.48 = ${round(vol.ft3, 4)} × 7.48 = ${round(vol.gallons, 2)} gal`,
    ], `${round(vol.gallons, 2)} gallons`));
  }
  const l = num("tank-l");
  const w = num("tank-w");
  const h = num("tank-rh");
  if (!(l > 0) || !(w > 0) || !(h > 0)) return show("tank-out", fail("Enter length, width, and height in feet."));
  const vol = rectVolume(l, w, h);
  return show("tank-out", steps([
    "Rectangular tank: V = L × W × H",
    `${l} × ${w} × ${h} = ${round(vol.ft3, 4)} ft³`,
    `${round(vol.ft3, 4)} × 7.48 = ${round(vol.gallons, 2)} gal`,
  ], `${round(vol.gallons, 2)} gallons`));
}

function ct() {
  const residual = num("ct-c");
  const time = num("ct-t");
  const baffle = num("ct-b");
  const demand = num("ct-demand");
  if (!(residual >= 0) || !(time >= 0)) return show("ct-out", fail("Enter residual in mg/L and contact time in minutes."));
  const factor = Number.isFinite(baffle) && baffle > 0 ? baffle : 1;
  const effectiveT = time * factor;
  const value = ctValue(residual, effectiveT);
  const lines = [
    "CT (mg·min/L) = Residual C (mg/L) × Contact time T (min)",
    factor !== 1 ? `Baffling factor ${factor}: effective T = ${time} × ${factor} = ${round(effectiveT, 4)} min` : `Contact time used: ${time} min`,
    `${residual} × ${round(effectiveT, 4)} = ${round(value, 4)} mg·min/L`,
  ];
  if (Number.isFinite(demand) && demand >= 0) {
    lines.push(`Chlorine dose = demand + residual = ${demand} + ${residual} = ${round(chlorineDose(demand, residual), 4)} mg/L`);
  }
  show("ct-out", steps(lines, `${round(value, 4)} mg·min/L`));
}

function convert() {
  const kind = document.getElementById("conv-kind").value;
  const value = num("conv-value");
  if (!Number.isFinite(value)) return show("conv-out", fail("Enter a number to convert."));
  const map = {
    "mgd-gpm": [`${value} MGD × 694 = ${round(mgdToGpm(value), 4)} gpm`, `${round(mgdToGpm(value), 4)} gpm`],
    "gpm-mgd": [`${value} gpm ÷ 694 = ${round(gpmToMgd(value), 6)} MGD`, `${round(gpmToMgd(value), 6)} MGD`],
    "ft3-gal": [`${value} ft³ × 7.48 = ${round(ft3ToGal(value), 4)} gal`, `${round(ft3ToGal(value), 4)} gal`],
    "gal-ft3": [`${value} gal ÷ 7.48 = ${round(galToFt3(value), 4)} ft³`, `${round(galToFt3(value), 4)} ft³`],
    "psi-ft": [`${value} psi × 2.31 = ${round(headFromPsi(value), 4)} ft`, `${round(headFromPsi(value), 4)} ft`],
    "ft-psi": [`${value} ft × 0.433 = ${round(psiFromHead(value), 4)} psi`, `${round(psiFromHead(value), 4)} psi`],
    "mgd-cfs": [`${value} MGD × 1.547 = ${round(value * FACTORS.cfsPerMgd, 4)} ft³/sec`, `${round(value * FACTORS.cfsPerMgd, 4)} ft³/sec`],
  };
  const [line, result] = map[kind];
  show("conv-out", steps([line, "Factors are from the SWRCB equivalents used on this site: 1 MGD = 694 gpm = 1.547 ft³/sec, 1 ft³ = 7.48 gal, 1 psi = 2.31 ft."], result));
}

function bindTabs() {
  const buttons = [...document.querySelectorAll("[data-tab]")];
  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      buttons.forEach((item) => item.setAttribute("aria-selected", item === button ? "true" : "false"));
      document.querySelectorAll("[data-panel]").forEach((panel) => {
        panel.classList.toggle("hidden", panel.dataset.panel !== button.dataset.tab);
      });
    });
  });
}

function bindShape() {
  const shape = document.getElementById("tank-shape");
  const sync = () => {
    document.getElementById("tank-cyl").classList.toggle("hidden", shape.value !== "cylinder");
    document.getElementById("tank-rect").classList.toggle("hidden", shape.value !== "rect");
  };
  shape.addEventListener("change", sync);
  sync();
}

document.getElementById("pounds-go")?.addEventListener("click", pounds);
document.getElementById("flow-go")?.addEventListener("click", flow);
document.getElementById("dt-go")?.addEventListener("click", detention);
document.getElementById("psi-go")?.addEventListener("click", pressure);
document.getElementById("tank-go")?.addEventListener("click", tank);
document.getElementById("ct-go")?.addEventListener("click", ct);
document.getElementById("conv-go")?.addEventListener("click", convert);
bindTabs();
bindShape();
