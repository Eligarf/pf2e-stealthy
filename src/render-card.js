import { MODULE_ID } from "./const.js";
import { debuglog, getToken } from "./utils.js";
import { renderAvoidanceCheckCard } from "./exploration-check.js";
import { renderInitiativeCard } from "./render-status.js";
import { renderSneakCard } from "./sneak.js";
import { renderHideCard } from "./hide.js";
import { renderCreateADiversionCard } from "./create-a-diversion.js";
import { renderSeekCard } from "./seek.js";
import { renderPointOutCard } from "./point-out.js";
import { renderEditCard } from "./edit.js";
import { renderActionCard } from "./action.js";
import { LineTicker } from "./line-ticker.js";

let activeLineTicker = null;
let activeHoverKey = null;

function clearLineTicker() {
  if (activeLineTicker) {
    activeLineTicker.destroy();
    activeLineTicker = null;
  }
  if (activeHoverKey) activeHoverKey = null;
}

function onTargetHoverIn(originId, targetId) {
  const hoverKey = `${MODULE_ID}-${originId}-${targetId}`;
  if (activeHoverKey === hoverKey) return;
  if (originId === undefined || targetId === undefined) return;
  const origin = getToken(originId);
  const target = getToken(targetId);
  if (!origin || !target) return;

  clearLineTicker();
  activeHoverKey = hoverKey;
  activeLineTicker = new LineTicker(origin, target);
}

function onTargetHoverOut(originId, targetId) {
  const hoverKey = `${MODULE_ID}-${originId}-${targetId}`;
  if (activeHoverKey !== hoverKey) return;
  clearLineTicker();
}

async function clickHandler(message, event, flags, clickIds) {
  // debuglog("clickHandler", { message, event, flags, clickIds });
  const element = event.target.closest(`[data-click-id]`);
  if (element) {
    event.preventDefault();
    const clickId = element.dataset.clickId;
    if (clickId in clickIds) {
      await clickIds[clickId](message, event, flags);
    }
    return;
  }
}

globalThis.Hooks.on("renderChatMessageHTML", async (message, html, data) => {
  if (!canvas.ready) return;
  const flags = message.flags[MODULE_ID];
  if (!flags) return;
  // debuglog("renderChatMessageHTML (render-card)", {
  //   message,
  //   html,
  //   data,
  //   flags,
  // });

  let interactionContext = null;

  switch (flags.card) {
    case "initiative":
      interactionContext = await renderInitiativeCard(
        message,
        html,
        data,
        flags,
      );
      break;
    case "exploration-check":
      interactionContext = await renderAvoidanceCheckCard(
        message,
        html,
        data,
        flags,
      );
      break;
    case "hide":
      interactionContext = await renderHideCard(message, html, data, flags);
      break;
    case "sneak":
      interactionContext = await renderSneakCard(message, html, data, flags);
      break;
    case "seek":
      interactionContext = await renderSeekCard(message, html, data, flags);
      break;
    case "pointOut":
      interactionContext = await renderPointOutCard(message, html, data, flags);
      break;
    case "edit":
      interactionContext = await renderEditCard(message, html, data, flags);
      break;
    case "createADiversion":
      interactionContext = await renderCreateADiversionCard(
        message,
        html,
        data,
        flags,
      );
      break;
  }

  let clickIds = interactionContext?.clickIds ?? {};

  if (flags.endStealth) {
    interactionContext = await renderActionCard(
      message,
      html,
      data,
      flags,
      interactionContext,
    );
    clickIds = { ...clickIds, ...(interactionContext?.clickIds ?? {}) };
  }

  if (Object.keys(clickIds).length > 0) {
    debuglog("register");
    html.addEventListener(
      "click",
      async (event) =>
        await clickHandler(message, event, flags, interactionContext.clickIds),
    );
  }

  const targets = html.querySelectorAll(`.${MODULE_ID}-target`);
  targets.forEach((target) => {
    const dataSet = target.dataset;
    const originId = dataSet.origin;
    const targetId = dataSet.target;
    target.addEventListener("pointerenter", () => {
      onTargetHoverIn(originId, targetId);
    });
    target.addEventListener("pointerleave", () => {
      onTargetHoverOut(originId, targetId);
    });
  });
});

Hooks.once("canvasReady", async () => {
  ui.chat?.render();
});
