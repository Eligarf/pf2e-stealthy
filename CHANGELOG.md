## pending

## 1.8.1

- Fix the missing ? in testing for autocover.

## 1.8.0

- Add support for the [AutoCover - Automatic Cover Calculator](<https://foundryvtt.com/packages/levelsautocover>) module. There is a new `Cover Provider` game setting for PF2e Stealthy that lets you choose either that or [PF2e Toolbelt](<https://foundryvtt.com/packages/pf2e-toolbelt>) as your cover provider. The default is currently set to `disabled`, so you will need to choose one of these in the in the settings to enable cover processing in Stealthy.

## 1.7.1

- Fix formatting on Edit Stealth card.

## 1.7.0

- Add an opt-in setting `Players always keep a token selected` that ensures players always have a token selected by automatically selecting an owned token (when possible) if that client has no tokens selected due to deselection/etc.
- Fix a missing import in hide.js
- Add a missing Object.keys() around an object I was testing for length. How did this ever work before?
- Change the initial degree-of-success to critical failure for the sneak action vs targets that the token is observed by.
- Fix formatting on point-out card.

## 1.6.1

- Don't do anything in the vision hack if no tokens are selected
- By RAW, make sure there is an actual d20 roll before applying the effects of `Sneak Adept`, as it only affects a rolled check result and not the fortune check result from `Assurance`. My rogue is sad.

## 1.6.0

- Fix the doubled chatlog header thing (the perils of testing a module in isolation).
- `Create a diversion` action now adds the stealth effect with appropriate exclusions based on results against individual DCs.
- `Legendary Sneak` supported

## 1.5.1

- Separate cover icon from the general info icon in the various target lists for sneak/seek/etc.
- Better strike action detection
- Seek and Point Out action now get End Stealth buttons when actor is stealthy.

## 1.5.0

- Added a debounce to controlled token vision analysis
- Fixed a nasty bug where alerts could cause allies or self to be hidden from vision
- Various labeling improvements to help clarity
- Rebuilt the Exploration Stealth process (previously Avoidance Check) to use a dialog like Start Combat.

## 1.4.2, 1.4.3

- Fix permission error that prevented some players from rolling initiatives when `Check Avoidance` was used to create a combat.
- `Declump initiative` and `Refresh all clients` options shows up in more contexts now.
- Fix some spurious visibility of failed sneak attempts while fully behind walls.

## 1.4.1

- Added some color pickers in the settings for the GM undetected halo and the pair-wise line ticker colors.

## 1.4.0

- Did a rewrite of the vision hack to try and handle `Foil Senses` and sneaking vs precise/imprecise senses.
- Invisibility counts as a prequisite for Sneaking (barring see-invisibility)
- Added DC to label on chat card target numbers
- Refresh clients when Stealthy effect badge is updated

## 1.3.1

- Use calculateWallCover instead of calculateCover to keep wall and creature cover calculations separable.
- Add info notification to GM when PF2e Stealthy's settings are configured to use PF2e Toolbelt's auto-cover and it is disabled in that module.
- `Distracting Shadows` improved to use the size of the creatures providing lesser cover.

## 1.3.0

- Add an opt-out setting to use PF2e Toolbelt's auto-cover to calculate cover bonuses between stealthy characters and possible observers when Stealthy chat cards are created. These are shown as tooltips on the cards and used for their degree-of-success calculations, but the GM is still free to alter any results before applying changes. PF2e Toolbelt version 3.60+ is required for this to function, and auto-cover needs to be enabled in that module.
- `Distracting Shadows` feat is supported.

## 1.2.4

- Change PF2e Stealthy hover behavior on chat cards to use the ticker line between the two tokens. It will only display while hovered on the card prior to accepting results.
- Fix Point-out button interaction with end stealth buttons.

## 1.2.3

- Add a dialog that allows GMs the choice to proceed with combat start stealth analysis if all initiative rolls haven't been yet been made. This replaces the previous notification that simply blocked the combat start.

## 1.2.2

- Fix Start Combat dialog for SF2e

## 1.2.1

- Fix error (again) when controlled/targeted tokens have no viable context choices.
- Start Combat dialog
    - Show initiative statistic used for stealthy characters, highlighting non-stealth rolls for GM review.
    - Add 'DC' to the DC numbers listed on the cards to clarify.

## 1.2.0

- Opt-in setting for a Start Combat dialog. If enabled, and there are stealthy characters in the combat, a dialog will be presented when Start Combat is pressed that shows the GM those characters and allows them final control of the visibility states they will have vs each observer based on cover or whatever prior to the completion of Start Combat.
- Opt-out setting to disable listing target visibilities on initiative cards.
- improved criteria for showing prepare/clear ambush on the context menu.
- Fix error when controlled/targeted tokens have no viable context choices.

## 1.1.7

- Fix css stomping
- Refresh clients when end stealth on actions is applied
- Improve feedback when stealthy context menu has no choices to offer
- Add End Stealth buttons to chat card when stealthy characters cast spells

## 1.1.6

- Refresh clients when stealth changes are applied

## 1.1.5

- better feedback for player when they roll avoidance check
- player can see ineligibility message if they roll stealth without avoid notice activity
- added images for readme

## 1.1.4

- Players can use the end stealth buttons as well

## 1.1.3

- Fixed some player/GM data visibility errors

## 1.1.2

- filter unnecessary detectors if GM edits results from hide/sneak actions

## 1.1.1

- Fix stream-crossing of targetId and tokenId

## 1.1.0

- Add opt-out setting that prevents dead NPCs from being added to combat
- Make a hole for future combat start shenanigans

## 1.0.0

- Released to foundry

## 0.11.2

- new minified unity build
- got split button working

## 0.11.1

- Don't show vision alerts for allies
- Add a reduce-to-hidden button for actions when undetected
- Added better regexs to catch more actions that end stealth
- Disable end-stealth button on seek for now because issues

## 0.11.0

- Add an 'End Stealth' button to the chat card of any action (other than step, hide, or sneak) taken by a stealthy character.

## 0.10.0

- Vision alerts now have two levels: triangle-exclamation for observed and circle-question for hidden. If enabled, these only appear on tokens to the GM when a controlled token has the stealthy condition and observing tokens they are in combat with have better visibility to the stealthy token than the stealth baseline ie observed vs hidden and observed/hidden vs undetected.
- Move HTML generation to .hbs files

## 0.9.1

- filterMap keys on token documents, not tokens

## 0.9.0

- New caching strategy
- Re-enable GM-only undetected filter

## 0.8.2

- Put GM visibility restriction on target list summaries
- Disable gm-viewed undetected hack until we figure out edge cases

## 0.8.1

- Fix onClick case error

## 0.8.0

- better context menu

## 0.7.1

- disabled menu items are grayed out

## 0.7.0

- menu improvements

## 0.6.0

- Vision Hack now shows undetected characters to GM

## 0.5.1

- Use fa-eye as the source for the visibility indicator instead of the system icon placeholder

## 0.5.0

- Stealthy attackers push an ephemeral off-guard condition on targets as appropriate to that target's visibility of the attacker

## 0.4.1

- Added some explanation text to the card when Point Out doesn't otherwise do anything

## 0.4.0

- Sneak Adept supported

## 0.3.1

- Tooltips are passed as array and get localized during render

## 0.3.0

- Added Point Out handling and effect editing
