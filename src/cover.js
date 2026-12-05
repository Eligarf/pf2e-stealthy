import { debuglog } from "./utils.js";
import { MODULE_ID } from "./const.js";
import { cachedSettings } from "./settings.js";

export function findBaseCoverBonus({ actor }) {
  const coverEffect = actor.items.find((i) => i.system.slug === "effect-cover");
  const systemFlags =
    coverEffect?.flags?.system || coverEffect?.flags?.pf2e || {};
  const bonusElement = systemFlags?.rulesSelections?.cover?.bonus;
  let baseCoverBonus = 0;
  switch (bonusElement) {
    case 2:
    case 4:
      baseCoverBonus = bonusElement;
      break;
  }
  return baseCoverBonus;
}

export function toolbeltCreatureCoverApi(api) {
  return (origin, target) => {
    if (!api) return { bonus: 0, token: null };
    const mode = game.toolbelt?.getToolSetting("autoCover", "creatureMode");
    const sideScale = game.toolbelt?.getToolSetting(
      "autoCover",
      "creatureSide",
    );
    const skipDead = game.toolbelt?.getToolSetting("autoCover", "creatureDead");
    const skipProne = game.toolbelt?.getToolSetting(
      "autoCover",
      "creatureProne",
    );
    const test = api(origin, target, {
      context: {},
      debug: false,
      mode,
      sideScale,
      skipDead,
      skipProne,
    });
    if (!test) return { bonus: 0, token: null };
    const token = test.collisions?.token;
    switch (test.level) {
      case "lesser":
        return { bonus: 1, token };
      case "standard":
        return { bonus: 2, token };
      case "greater":
        return { bonus: 4, token };
      default:
        return { bonus: 0, token };
    }
  };
}

export function toolbeltWallCoverApi(api) {
  return (origin, target) => {
    if (!api) return 0;
    const wallCover = api(origin, target);
    return wallCover.bonus;
  };
}

export function autoCoverCreatureCoverApi(api) {
  return (origin, target) => {
    if (!api) return { bonus: 0, token: null };
    const result = api(origin, target);
    let token = result.contributors.find((c) => c.type === "token")?.object;
    switch (result?.tier?.id) {
      case "lesser":
        return { bonus: 1, token };
      case "standard":
        return { bonus: 2, token };
      case "greater":
        return { bonus: 4, token };
      default:
        return { bonus: 0, token };
    }
  };
}

export function computeCover(origin, target, base = 0) {
  let bonus = base;
  let tooltips = [];
  if (!("x" in origin && "x" in target)) return { bonus, tooltips };
  let creatureBonus = 0;
  let creatureCover = null;
  if (cachedSettings.wallCoverApi) {
    const wallCover = cachedSettings.wallCoverApi(origin, target);
    bonus = wallCover;
  }
  if (cachedSettings.creatureCoverApi) {
    creatureCover = cachedSettings.creatureCoverApi(origin, target);
    creatureBonus = creatureCover.bonus;
  }

  if (bonus === 4 || creatureBonus === 4) {
    bonus = 4;
    tooltips.push({ format: `${MODULE_ID}.greaterCover` });
  } else if (bonus === 2 || creatureBonus === 2) {
    bonus = 2;
    tooltips.push({
      format: `${MODULE_ID}.standardCover`,
    });
  } else {
    bonus = 0;
    if (creatureBonus === 1) {
      const found = origin.actor.items.some(
        (i) => i.system.slug === "distracting-shadows",
      );
      if (found) {
        const token = creatureCover.token;
        if (token) {
          const coverSize = token.actor?.system?.traits?.size?.value;
          const originSize = origin.actor?.system?.traits?.size?.value;
          if (SIZE_RANK[coverSize] > SIZE_RANK[originSize]) {
            tooltips.push({
              format: `${MODULE_ID}.distractingShadows.bigger`,
            });
          }
        }
      }
    }
  }

  return { bonus, tooltips };
}
