import { MODULE_ID } from "./const.js";
import { invokeMenu } from "./menu.js";
import {
  setupVisibilityHooks,
  releaseVisibilityHooks,
  refreshVisibilityCache,
} from "./visibility.js";
import { debuglog, refreshPerception } from "./utils.js";
import {
  toolbeltCreatureCoverApi,
  toolbeltWallCoverApi,
  autoCoverWallCoverApi,
  autoCoverCreatureCoverApi,
} from "./cover.js";

export const SETTINGS = {
  // General settings
  hideFromAllies: "hideFromAllies",
  requireActivity: "requireActivity",
  panZoomToCombat: "panZoomToCombat",
  alerts: "showEyeballs",
  collapseTargetList: "collapseTargetList",
  visionHack: "visionHack",
  keepDeadOut: "keepDeadOut",
  alwaysSelected: "alwaysSelected",
  vetCombatStart: "vetCombatStart",
  showInitiative: "showInitiative",
  useToolbeltCover: "useToolbeltCover",
  coverProvider: "coverProvider",
  undetectedColor: "undetectedColor",
  tickerLineColor: "tickerLineColor",
  tickerSegmentColor: "tickerSegmentColor",

  // Advanced settings
  logLevel: "logLevel",
  schema: "schema",

  // keybindings
  menu: "menu",
};

export let cachedSettings = {
  hideFromAllies: false,
  requireActivity: true,
  panZoomToCombat: true,
  alerts: true,
  collapseTargetList: false,
  visionHack: true,
  keepDeadOut: true,
  alwaysSelected: false,
  vetCombatStart: false,
  showInitiative: true,
  useToolbeltCover: true,
  coverProvider: "disabled",
  undetectedColor: "#80ffff",
  tickerLineColor: "#3a86ff",
  tickerSegmentColor: "#8ab4f8",
  logLevel: "none",
};

export function setupSettings() {
  const { ColorField } = foundry.data.fields;

  // Combat & Initiative UI
  game.settings.register(MODULE_ID, SETTINGS.collapseTargetList, {
    name: game.i18n.localize(
      `${MODULE_ID}.${SETTINGS.collapseTargetList}.name`,
    ),
    hint: game.i18n.localize(
      `${MODULE_ID}.${SETTINGS.collapseTargetList}.hint`,
    ),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.collapseTargetList,
    onChange: (newValue) => {
      cachedSettings.collapseTargetList = newValue;
    },
  });
  cachedSettings.collapseTargetList = game.settings.get(
    MODULE_ID,
    SETTINGS.collapseTargetList,
  );

  game.settings.register(MODULE_ID, SETTINGS.showInitiative, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.showInitiative}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.showInitiative}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.showInitiative,
    onChange: (newValue) => {
      cachedSettings.showInitiative = newValue;
    },
  });
  cachedSettings.showInitiative = game.settings.get(
    MODULE_ID,
    SETTINGS.showInitiative,
  );

  game.settings.register(MODULE_ID, SETTINGS.panZoomToCombat, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.panZoomToCombat}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.panZoomToCombat}.hint`),
    scope: "client",
    config: true,
    type: Boolean,
    default: cachedSettings.panZoomToCombat,
    onChange: (newValue) => {
      cachedSettings.panZoomToCombat = newValue;
    },
  });
  cachedSettings.panZoomToCombat = game.settings.get(
    MODULE_ID,
    SETTINGS.panZoomToCombat,
  );

  game.settings.register(MODULE_ID, SETTINGS.alwaysSelected, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.alwaysSelected}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.alwaysSelected}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.alwaysSelected,
    onChange: (newValue) => {
      cachedSettings.alwaysSelected = newValue;
    },
  });
  cachedSettings.alwaysSelected = game.settings.get(
    MODULE_ID,
    SETTINGS.alwaysSelected,
  );

  game.settings.register(MODULE_ID, SETTINGS.keepDeadOut, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.keepDeadOut}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.keepDeadOut}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.keepDeadOut,
    onChange: (newValue) => {
      cachedSettings.keepDeadOut = newValue;
    },
  });
  cachedSettings.keepDeadOut = game.settings.get(
    MODULE_ID,
    SETTINGS.keepDeadOut,
  );

  game.settings.register(MODULE_ID, SETTINGS.vetCombatStart, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.vetCombatStart}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.vetCombatStart}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.vetCombatStart,
    onChange: (newValue) => {
      cachedSettings.vetCombatStart = newValue;
    },
  });
  cachedSettings.vetCombatStart = game.settings.get(
    MODULE_ID,
    SETTINGS.vetCombatStart,
  );

  // Stealth mechanics

  const coverChoices = {
    none: game.i18n.localize(`${MODULE_ID}.${SETTINGS.coverProvider}.disabled`),
  };

  const toolbeltApi = game.toolbelt?.api;
  if (toolbeltApi) {
    const coverEnabled = game.toolbelt?.getToolSetting(
      "autoCover",
      "coverEnabled",
    );
    if (coverEnabled !== "disabled") {
      coverChoices.toolbelt = game.i18n.localize(
        `${MODULE_ID}.${SETTINGS.coverProvider}.toolbelt`,
      );
    }
  }

  const autoCoverApi = game.modules.get("levelsautocover").api;
  if (autoCoverApi) {
    coverChoices.autocover = game.i18n.localize(
      `${MODULE_ID}.${SETTINGS.coverProvider}.autocover`,
    );
  }

  function updateCoverProvider() {
    const provider = cachedSettings.coverProvider;
    delete cachedSettings.wallCoverApi;
    delete cachedSettings.creatureCoverApi;
    switch (provider) {
      case "toolbelt":
        {
          if (!toolbeltApi) break;
          const coverEnabled = game.toolbelt?.getToolSetting(
            "autoCover",
            "coverEnabled",
          );
          if (coverEnabled === "disabled") break;
          const wallCoverApi = toolbeltApi.autoCover?.calculateWallCover;
          if (typeof wallCoverApi === "function")
            cachedSettings.wallCoverApi = toolbeltWallCoverApi(wallCoverApi);
          const creatureCoverApi = toolbeltApi.autoCover?.testCreaturesCover;
          if (typeof creatureCoverApi === "function") {
            cachedSettings.creatureCoverApi =
              toolbeltCreatureCoverApi(creatureCoverApi);
          }
        }
        break;
      case "autocover":
        {
          if (!autoCoverApi) break;
          const coverApi = autoCoverApi.computeCover;
          if (typeof coverApi === "function") {
            cachedSettings.creatureCoverApi =
              autoCoverCreatureCoverApi(coverApi);
          }
        }
        break;
    }
  }

  game.settings.register(MODULE_ID, SETTINGS.coverProvider, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.coverProvider}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.coverProvider}.hint`),
    scope: "world",
    config: true,
    type: String,
    choices: coverChoices,
    default: cachedSettings.coverProvider,
    onChange: (newValue) => {
      cachedSettings.coverProvider = newValue;
      updateCoverProvider();
    },
  });
  cachedSettings.coverProvider = game.settings.get(
    MODULE_ID,
    SETTINGS.coverProvider,
  );

  game.settings.register(MODULE_ID, SETTINGS.hideFromAllies, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.hideFromAllies}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.hideFromAllies}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.hideFromAllies,
    onChange: (newValue) => {
      cachedSettings.hideFromAllies = newValue;
    },
  });
  cachedSettings.hideFromAllies = game.settings.get(
    MODULE_ID,
    SETTINGS.hideFromAllies,
  );

  game.settings.register(MODULE_ID, SETTINGS.requireActivity, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.requireActivity}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.requireActivity}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.requireActivity,
    onChange: (newValue) => {
      cachedSettings.requireActivity = newValue;
    },
  });
  cachedSettings.requireActivity = game.settings.get(
    MODULE_ID,
    SETTINGS.requireActivity,
  );

  game.settings.register(MODULE_ID, SETTINGS.useToolbeltCover, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.useToolbeltCover}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.useToolbeltCover}.hint`),
    scope: "world",
    config: false,
    type: Boolean,
    default: cachedSettings.useToolbeltCover,
  });
  cachedSettings.useToolbeltCover = game.settings.get(
    MODULE_ID,
    SETTINGS.useToolbeltCover,
  );

  // Vision & Awareness
  game.settings.register(MODULE_ID, SETTINGS.alerts, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.alerts}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.alerts}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.alerts,
    onChange: (newValue) => {
      cachedSettings.alerts = newValue;
      refreshVisibilityCache();
      refreshPerception();
    },
  });
  cachedSettings.alerts = game.settings.get(MODULE_ID, SETTINGS.alerts);

  game.settings.register(MODULE_ID, SETTINGS.visionHack, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.visionHack}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.visionHack}.hint`),
    scope: "world",
    config: true,
    type: Boolean,
    default: cachedSettings.visionHack,
    onChange: (newValue) => {
      cachedSettings.visionHack = newValue;
      if (newValue) {
        setupVisibilityHooks();
      } else {
        releaseVisibilityHooks();
      }
      refreshVisibilityCache();
      refreshPerception();
    },
  });
  cachedSettings.visionHack = game.settings.get(MODULE_ID, SETTINGS.visionHack);

  game.settings.register(MODULE_ID, SETTINGS.undetectedColor, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.undetectedColor}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.undetectedColor}.hint`),
    scope: "world",
    config: true,
    type: new ColorField({ initial: cachedSettings.undetectedColor }),
    default: cachedSettings.undetectedColor,
    onChange: (newValue) => {
      cachedSettings.undetectedColor = newValue;
    },
  });
  cachedSettings.undetectedColor = game.settings.get(
    MODULE_ID,
    SETTINGS.undetectedColor,
  );

  game.settings.register(MODULE_ID, SETTINGS.tickerLineColor, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.tickerLineColor}.name`),
    hint: game.i18n.localize(`${MODULE_ID}.${SETTINGS.tickerLineColor}.hint`),
    scope: "world",
    config: true,
    type: new ColorField({ initial: cachedSettings.tickerLineColor }),
    default: cachedSettings.tickerLineColor,
    onChange: (newValue) => {
      cachedSettings.tickerLineColor = newValue;
    },
  });
  cachedSettings.tickerLineColor = game.settings.get(
    MODULE_ID,
    SETTINGS.tickerLineColor,
  );

  game.settings.register(MODULE_ID, SETTINGS.tickerSegmentColor, {
    name: game.i18n.localize(
      `${MODULE_ID}.${SETTINGS.tickerSegmentColor}.name`,
    ),
    hint: game.i18n.localize(
      `${MODULE_ID}.${SETTINGS.tickerSegmentColor}.hint`,
    ),
    scope: "world",
    config: true,
    type: new ColorField({ initial: cachedSettings.tickerSegmentColor }),
    default: cachedSettings.tickerSegmentColor,
    onChange: (newValue) => {
      cachedSettings.tickerSegmentColor = newValue;
    },
  });
  cachedSettings.tickerSegmentColor = game.settings.get(
    MODULE_ID,
    SETTINGS.tickerSegmentColor,
  );

  game.settings.register(MODULE_ID, SETTINGS.logLevel, {
    name: game.i18n.localize(`${MODULE_ID}.${SETTINGS.logLevel}.name`),
    scope: "client",
    config: true,
    type: String,
    choices: {
      none: game.i18n.localize(`${MODULE_ID}.${SETTINGS.logLevel}.none`),
      debug: game.i18n.localize(`${MODULE_ID}.${SETTINGS.logLevel}.debug`),
      log: game.i18n.localize(`${MODULE_ID}.${SETTINGS.logLevel}.log`),
    },
    default: cachedSettings.logLevel,
    onChange: (newValue) => {
      cachedSettings.logLevel = newValue;
    },
  });
  cachedSettings.logLevel = game.settings.get(MODULE_ID, SETTINGS.logLevel);

  // Update after all settings are read
  updateCoverProvider();
}

export function setupKeybindings() {
  game.keybindings.register(MODULE_ID, SETTINGS.menu, {
    name: `${MODULE_ID}.${SETTINGS.menu}.bindings.name`,
    hint: `${MODULE_ID}.${SETTINGS.menu}.bindings.hint`,
    editable: [{ key: "Equal", modifiers: [] }],
    onDown: async (event) => {
      if (game.user.isGM) return invokeMenu(event);
    },
  });
}

const SETTING_GROUPS = [
  { label: "initiative", before: SETTINGS.collapseTargetList },
  { label: "stealth", before: SETTINGS.coverProvider },
  { label: "vision", before: SETTINGS.alerts },
  { label: "debug", before: SETTINGS.logLevel },
];

globalThis.Hooks.on("renderSettingsConfig", (_app, html, _data) => {
  const container = html instanceof HTMLElement ? html : html[0];
  if (!container) return;

  for (const section of SETTING_GROUPS) {
    $("<div>")
      .addClass("form-group group-header")
      .html(game.i18n.localize(`${MODULE_ID}.config.${section.label}`))
      .insertBefore(
        $(`[name="${MODULE_ID}.${section.before}"]`).parents(
          "div.form-group:first",
        ),
      );
  }
});
