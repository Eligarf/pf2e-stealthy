import { clampDos, debuglog } from "./utils.js";
import { computeCover } from "./cover.js";

const SIZE_RANK = {
  tiny: 0,
  sm: 1,
  med: 2,
  lg: 3,
  large: 3,
  huge: 4,
  grg: 5,
};

export function resolveStealthCheck({ origin, target, resolver }) {
  const check = {
    dc: target.actor.system.perception.dc,
    name: target.name,
    tokenId: target.id,
    tokenDoc: target,
  };

  const cover = computeCover(
    origin.tokenDoc,
    target,
    origin.baseCoverBonus || 0,
  );

  if (cover.bonus > 0) {
    check.coverBonus = cover.bonus;
    (check.coverTooltips ??= []).push(...cover.tooltips);
  }

  const delta = origin.skillResult + cover.bonus - check.dc;
  check.delta = delta;
  check.deltaStr = delta < 0 ? `${delta}` : `+${delta}`;
  check.degreeOfSuccess = clampDos(delta, origin.rawRollDosDelta);
  resolver(origin, check);

  return check;
}

export function resolveStealthChecks({ origin, targets, resolver }) {
  const checks = targets
    .filter((target) => target.actor?.system?.perception?.dc)
    .map((target) =>
      resolveStealthCheck({
        origin,
        target,
        resolver,
      }),
    );
  return checks.sort((a, b) => a.delta - b.delta);
}

export function resolveSeekCheck({ origin, target, resolver }) {
  let check = {
    dc: target.actor.system.skills.stealth.dc,
    name: target.name,
    observerId: target.id,
    tokenDoc: target,
  };

  const delta = origin.skillResult - check.dc;
  check.delta = delta;
  check.deltaStr = delta < 0 ? `${delta}` : `+${delta}`;
  check.degreeOfSuccess = clampDos(delta, origin.rawRollDosDelta);
  resolver(origin, check);
  return check;
}

export function summarizeTargetList(checks) {
  return checks.reduce((acc, o) => {
    const check = o.check ?? o;
    const stealth = check.stealth;
    acc[stealth] = (acc[stealth] || 0) + 1;
    return acc;
  }, {});
}
