[![License](https://img.shields.io/github/license/eligarf/pf2e-stealthy?label=License)](LICENSE)
[![Latest Version](https://img.shields.io/github/v/release/eligarf/pf2e-stealthy?display_name=tag&sort=semver&label=Latest%20Version)](https://github.com/eligarf/pf2e-stealthy/releases/latest)
![Foundry Version](https://img.shields.io/endpoint?url=https://foundryshields.com/version?url=https%3A%2F%2Fraw.github.com%2Feligarf%2Fpf2e-stealthy%2Fmain%2Fmodule.json)

![Latest Downloads](https://img.shields.io/github/downloads/eligarf/pf2e-stealthy/latest/total?color=blue&label=latest%20downloads)
![Forge Installs](https://img.shields.io/badge/dynamic/json?label=Forge%20Installs&query=package.installs&suffix=%25&url=https%3A%2F%2Fforge-vtt.com%2Fapi%2Fbazaar%2Fpackage%2Fpf2e-stealthy&colorB=4aa94a)

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/rule671908)

[Discord Thread](<https://discord.com/channels/880968862240239708/1565811961839620346>)

# PF2e Stealthy

A light-weight combat-only module for PF2e/SF2e that manages token-to-token hidden and undetected conditions, as well as initiative and action-related stealth checks during combat using chat cards. It dynamically changes the rendering of tokens based on the specific stealth relationship between the controlled token(s) and any tokens on the canvas that have the module's custom Stealth effect applied. It is a replacement of and extension to [PF2e Avoid Notice](<https://foundryvtt.com/packages/pf2e-avoid-notice>). 

## Module Tenets

> [!CAUTION]
> ![Not a vision system](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/janet.png)
>
> PF2e Stealthy is not and will not be a general vision solution. It is likely that there many edge cases between stealth-based hidden and other sources of hidden or undetected - most of these will be considered out-of-scope.

> [!NOTE]
> For brevity, I'll define *Stealthy* to be the module's generated effect and a *Stealthy* token or actor as one which has the *Stealthy* effect.

PF2e Stealthy:
- is a light-weight and predictable combat-only stealth manager.
- is for tactical combat stealth only; exploration stealth is out-of-scope.
- uses chat cards as its primary interface.
- uses the *Stealthy* effect which controls the hidden and undetected conditions based on the results of stealth or perception checks. These are straightforward effects plainly visible to the GM and use standard REs.
- requires no prep on non-*stealthy* tokens.
- does not police actions or states for cover or validity. It will inform GM as it finds things, but the GM is free to adjust results before they are applied.

## Combat Mode

This module basically tracks which tokens should be granted an exception to the hidden or undetected conditions carried by *stealthy* actors. It assumes that if a *stealthy* actor has achieved the hidden or undetected condition, it is hidden to all other tokens except for those who are on its specific exception list for its conditions.

> [!NOTE]
> PF2e Stealthy has an opt-in setting to use the auto-cover results from either [PF2e Toolbelt](<https://foundryvtt.com/packages/pf2e-toolbelt>) or [AutoCover - Automatic Cover Calculator](<https://foundryvtt.com/packages/levelsautocover>)

The *Stealthy* effect uses a badge to track the baseline stealth of the actor, and grants the hidden and undetected conditions based on the level of the badge. It uses signature predicates to conditionally disable the condition roll options it grants depending on the target of the roll. If the vision hack is enabled, *stealthy* tokens will show on the GM canvas as with a thick cyan border if no tokens are controlled or if the *stealthy* token is undetected to all controlled tokens. Once an actor is *stealthy*, the module's context menu will offer a choice to edit and present a new chat card where the GM can tweak stealth settings as needed.

An 'End stealth' button will be generated on any detected action chat card created by a *stealthy* actor other than Hide, Sneak, or Step allowing the GM to easily delete the effect before or after the action. The button will say 'End stealth before action' unless it detects a strike, in which case it will say 'End stealth after action' as a reminder. If the character is undetected, it will offer an additional option to just drop stealth to hidden instead.

![Vision Hack GM View](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/vision-hack-gm-view.png) ![Vision Hack Player View](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/vision-hack-player-view.png)

These images show the GM view and player view when controlling a *stealthy* Merisiel. She is undetected as a baseline and can see an Ogre but not the goblin who is undetected by her, indicated to the GM by the customizable cyan outline borders. The goblin had a critical success when seeking and Merisiel is now observed to it, indicated by the triangle exclamation. The goblin has also pointed out Merisiel to the Ogre, so Merisiel is now only hidden to the Ogre, indicated by the circle question mark. Merisiel is still undetected to any other tokens on the canvas.

> [!Note]
> The *Stealthy* effect will selectively remove hidden or undetected from attacks made by a *stealthy* token against other tokens based on the stealth status stored within the *Stealthy* effect about the target token. It cannot, however, affect the hidden or undetected state for attacks where the *stealthy* token is the target of the attack; I've tried ephemeral effects/grant item/etc and none of them seem to quite work with the origin/target voodoo that happens to REs. So GMs will have to still exercise judgement about whether or not a flat check is required until some RE ninja can tell me how this can be done.

## Actions

![Hide](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/hide.png) ![Sneak](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/sneak.png) ![Seek](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/seek.png) ![Point Out](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/point-out.png)

When a creature takes a Hide or Sneak action, PF2e Stealthy will append a target list (visible only to GM) to the roll chat card listing each observing token, dc, and resulting stealth status for that observer. The GM can click on any results to change specific ones for whatever reason like missing cover or whatever, and the clicks the Apply Effects button to store that info into the *stealthy* effect. Seek checks work similarly, allowing the GM to modify the seek results prior to accepting the changes.

The Point Out action is a little tricky to detect, as it isn't a standard action with roll elements like the others as far as PF2e Foundry is concerned. This module looks for a targeted token to match up with the pointing-out token, records the targeted token on the chat card, then uses that to populate a list of allies on the card that can benefit from that token's Point Out action for the GM to accept.

While a token has the *Stealthy* effect, the module will add `End Stealth...` buttons to any action card generated by that token except for Hide/Sneak/Step actions. If the strike trait is found on the action, *Stealthy* will use `End Stealth after action` as the button label, otherwise it will use `End Stealth before action`. These are advisary only, GMs always have the last say as to when stealth should end, and nothing will happen if the buttons aren't pressed. If the *Stealthy* baseline condition is undetected, an additional `or reduce to Hidden` button will appear as well.

## Context Menu

A context menu is triggered by a keybind (defaults to '=', there is probably a better way to do it but this keeps it out of the way for now). When pressed, it will list some relevant options based on what tokens were controlled/targeted/or both. If there are only controlled tokens or targeted tokens, the menu options will list the same and apply the actions accordingly - no need to switch which way you might be designating something. When both controlled and targeted tokens are present, the menus will present mirrored choices; you might want to clear stealth on the attacking token, or you might need to clear out a forgotten state on the targeted token.

The following is a list of the menu options that can appear when pressing the menu context key. In practice you will find some variations on some of the entries, but the core of them are here.

| Menu option | Prerequisites | Details |
| ----------- | ------------- | ------- |
| Resolve Ambush Detection | Selected or targeted tokens | Sends a chat message with the exploration stealth check details to the GM |
| Clear Ambush | Out of combat, selected or targeted non-party tokens using stealth for initiative | Set initiative statistic to 'perception' for any actors using 'stealth' |
| De-clump Initiative | In combat | Spreads out the initiative value of all combatants, resulting in a gap of 3 between each |
| Edit Stealth | Single *stealthy* token selected or targeted | Sends a chat card to the GM where they can edit the stealth values vs that token's potential observers |
| Prepare Ambush | Out of combat, selected or targeted non-party tokens not using stealth for initiative | Sets the actors' initiative statistics to 'stealth', and ghosts the tokens (sets Foundry hidden) |
| Refresh all | None | Sends a refresh perception signal to all clients |
| Remove stealth | group of controlled or targeted tokens | Removes all stealth effects from the selected *stealthy* actors |
| Reveal controlled token | Set of controlled and set of targeted tokens | Adds exceptions for the targeted tokens to the stealth conditions of any *stealthy* controlled actors | 
| Undo controlled reveals | Set of controlled and set of targeted tokens | Removes any exceptions for the targeted tokens from the stealth conditions of the *stealthy* controlled actors |

## Exploration Mode

![Avoidance Check](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/avoidance-check.png) ![Resolver](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/exploration-stealth-resolver.png) ![Initiative](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/initiative.png)

This module assumes that the party token is the primary token during exploration mode in PF2e; party members of course can be on the map, but the assumption is that things are being done in 10-minute chunks and positions/states are essentially theatre-of-the-mind. An exploration stealth check is available in PF2e Stealthy's context menu that manages having any selected party, character, and monster tokens do Avoid Notice rolls so the GM can determine whether or not there is to be an encounter (wording of the menu entry depends on which sides meet stealth criteria). If PCs are part of the selection, a chat card will be generated that has stealth roll requests for any PCs using Avoid Notice (or just stealth if the prerequisite setting is disabled) even if they aren't on the map yet. The dialog itself will show the GM the preliminary results (PC cards will fill in as rolls are made from the chat card), and the GM determines there will be an encounter based on the results. If the Add Combatant to Combat button is clicked, the dialog will check for any missing tokens on the map, and when all are there, will add all the combatants that were part of the initial selection to the combat.

If foundry happens to need a reload while the GM is in the middle of resolving this, they can, when it finishes reloading, press the `Reopen Resolver` button on the chat card to restore the dialog. They could also choose to start a new one with the context menu.

If GMs enable the dialog option, a Start Combat dialog will appear when they click the Start Combat button with stealthy characters in the combat. This dialog will let them adjust any stealth result based on cover, concealment, or whatever.

![Start Combat Dialog](https://raw.githubusercontent.com/Eligarf/pf2e-stealthy/main/images/start-combat.png)

This shows that Lem was using their Performance skill as their initiative statistic while using Avoid Notice (very suspect but perhaps there are bard shenanigans that allow this). If Lem does not have a feat that permits this, then the GM should cancel the combat start and have Lem change their initiative statistic to stealth and re-roll their initiative. But let's assume for the moment that Lem can use Performance for stealth checks.

Both Lem and Merisiel are undetected to Goblin A - the info icon next to the DC12 will show that Merisiel has cover while Lem does not. Goblin A is only hidden to both Lem and Merisiel due to their higher perception DCs, but the info icon again will show that it only has cover against Merisiel. *Stealthy* does not automatically reduce the stealth state to observed when it doesn't find cover because it can't account for things like concealment; or in Lem's case, perhaps a spell that fogs the Goblin's mind. If no such reason to keep stealth is in place, the GM would then move the mouse over to Lem and within that onto the Goblin A row. A ticker line will show up showing the line of effect from Lem to Goblin A in case they want to double check cover/etc, and the GM would click the `Undetected` button until it shows `Observed`. They would repeat the same action for Goblin A's stealth status vs. Lem, leaving Merisiel's states unchanged. They then click the `Confirm Combat Start` button and the *stealthy* effect would be applied to all three with appropriate exceptions for each. Note that Lem is still in undetected state for any other enemy that might observe it - it is only the Goblin that can observe it for now.
