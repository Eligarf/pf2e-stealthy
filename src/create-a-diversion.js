import { debuglog, renderTemplateAndEnrich, getToken } from "./utils.js";
import { MODULE_ID, STEALTH_LABELS, DOS, STEALTH } from "./const.js";
import { renderTargetList, renderSummary } from "./render-status.js";
import { prepareStealthChecks } from "./action.js";
import { adaptStealthyToObservers } from "./effects.js";
import { refreshEverybody } from "./socket.js";

export function resolveDiversion(_origin, check) {
  check.stealth =
    check.degreeOfSuccess >= DOS.success ? STEALTH.hidden : STEALTH.observed;
  check.stealthLabel = STEALTH_LABELS[check.stealth];
}

export async function prepareCreateADiversionData(
  message,
  userId,
  actingToken,
) {
  const { allies, targetList } = prepareStealthChecks({
    message,
    userId,
    actingToken,
    resolver: resolveDiversion,
  });
  const update = {
    flags: {
      [MODULE_ID]: {
        card: "createADiversion",
        origin: actingToken.id,
        createADiversion: {
          targetList,
          allies,
          showApplyButton: true,
        },
      },
    },
  };
  return message.update(update);
}

async function applyDivertEffects(message, _event, flags) {
  if (!game.user.isGM) return;
  const divert = flags.createADiversion;
  const detectors = Object.fromEntries(
    divert.targetList
      .filter((t) => t.stealth < STEALTH.hidden)
      .map((t) => [
        t.tokenId,
        {
          stealth: t.stealth,
          signature: getToken(t.tokenId)?.actor?.signature,
        },
      ])
      .concat(
        divert.allies.map((id) => [
          id,
          {
            stealth: STEALTH.observed,
            signature: getToken(id)?.actor?.signature,
          },
        ]),
      ),
  );
  await adaptStealthyToObservers({
    actor: message.token.actor,
    baselineStealth: STEALTH.hidden,
    detectors,
  });
  refreshEverybody();

  divert.showApplyButton = false;
  return message.update({ flags: { [MODULE_ID]: flags } });
}

export const divertDosStates = [DOS.failure, DOS.success];

async function onDivertStatusClick(message, _event, flags, targetId) {
  const targetList = flags[flags.card]?.targetList;
  if (!targetList) return;
  const target = targetList.find((t) => t.tokenId === targetId);
  if (!target) return;
  target.stealth = (target.stealth + 1) % 2;
  target.stealthLabel = STEALTH_LABELS[target.stealth];
  target.degreeOfSuccess = divertDosStates[target.stealth];
  const update = {
    flags: {
      [MODULE_ID]: flags,
    },
  };
  return message.update(update);
}

export async function renderCreateADiversionCard(message, html, _data, flags) {
  if (!game.user.isGM) return null;
  const divert = flags.createADiversion;
  const targetList = divert.targetList;
  if (!targetList?.length) return {};
  const context = {
    interactive: divert.showApplyButton,
    avoiderId: message.token.id,
    collapsed: false,
    onStatusClick: onDivertStatusClick,
    change: targetList.some((t) => t.stealth !== t.was),
  };
  const summary = await renderSummary(targetList, context);
  let content = await renderTargetList(targetList, summary, context);
  if (context.interactive) {
    const clickId = foundry.utils.randomID();
    (context["clickIds"] ??= {})[clickId] = applyDivertEffects;
    const templateData = {
      action: "createADiversion",
      moduleId: MODULE_ID,
      clickId,
      label: `${MODULE_ID}.effects.${context.change ? "apply" : "noChange"}`,
      ...(context.change ? { change: true } : {}),
    };
    content += await renderTemplateAndEnrich(
      `modules/${MODULE_ID}/templates/button.hbs`,
      templateData,
    );
  }
  html.insertAdjacentHTML("beforeend", content);
  return context;
}
