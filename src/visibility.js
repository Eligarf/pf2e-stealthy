import { MODULE_ID, SLUGS, STEALTH, STEALTH_LABELS, ACUITY } from "./const.js";
import { debuglog, warnlog, getToken } from "./utils.js";
import { cachedSettings } from "./settings.js";
import { refreshEverybody } from "./socket.js";

const OBSERVED_ALERT_LABEL = `${MODULE_ID}-observed`;
const HIDDEN_ALERT_LABEL = `${MODULE_ID}-hidden`;

const SVG_DATA = [
  "M320 64C334.7 64 348.2 72.1 355.2 85L571.2 485C577.9 497.4 577.6 512.4 570.4 524.5C563.2 536.6 550.1 544 536 544L104 544C89.9 544 76.8 536.6 69.6 524.5C62.4 512.4 62.1 497.4 68.8 485L284.8 85C291.8 72.1 305.3 64 320 64zM320 416C302.3 416 288 430.3 288 448C288 465.7 302.3 480 320 480C337.7 480 352 465.7 352 448C352 430.3 337.7 416 320 416zM320 224C301.8 224 287.3 239.5 288.6 257.7L296 361.7C296.9 374.2 307.4 384 319.9 384C332.5 384 342.9 374.3 343.8 361.7L351.2 257.7C352.5 239.5 338.1 224 319.8 224z",
  "M320 576C461.4 576 576 461.4 576 320C576 178.6 461.4 64 320 64C178.6 64 64 178.6 64 320C64 461.4 178.6 576 320 576zM320 240C302.3 240 288 254.3 288 272C288 285.3 277.3 296 264 296C250.7 296 240 285.3 240 272C240 227.8 275.8 192 320 192C364.2 192 400 227.8 400 272C400 319.2 364 339.2 344 346.5L344 350.3C344 363.6 333.3 374.3 320 374.3C306.7 374.3 296 363.6 296 350.3L296 342.2C296 321.7 310.8 307 326.1 302C332.5 299.9 339.3 296.5 344.3 291.7C348.6 287.5 352 281.7 352 272.1C352 254.4 337.7 240.1 320 240.1zM288 432C288 414.3 302.3 400 320 400C337.7 400 352 414.3 352 432C352 449.7 337.7 464 320 464C302.3 464 288 449.7 288 432z",
];

const VISION = {
  type: "vision",
  acuity: "precise",
  range: Infinity,
  special: false,
};
const HEARING = {
  type: "hearing",
  acuity: "imprecise",
  range: 30,
  special: false,
};
const SENSES = {
  bloodsense: { isVision: false, isHearing: false, special: true },
  darkvision: { isVision: true, isHearing: false, special: false },
  echolocation: { isVision: false, isHearing: true, special: true },
  "electromagnetic-sense": {
    isVision: false,
    isHearing: false,
    special: true,
  },
  "greater-darkvision": { isVision: true, isHearing: false, special: false },
  "infrared-vision": { isVision: true, isHearing: false, special: false },
  lifesense: { isVision: false, isHearing: false, special: true },
  "low-light-vision": { isVision: true, isHearing: false, special: false },
  magicsense: { isVision: true, isHearing: false, special: false },
  "motion-sense": { isVision: false, isHearing: false, special: true },
  scent: { isVision: false, isHearing: false, special: true },
  "see-invisibility": { isVision: true, isHearing: false, special: false },
  spiritsense: { isVision: false, isHearing: false, special: true },
  thoughtsense: { isVision: false, isHearing: false, special: true },
  tremorsense: { isVision: false, isHearing: false, special: true },
  truesight: { isVision: true, isHearing: false, special: false },
  wavesense: { isVision: false, isHearing: false, special: true },
};

let hooks = {};
let observingTokenIds = {};
let alertableTokenIds = {};
let alertedTokenIds = {};
let alertTextures = [];

function mergeAlertables(a, b) {
  const spread = [...a, ...b];
  const redux = spread.reduce((acc, [key, value]) => {
    if (!(key in acc) || value < acc[key]) acc[key] = value;
    return acc;
  }, {});
  return redux;
}

hooks.canvasReady = globalThis.Hooks.on("canvasReady", async () => {
  debuglog(`Canvas is ready`);
});

let filterMap = new WeakMap();

globalThis.Hooks.once("ready", async () => {
  debuglog(`appstate is ready`);
  if (cachedSettings.visionHack) setupVisibilityHooks();
  for (const token of canvas.tokens.controlled) {
    controlTokenHook(token, true);
  }

  const color = "#dfdf00";
  for (let i in SVG_DATA) {
    const svgString = `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 640" width="256" height="256">
        <path fill="${color}" d="${SVG_DATA[i]}"/>
      </svg>`.trim();
    const encodedIconTexture = `data:image/svg+xml;utf8,${encodeURIComponent(svgString)}`;
    alertTextures.push(PIXI.Texture.from(encodedIconTexture));
  }
});

export function refreshVisibilityCache() {
  debuglog(`refreshVisibilityCache`);
  alertableTokenIds = {};
  for (const token of canvas.tokens.placeables) {
    if (token.id in alertedTokenIds) {
      showAlert({ token, stealth: STEALTH.undetected });
    }
  }
}

function findDetections(token) {
  const actor = token?.actor;
  const stealth = actor?.items.find((i) => i.slug === SLUGS.stealthy);
  if (!stealth) return null;
  const flags = stealth.flags[MODULE_ID];
  if (!flags) return null;
  return {
    baselineStealth: stealth.system.badge.value,
    detectors: flags.detectors || {},
  };
}

function showAlert({ token, stealth }) {
  // UNDETECTED means no alert
  if (stealth === STEALTH.undetected) {
    const alert = token.mesh.children.find(
      (c) => c.name === OBSERVED_ALERT_LABEL || c.name === HIDDEN_ALERT_LABEL,
    );
    if (alert) {
      delete alertedTokenIds[token.id];
      token.removeChild(alert);
      alert.destroy({ children: true, texture: false });
    }
    return;
  }

  // Are we already there?
  const spriteName = `${MODULE_ID}-${STEALTH_LABELS[stealth]}`;
  let alert = token.mesh.children.find((c) => c.name === spriteName);
  if (alert) return;

  // Is the other one there?
  const otherName = `${MODULE_ID}-${STEALTH_LABELS[STEALTH.observed + STEALTH.hidden - stealth]}`;
  let oldAlert = token.mesh.children.find((c) => c.name === otherName);
  if (oldAlert) {
    token.removeChild(oldAlert);
    oldAlert.destroy({ children: true, texture: false });
  }

  alert = new PIXI.Sprite(alertTextures[stealth]);
  alert.name = spriteName;
  alert.anchor.set(0.5, 0.5);
  alert.x = 0;
  alert.y = 0;
  alert.alpha = 0.5;
  token.mesh.addChild(alert);
  alertedTokenIds[token.id] = stealth;
}

function findDetectors(token) {
  const detections = findDetections(token);
  if (!detections) return null;
  return Object.entries(detections.detectors)
    .filter(([_, o]) => o.stealth < detections.baselineStealth)
    .map(([id, d]) => [id, d.stealth]);
}

function getSenses(token) {
  const actor = token.actor;
  const perception = actor.perception;
  let senses = perception.senses.contents.map((s) => ({
    type: s.type,
    acuity: s.acuity,
    range: s.range,
    ...(SENSES[s.type] || {}),
  }));

  if (!actor.items.some((i) => i.system.slug === SLUGS.blinded))
    senses.push(VISION);
  else senses = senses.filter((s) => !s.isVision);

  if (!actor.items.some((i) => i.system.slug === SLUGS.deafened))
    senses.push(HEARING);
  else senses = senses.filter((s) => !s.isHearing);
  return senses;
}

function getDetectionAcuity(detector, target) {
  const senses = getSenses(detector);
  const range = detector.distanceTo(target);
  const inRange = senses.filter((s) => range <= s.range);

  const acuities = inRange.reduce(
    (acc, s) => {
      if (s.special)
        acc.special = Math.min(ACUITY[s.acuity] ?? ACUITY.none, acc.special);
      else acc.regular = Math.min(ACUITY[s.acuity] ?? ACUITY.none, acc.regular);
      return acc;
    },
    { regular: ACUITY.none, special: ACUITY.none },
  );

  return acuities;
}

const refreshObservers = foundry.utils.debounce(() => {
  if (!canvas.ready) return;
  if (canvas.activeLayer?.name !== "TokenLayer") return;

  const controlled = canvas.tokens?.controlled ?? [];
  if (cachedSettings.alwaysSelected && !game.user.isGM && !controlled.length) {
    const fallback =
      game.user.character
        ?.getActiveTokens(true)
        ?.find((t) => !t.destroyed && t.isOwner) ??
      canvas.tokens.ownedTokens.find((t) => !t.destroyed);

    if (fallback?.scene) {
      fallback.control({ releaseOthers: true });
      return;
    }
  }

  observingTokenIds = controlled.reduce((acc, t) => {
    acc[t.id] = t;
    return acc;
  }, {});
  alertableTokenIds = {};
  for (const token of controlled) {
    const detectors = findDetectors(token);
    if (detectors)
      alertableTokenIds = mergeAlertables(
        Object.entries(alertableTokenIds),
        detectors,
      );
  }
}, 10);

function controlTokenHook(_token, _controlled) {
  refreshObservers();
}

function canvasTearDown(_canvas, _options) {
  refreshObservers.cancel();
}

function refreshTokenHook(token, options) {
  if (!options.refreshVisibility) return;

  // First handle alerts - we show them to enabled GM regardless of
  // other vision states
  if (game.user.isGM) {
    if (cachedSettings.alerts) {
      const isRevealed = token.id in alertableTokenIds;

      // UNDETECTED means nobody is alerted
      if (!isRevealed) {
        showAlert({ token, stealth: STEALTH.undetected });
      }

      // Otherwise we show the appropriate alert, but make sure that we
      // don't alert on allies if we don't hide from them
      else {
        let drawAlert = true;
        if (!cachedSettings.hideFromAllies) {
          const us = token.actor?.system?.details?.alliance;
          const notUs = Object.keys(observingTokenIds).some((id) => {
            const token = canvas.tokens.get(id);
            const them = token.actor?.system?.details?.alliance;
            return them !== us;
          });
          if (!notUs) drawAlert = false;
        }
        if (drawAlert) {
          const stealth = alertableTokenIds[token.id];
          showAlert({ token, stealth });
        }
      }
    }

    // If GM is in gm vision, we leave things alone
    if (game.pf2e.settings.gmVision) {
      return;
    }
  }

  // Leave things alone if:
  // a) nobody is controlled,
  // b) this is an observer,
  // or c) this is a ghosted token
  if (
    !Object.keys(observingTokenIds).length ||
    token.id in observingTokenIds ||
    token.document.hidden
  ) {
    return;
  }

  // We only adjust visibility of stealthy actors, so bail if we aren't that
  const actor = token?.actor;
  if (!actor) {
    return;
  }
  const stealth = actor?.items.find((i) => i.slug === SLUGS.stealthy);
  if (!stealth) return;

  // Get our baseline, then bail if hidden things are behind a wall or something
  const baseline = stealth.system?.badge?.value;
  if (baseline === STEALTH.hidden) {
    const los = canvas.visibility.testVisibility(token.center, {
      object: token,
    });
    if (!los) return;
  } else if (baseline === STEALTH.undetected) {
    const tolerance = Math.min(token.w, token.h) / 4;
    const los = canvas.visibility.testVisibility(token.center, {
      tolerance,
    });
    if (!los) return;
  }

  // Get the rest of the detection info we'll need
  const detectors = stealth.flags[MODULE_ID]?.detectors || {};
  const foilSenses = token.actor.items.some(
    (i) => i.system.slug === SLUGS.foilSenses,
  );

  // Each observer will test its acuity against the stealth of the refreshed token.
  // Foil senses treat special senses as regular senses
  const spottedAt = Object.values(observingTokenIds).reduce((acc, observer) => {
    const spot = detectors[observer.id]?.stealth ?? baseline;
    const acuities = getDetectionAcuity(observer, token);
    const acuity = foilSenses
      ? Math.max(spot, Math.min(acuities.regular, acuities.special))
      : Math.min(Math.max(spot, acuities.regular), acuities.special);
    return Math.min(acuity, acc);
  }, baseline);

  // Assuming that the system stomps us everytime, we need to figure out
  // exactly what state we want the token to end up in based on stealth
  // and conditions
  const wantFilter = spottedAt === STEALTH.hidden;
  let wantVisible = !(
    spottedAt === STEALTH.undetected && baseline === STEALTH.undetected
  );
  const wantGmFilter = !wantVisible && game.user.isGM;
  wantVisible ||= wantGmFilter;
  const gotVisible = token.visible && token.mesh.visible;
  const gotFilter = !!token.detectionFilter;

  // Stomp the token visibility to what we want. If we don't want to see it, we are done
  if (!wantVisible !== !gotVisible) {
    token.visible = wantVisible;
    token.mesh.visible = wantVisible;
    if (!wantVisible) return;
  }

  // Now we need to deal with any changes in filter state since we can see the token. First
  // we'll look at the cases where we don't want a filter; if we don't have a filter, then
  // we are done
  if (!wantFilter && !wantGmFilter) {
    if (!gotFilter) return;

    // We found a filter, we may/may not need to kill it depending
    // debuglog(
    //   `==> '${token.name}' ${STEALTH_LABELS[spottedAt]}/${STEALTH_LABELS[baseline]}, delete filter`,
    //   token.detectionFilter,
    // );
    token.detectionFilter = null;
    return;
  }

  // Now we look at adding a filter. If we already have a filter, we have to evaluate it
  // if (gotFilter) {
  // debuglog(
  //   `==> '${token.name}' ${STEALTH_LABELS[spottedAt]}/${STEALTH_LABELS[baseline]}, replace filter (gm=${wantGmFilter ? 1 : 0})`,
  //   token.detectionFilter,
  // );
  // return if no filter made
  // return;
  // }

  // Make the filter based on being the GM or not
  let filter;
  if (wantGmFilter) {
    const color = cachedSettings.undetectedColor.rgb;
    filter = foundry.canvas.rendering.filters.OutlineOverlayFilter.create({
      wave: true,
      outlineColor: [color[0], color[1], color[2], 1.0],
    });
  } else {
    filter = foundry.canvas.rendering.filters.OutlineOverlayFilter.create({
      wave: true,
    });
    filter.thickness = 1;
  }
  token.detectionFilter = filter;
}

function deleteTokenHook(tokenDoc, _options, _userId) {
  filterMap.delete(tokenDoc);
}

function preUpdateItemHook(item, change, _action, _userId) {
  if (item?.system?.slug !== SLUGS.stealthy) return;
  if (change?.system?.badge) refreshEverybody();
}

export function setupVisibilityHooks() {
  if (!hooks?.controlToken)
    hooks.controlToken = globalThis.Hooks.on("controlToken", controlTokenHook);
  if (!hooks?.refreshToken)
    hooks.refreshToken = globalThis.Hooks.on("refreshToken", refreshTokenHook);
  if (!hooks?.deleteToken)
    hooks.deleteToken = globalThis.Hooks.on("deleteToken", deleteTokenHook);
  if (!hooks?.preUpdateItem)
    hooks.preUpdateItem = globalThis.Hooks.on(
      "preUpdateItem",
      preUpdateItemHook,
    );
  if (!hooks?.canvasTearDown)
    hooks.canvasTearDown = globalThis.Hooks.on(
      "canvasTearDown",
      canvasTearDown,
    );
}

export function releaseVisibilityHooks() {
  globalThis.Hooks.off("deleteToken", deleteTokenHook);
  globalThis.Hooks.off("refreshToken", refreshTokenHook);
  globalThis.Hooks.off("controlToken", controlTokenHook);
  globalThis.Hooks.off("preUpdateItem", preUpdateItemHook);
  globalThis.Hooks.off("canvasTearDown", canvasTearDown);
  hooks = {};
}
