ATTRIBUTE FUSION — RIFT PROTOCOL — VERSION 3.5
Windows / macOS / Linux browser multiplayer prototype

QUICK START (WINDOWS)
1. Extract the entire ZIP into a folder. Do not run the game from inside the ZIP.
2. If Node.js is not installed, install the LTS release from https://nodejs.org/ .
3. Double-click START_GAME.bat, or open CMD in the extracted folder and run:
   node server.js
4. Keep that CMD window open. Open http://localhost:3000 in your browser.
5. Create a room. Add bots and/or share the room code with friends, then start.
   Click Audio on to enable the original synthesized music and effects.

PLAY WITH FRIENDS
Same Wi-Fi: use the LAN URL printed by the server, not localhost. You may need to
allow Node.js through Windows Firewall for private networks.
Different Wi-Fi: install Cloudflare Tunnel (cloudflared) from
https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/
Or run this in a separate CMD window (Windows Package Manager):
   winget install --id Cloudflare.cloudflared -e
Close/reopen CMD if cloudflared is not recognized. With the server still running:
   cloudflared tunnel --url http://localhost:3000
Copy the generated https://....trycloudflare.com address, open it yourself, and
share it and the room code with friends. You can also copy an invite link inside
that room. Keep both CMD windows open for the whole session. A temporary tunnel
URL is not permanent, and it is generated on your computer, not in this ZIP.
Only share with trusted friends. The server keeps game state in memory; closing
it deletes the rooms. There is no login system or persistent storage.

CONTROLS
- Host: add up to seven other humans or bots, choose mode, start the draft.
- Highest d20 roll starts the sequential five-card draft. Keep two cards and
  select three reserve piles (five in Extra mode), at most one P/C combined.
- Click a card, click a player's tile to choose the target, then Play.
- Draw once, play one normal card, and use one defense action independently.
  Field cards may be placed without spending the normal play action.
  Deployed defenses consume the defense action, not the normal play action;
  the deployed guard can trigger later, but you cannot manually react with
  another ordinary defense until your defense action refreshes.
  When the hand is full,
  you can discard & draw as a digital convenience. End turn explicitly.
- Defense cards may be preplaced using Deploy defense, or used reactively when attacked.
  Defense budget refreshes at the start of your own turn. Reaction windows
  last 30 seconds; counter windows 20 seconds. Pass lets combat continue.
  Only the eligible player sees their incoming attack/reaction prompt.
  AoE damage is committed together after every targeted player has responded.
  Final damage is always rounded down to a nonnegative integer.
- Click a modifier card or its Fuse button, then select a main card.
  Attached modifiers do not spend another play or defense action. For instance,
  Reflection Sword + Beacon of Hope + Enigma Resonator reflects 6x damage.
  For Diels-Alder, fuse it, then select two playable cards; optionally swap
  one attached attribute between those cards. Both target the selected player.
- Click an attached attribute and then a reserve attribute of the same type
  to exchange them. Card requirements are fulfilled by random attached draws.
- Field cards can be placed on any target. Click a visible field to select it
  for field-specific effects. Select yourself to heal yourself. Select a dead
  player for targeted effects. Jeremiah triggers a private reaction on a death;
  it can revive yourself or another player at 1 HP, drawing a reserve attribute
  and three cards. OPL opens a private Yes/No voting prompt for each living player.
  Votes are revealed after everyone answers or the 30-second timer ends;
  missing answers abstain. Incendiary, Frostbite and Erosion tick on affected
  turns; burning players can optionally spread fire to one adjacent neighbor.
- For GBU, select its field and a defense card and use Disarm; for Po-210,
  select its field then the new target (selection order may matter).
- Card archive includes all 81 main entries and 62 active attributes.

IMPLEMENTATION NOTES
This is a playable digital version, not a literal rules adjudicator.
The five requested attribute piles are active. The final draft is the source of
the catalog, except HP follows the later correction: 15 starting HP / 18 cap. Normal, Extra Attribute Budget, and Anarchy are included;
Soul-linked mode is not implemented. Unspecified card interactions are resolved
using deterministic engine rules where possible; several unusual cards have
simplified behavior (e.g., Polonium, attribute removal,
effect scaling/duration, and field targeting).
Some effects use a random/default target when the physical game would ask for a
choice. Final damage is rounded down to an integer; healing may still be fractional. Enigma and Beacon stack on neutral
cards, and Eternal Inferno is a true-damage fusion. Private hands stay on the
server and are only returned to their owner unless an explicit reveal applies.
Bots use heuristics rather than optimal play. There is no reconnect recovery if
you lose your browser session token or restart the host server. No account needed.

VERSION 3.0 / ELEMENTAL STACKING
Each application is a separate stack with its own duration. Frostbite deals
1 damage per stack each affected turn; Incendiary and Erosion deal 2 per stack.
Three Frostbite stacks for three turns deal 3 damage on each of those turns.
The attack penalty is -2 per active Frostbite stack. Erosion transfers other
stacks with their remaining durations to a selected eligible adjacent player
(or the first eligible neighbor when no valid choice was supplied).
Only Orbital Cannon, Negative One, Reflection Sword and Extraneous Solution
can block True DMG, overriding the contradictory Subzero card wording.
Reusable cards return to their owner after use unless still on the field;
a reusable guard returns once triggered. A card explicitly discarded or
removed is consumed. If the hand is full, reusable returns wait for space.
Hero of the Highest Honor uses twice the last damage dealt by the last attacker,
since the final draft does not specify its base damage. Self-revival with a
single Jeremiah card is allowed once; it can still revive others afterward.
Card illustrations are translucent procedural line art, not individual
hand-drawn finished card artwork. RNG result animations use server results.

TESTING LAB / VERSION 3.5
Choose the large purple Testing Lab mode tile on the home screen, then Create
Testing Lab. The purple header badge identifies testing rooms. All players in
that room (not only the host) can create, edit, delete custom cards, and give
cards to themselves through the card archive. Only custom cards can be deleted.
Edits sync across the room, with stale-edit conflict protection. Edits do not
change standard rooms and do not persist after server restart. Give to me and
Clear my hand are available during idle active play. The host still controls
starting the match, bots, and match rules.

Use the editor's expandable, clickable syntax examples. One command per line
or semicolon. Example:
  if hp <= 8: heal 4 self
  chance 50%: deal 3 damage to random
  apply 3 Frostbite for 3 turns to target
  delay 5 true in 2 turns to target
  dot 2 for 3 turns to target
  hot 2 for 3 turns to self
  skip-draw 1 target
  boost 3 self
  cleanse all self
  defense 1 self
Custom defense cards can use commands such as reduce incoming 4, multiply
incoming 0.5, cap incoming 3, block incoming, reflect 100% incoming, or
if incoming >= 5: apply 2 Frostbite for 3 turns to attacker.
Target options: target, self, all, others, adjacent, target-neighbors, random,
lowest, highest, attacker (defense only). HP and elemental conditions check
recipients. Chance rolls once per command. True damage remains restricted to
the original four allowed defenses. Blank executable commands on an existing
card preserve its original behavior; entered commands replace that behavior.
The editor is declarative, not arbitrary English or JavaScript. More complex
triggers and syntax outside the examples require source changes.

PUBLIC CARD REVEALS
Every played card exposes its actual attached attributes, their descriptions,
and any fused modifiers in the Last Card Played panel. Previous plays can be
expanded. Card play animations show attribute names; field cards list their
attributes. Unplayed hands/reserves and incoming reaction prompts stay private
except for explicit reveal effects. Public records are snapshots at play time.

TESTS
   node test.js
Targeted engine tests cover triple Frostbite, double Incendiary, reusable
Diamond Axe, strict True DMG defense whitelist, reflection fusion, private
reactions, testing room create/edit/execute/delete and permission checks,
independent turn actions, simultaneous AoE and OPL. The final test run also
completed 200/200 four-bot games within 3000 actions.
Full browser automation was blocked by the development environment's browser
network restrictions. Actual Windows/tunnel gameplay and UI/audio were not
verified. No external Node dependencies to install.


V3.2 — SHARED ATTRIBUTE WORKSHOP
Testing Lab members can create, edit, and delete custom attributes in any of the five piles. Use Give / equip to insert a specific attribute into your reserve or a matching slot on your own card. Changes apply to all players' held copies and future draws; already-deployed fields retain their original snapshots. Pile category is locked for an existing attribute. Deleting a custom attribute replaces held copies with random attributes from that pile. Changes are room-local and checked for stale edits.

All existing cards/attributes have prefilled command templates. Simple templates use direct commands; unchanged templates retain the native implementation (which can have subtle special timing). Many complex cards use builtin: followed by set parameters, e.g. Enigma Resonator's set multiplier 3, OPL's set damage 4, and HCl's set damage 2 / set turns 3. Other complex effects have a builtin marker only, and special reactions/fusion cards require native handlers. Direct commands can replace supported ordinary cards and attributes. Restore original syntax restores the default commands; save to apply. Descriptions and executable commands are separate, so update the description as well if desired.

Attribute triggers:
  on attack: add damage 2
  on attack: multiply damage 1.5
  on attack: cap damage 5
  on attack: bypass defense
  on attack: true fraction 25%
  on heal: add healing 2
  on heal: multiply healing 2
  on heal: cap healing 3
  on hit: apply 3 Frostbite for 3 turns to target
  on play: extra-turn self
  on defense: reduce incoming 3
  on defense: if incoming >= 5: apply 2 Frostbite for 3 turns to attacker
  on attack: chance 50%: multiply damage 0
  on play: noop
Normal card commands can also run under triggers. on attack runs per attack target before damage resolution; on hit runs after damage resolution (including zero damage); on heal modifies the base heal; on defense runs during the defense resolution; on play runs when the card is proactively played. Standard Arena never uses Testing Lab edits.

VERSION 3.3 — WORKSHOP SAVE & FUSION COMMANDS
The archive has All entries, Edited cards, and Edited attributes tabs. A successful
save opens the matching edited tab and shows a confirmation. If the save is rejected,
the editor stays open and shows the server error (for example an invalid command,
conflicting edit, or pending reaction). Edits are shared for the current testing room;
they do not persist after the server restarts. Original standard rooms are unaffected.
For a custom modifier, select the Modifier / fusion action type, then enter one or
more lines: multiply damage 2; multiply effects 1.5; convert to true damage;
require no attributes (optional restriction). Select + Fuse on the modifier, then
select the base card and play or defend as normal. It does not spend a separate
play action; normal discard/reuse rules still apply. Damage multipliers scale attack
and reflection damage; effect multipliers use the existing fusion scaling mechanics.
Not every number in a complex built-in card is exposed to generic fusion scaling.
Target aliases: others, everyone except yourself, all except self. E.g.:
  deal 4 damage to everyone except yourself
  on play: deal 2 damage to others

VERSION 3.4 — REMATCHES, RECONNECTING AND REUSABLE CARDS
At the end of a match the host can click Return everyone to lobby. The same
room code, player seats, bots, mode and edited card/attribute catalog remain;
HP, hands, field effects, turn state, deck and combat history are reset. Start
a new draft whenever ready. New players can join while a room is in its lobby
or on its results screen. Existing players can also reconnect during a match.
Leave room returns you to the home screen but saves your seat in this browser.
Use Join / rejoin room with the same code (prefilled for the last room). The
saved private token, not a display name, authenticates your seat. Use the same
browser profile and game URL; a different browser/origin cannot reclaim it.
The server must stay running. Room edits are not stored on disk and do not
survive a server restart. Leaving does not release a seat for another player.
In Testing Lab, the card editor's After use setting is separate from card text:
Automatic follows existing card rules; Keep card returns it to hand after use
(or queues its return when the hand is full); Discard after use consumes it.
This applies to normal, defense, modifier and completed field cards. A card on
the field stays there until its effect resolves; explicit forced discards and
sacrifices still remove cards. Standard Arena keeps its original rules.

VERSION 3.5 — JEREMIAH BOT TARGETING
Bots choose independently eliminable opponents for targeted plays, not
Jeremiah-linked players. A revived bot also avoids its own reviver. Forced
area attacks, random targeting, and retaliation still follow card rules.
If a reviver dies, linked dependents (including nested links) are eliminated.

V3.6 - SPECTATOR MODE
In the lobby click Spectate instead or Join as fighter to switch your role. The host can spectate and still add bots, start matches, and return everyone to the lobby. Two or more fighters are required; they can all be bots. Watch room on the join screen allows new spectators to join during a match. Rejoining in the same browser and URL restores the saved role; switch in the lobby to play next match. Spectators see public combat only and can edit the shared Testing Lab catalog, but cannot give themselves cards or take game actions. The room code and edits survive rematches and reconnects, not server restarts.
