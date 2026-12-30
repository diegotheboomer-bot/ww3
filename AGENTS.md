# Iron Meridian: guide for coding agents

A browser strategy game in the genre of Call of War, set in a fictional modern war. The player leads one of 112 countries, all at peace at the start, takes land by walking on it, runs power, oil and chips, flies jets from airports, sails fleets, launches missiles and satellites, and hacks grids.

It is plain HTML, CSS and JavaScript. No framework, no bundler, no build step, no runtime dependencies. Keep it that way unless the owner asks for a change.

## Commands

```bash
npm start            # web server on http://localhost:8123 (opening index.html as a file does not work: it fetches geo.json)
npm run check        # syntax check of every .js file
npm run sim          # whole computer wars without a screen: node tests/sim.js [wars] [minutes]
npm run ui           # clicks through the page in Chromium: node tests/ui.js [countries phone tablet saving ending air]
npm test             # all three
```

`npm run ui` needs Playwright once: `npm install && npx playwright install chromium`. Set `CHROMIUM=/path/to/chrome` to use a browser that is already installed. Screenshots land in `tests/out/`.

After any change run `check`. After a change to rules, units, economy or computer players run `sim`. After a change to the page run the matching `ui` tests **and look at the screenshots**. Fix what is wrong before calling it done.

## Files

Scripts are classic scripts that share one global scope. They load in this order in `index.html`, and the order matters:

| File | What it holds |
|---|---|
| `units.js` | Units (`TREE`, `UNIT`), country types (`TYPE`), countries (`LAND`), runway, stealth and FPV lists |
| `economy.js` | Buildings (`BUILD`), prices, build times, starting buildings (`PLANTS`), starting armies (`START`), starting missiles (`STOCK`) |
| `combat.js` | Fight rules (`CLASS`, `STRIKE`, `TACTIC`, `Combat`), who beats whom (`BEATS`, `FEARS`). Pure functions |
| `sprites.js` | Loads the drawings in `art/`, smoke and explosions |
| `fx.js` | Map effects, drawing only: afterburners, contrails, flares, bomb runs, targeting camera, order arrows, cyber attacks. Knows nothing about the rules; `app.js` calls it |
| `scene.js` | Painted battle backdrops, drawn in code |
| `battle.js` | `BattleView`: draws one fight from the side |
| `world.js` | `World`: map zones, armies, routes, battles, economy, missiles, hacks, computer players, save and restore |
| `air.js` | Adds to `World`: airports, sorties, dogfights, radar, air defence, trucks, FPV drones, nets, satellites, fog of war |
| `app.js` | Everything on screen: map, tokens, controls, panels, tree, start screens, account, main loop |

Styles load as `style.css` (base and variables), `pages.css` (panels, tree, phone layout), then `app.css` (newest rules, wins). Put new rules in `app.css`.

Data: `geo.json` (coast, 161 provinces, 600 zones, borders that follow real country borders), `base.jpg` (whole map), `map/<x>-<y>.webp` (30 sharp tiles, x 0 to 9, y 0 to 2), `art/` (SVG drawings).

**The one rule of the architecture:** `world.js`, `air.js`, `combat.js`, `economy.js` and `units.js` never touch the page. `tests/sim.js` runs them in Node with no browser. They tell the screen about things with `W.on(type, data)`; `app.js` handles those events in its one `W.on = (t, x) => {...}`. New events must be sent this way.

Because all files share one scope, a top-level `const` name must be unique across every file. Taken single letters include `J H M G D X S` (in `units.js`). `app.js` is wrapped in a block, so its names are private.

Lines are long and dense. Match that style, keep the short comments that say *why*, and do not reformat files you are not changing: it would hide the real change.

## Units of measure

- Map: 5000 x 1587 map units, Mercator, longitude -133 to 150, latitude 4 to 68. `W.ll(x, y)` gives longitude and latitude, `W.km(...)` real distance.
- Time: `W.t` in seconds. `DAY = 40` seconds is one game day. The game steps in at most 0.05 s: `W.tick(.05)`.
- Money, oil and chips are stocks and the rates are per day. Power is a balance in GW, made against used. Short power slows factories.

## Game rules as built

**Countries.** All 112 live in `LAND`; each starts at peace and wars are declared one against one (`W.declare`). The nine with a unit list of their own: `U` United States, `E` Europe, `K` United Kingdom, `J` Japan, `T` Türkiye are bloc `W`. `R` Russia, `C` China, `P` Iran, `I` India are bloc `O`. `N` is neutral. Blocs live in `BLOC` and change when a beaten country becomes an ally. Use `foe(a, b)` and `pal(a, b)`, never compare blocs by hand.

**Types.** Each country has a type `a`, `b` or `c`, which decides the units it can ever build and gives three perks. Types are shown **only as a symbol**: no name, no flag, no label like "communist". Types hold these unit rows: `a` = U and E, `b` = R and C, `c` = M (mixed buyers).

**Land.** A province has zones. An army that walks over an empty enemy zone takes it at once. A zone with enemy troops in it stays theirs until they are beaten. Taking the city zone takes the buildings. Land with no link to a city is cut off and its armies run dry after 18 seconds.

**Battles.** One round of fire every 1.25 s. A side breaks at 30% strength. Push beats Flank beats Dig in beats Push, +30% damage. Each extra direction of attack +20%. Mountains and cities protect the defender.

**Navy.** Fleets belong to a country, not to a type: `NAVY` in `units.js` holds real ships for U, E, K, J, R, C, P, I and T, and `LAND[s].navy` / `BUYS` say whose yards a smaller country buys from (an approximation). Never give one navy another navy's ships. Three branches: Warships, Submarines, Sea drones. `slot(s, id)`, `rowsOf(s, branch)` and `roster(s)` cover land units and fleets together; use them instead of `KIN` and `SLOT`.
- Speed comes from the ship's real top speed in knots, and a fleet sails as fast as its slowest ship. Ships and submarines form separate fleets (`W.same`).
- A shipyard (`dockyard`) on the coast (`W.port`) launches into the water. One built inland needs a harbour (`W.harbour`) and sends each hull there on a slow trailer (`W.haul`, convoy kind `ship`, 6 map units per second). `W.cost(u, s, p)` adds the haul fee when `p` has no coast. Lose the trailer and the ship is lost.
- Ships shoot down aircraft near them (`sam`), shell enemy troops on the coast by themselves (`guns`), and those with `land` launch cruise missiles. Submarines stay hidden until a ship or sub hunter is close (`hide`, lower is quieter; `asw`). Sea drones with `ram` are used up when they hit.
- `STRAITS` in `world.js` opens the real straits and canals that the map grid closes. Where one crosses land, an enemy of the owner cannot pass. `W.ocean(x, y)` is true on water linked to the Atlantic; the Caspian is not. The map does not wrap, so ships cannot cross the Pacific edge.

**Radar planes.** Class `aew`, unarmed, live in airports. On a patrol (`cap`) they stay 200 s, see as far as `eye` map units, and fighters and air defence of their side inside that circle hit 20% more often (`linked` in `air.js`). Types with `deep` find stealth aircraft at 75% of the normal range. Fighters and air defence should hunt them.

**Province panel.** Your own province has three fixed tabs: Overview (metal, plots, power, zones, jobs in progress, buildings with upgrades), Build (Factories, Economy, Power, Defence) and Produce (sectors: Infantry, Tanks, Artillery, Air defence, Air, Ships, Drones, Missiles). Units you cannot make yet sit under "Not available yet" with the reason and one button that leads to the fix. State: `provinceTab` (Home/Produce/Construct) and `sector` in `app.js`; styles start with `.pv` in `app.css`. Keep it to plain rows, one button style and one accent colour (`--acc`).

**Armies.** Tap an army: Send, Attack, Attach (march to where another army is going and merge there, `W.attach`), Route, Split, Stop. Each battle survived gives experience (`a.xp`, saved): rank 2 at 2, rank 3 at 5, +10% fire per rank (`W.rank`, used in `mods`). Health on cards is what is left of the strongest the army has been in this session (`health` in `app.js`, not saved). The Troops tab lists every army with place, health and arrival time.

**Winning.** Each country has a will of 100: capital 44, other home cities 56, army losses up to 25, blackout up to 19 (`WILL`). At 0 it surrenders and the player picks annex or ally. No enemies left means victory.

**Buildings.** 6 slots in a city, 3 in other provinces (`W.slots`). A building works when `made >= 1` and `hp >= 40` (`W.live`). Never put more buildings in a province than it has slots: `W.bpos` has exactly 6 positions and will throw.

**Air.** Aircraft that need a runway (`winged(u)`) live inside an airport (`b.w` = ready, `b.r` = rearming, 12 places) and never inside an army. Helicopters and small drones do travel with armies. New aircraft drive from the factory to an airport by truck. Jobs in `W.sortie(side, field, mix, job, target)`: `strike`, `cap` (patrol), `drop` (supply), `ferry` (move base). Radar makes air defence and fighters react by themselves; stealth is seen at half range.

**Trucks, drones, nets.** Trucks carry oil, chips and new aircraft. FPV teams hunt them and hit 60% of the time, 10% where the province has nets.

**Satellites.** From a launch site, at most 3 per country, 320 seconds each. They reveal armies and add 20% to air strikes below them.

**Cyber.** Odds in `hackOdds`: 65%, minus 18% per alert level of the target, minus 45% if it hardened its networks. One hack every 26 s. Keep it from becoming overpowered.

**Computer players.** `think` moves armies, `raid` fires missiles, `invest` builds and buys, `hackAI` hacks (all `world.js`), `W.plan` runs aircraft (`air.js`). They play by the same prices as the player, but they are **not** limited by fog of war yet.

## Saving

- `localStorage['iron-meridian']`: account level and record. `localStorage['iron-meridian-war']`: the running war, written every 10 seconds, when the page is hidden and when it closes.
- The save format is `W.save()` / `W.restore()` with `v: 9`. If you change its shape, raise the number everywhere it is checked (`grep "v === 9\|v: 9"` in `app.js` and `world.js`), or old saves will break the game. `tests/sim.js` checks that a save loads back the same.
- `restore` expects a fresh world: call `W.reset()`, `W.load(D)`, then `W.restore(d)`.
- `window.claude` is only there when the game runs as a Claude artifact; it syncs the account for signed-in players. Every use must keep working when it is missing.

## Common jobs

**Add a unit.** Add a row to the right branch in `TREE` (`units.js`); the columns are explained at the top of the file. Classes: `inf at tank art aa ftr bmb drn owa msl car aew ship sub usv`. Every branch runs from the weakest to the best, at least four steps (three for a few sea drone rows). In rows U, E, R and C the branch sorts itself by quality, row M keeps the written order and may name a shared unit by its id. Optional: `GRADE` for quality 1 to 1.35, `STEALTH`, `RUNWAY`, `HEAVY`, `FPV`, `HUNT`, and `READY` in `world.js` for units known from the start. To borrow another unit's drawing give `{ art: 'otherId' }` as the last column. Then add its drawings.

**Drawings a unit needs** (`art/<id>-<view>.svg`):

| View | Meaning | Needed by |
|---|---|---|
| `s` | side, nose to the right | everything except the arrow-shaped one-way drones |
| `t` | from above, nose to the right | everything on the map; missiles only use `s` |
| `b` | squad of soldiers | foot infantry; also add the id to `SQUAD` in `sprites.js` |
| `p` | line drawing, one colour | the "Drawing" tab in the tree |

**Add a building.** `BUILD` and `GROUP`, starting places in `PLANTS`, drawings `<id>-s` and `<id>-t`, and let `invest` build it.

**Add a panel or a mode.** A `data-go` button in `#dock`, an HTML builder like `cyberH()`, then hook it into `open` and `sheet` in `app.js`. Panels redraw about five times a second through `put()`, which only patches what changed, so build HTML from state and never keep state in the page.

**Balance.** Run at least 20 wars: open four terminals or run `node tests/sim.js 5` four times at once. Aim for the West holding 40 to 60% on average. Single wars swing between 20 and 85%, so a few wars prove nothing. The last measured average was about 48% over 24 wars.

**Change the map.** Edit `tools/map/provinces.json` (name, longitude, latitude, owner, `city`), then:

```bash
pip install numpy scipy pillow
python3 tools/map/coast.py     # about 40 s, writes geo3.json
python3 tools/map/zones.py     # writes geo.json
```

This rebuilds the current `geo.json` exactly when nothing is edited. Province shapes follow real country borders from Natural Earth (`countries-10m.json`): `zones.py` gives each real country without a province on the list a neutral province at its capital (`new_countries.json`, added to `REGIONS` in `units.js`, flags from flag-icons as SVG). The map only covers latitude 4° to 68° N. City names are used as keys in `PLANTS`, `START`, `RICH` and `cap`, so rename there too. Changing zones breaks saved wars: raise the save number. `tools/map/satellite/` holds the five scripts that made the satellite picture; they download many gigabytes of open data and are not needed for normal work. They need the Natural Earth raster `NE2_HR_LC_SR_W_DR` in `satellite/ne/` and empty `sat1/`, `sat/` and `dem/` folders, and run inside `satellite/`.

## Art: the most important quality rule

The owner's benchmark is `art/f22-s.svg` and `art/f22-t.svg`. A set of simple hand-drawn SVGs was rejected as "clipart" and "low detail". **Never hand-write SVG shapes for units, vehicles or buildings.** Every drawing is made from a real 3D shape: lit, shadowed, reduced to a few flat colours and traced.

```bash
pip install numpy opencv-python pillow        # and a C compiler
cd tools/art
python3 import_ac.py f22 path/to/F-22.ac "pilot|bomb|bay" "#6d767c,#5f686e" 0.6   # FlightGear model in; skip parts, paint, strength
python3 scene.py radar                        # or build a shape in code with the Sc kit
python3 draw.py f22 stp                       # writes out/f22-s.svg, -t.svg, -p.svg
```

- Look at the result next to the F-22 on a grey-green background before copying it to `art/`. Check for missing panels, stray wheels, pilots and holes.
- `craft.py` holds a second kit for shapes made from published sizes: smooth bodies (`loft`), real wing sections, hinges and panel lines, camouflage. Its parts are in `craft_jets.py` (jets), `craft_big.py` (transports, radar planes), `craft_drones.py`, `craft_ships.py` (ships, submarines, sea drones), `craft_land.py` (vehicles, guns) and `craft_build.py` (buildings, all seen from the same corner). `python3 craft.py e3,burke3 && python3 draw.py e3,burke3 stp`. `meta.json` says how big each kind is drawn.
- On Windows `draw.py` needs its small C part compiled by hand once: `python -m ziglang cc -O3 -shared -o ras.so ras.c`.
- `K=8 python3 draw.py ...` sets the number of colours. More colours means more detail and bigger files. Aim for under about 60 KB a file.
- Open aircraft models: the FGMEMBERS mirrors on GitHub. They are GPL. Add every new source to the credits in `index.html` and `README.md`.
- Branch symbols (`GL` in `app.js`) are smooth curves traced from the unit drawings: `node tools/art/glyphs/render.js` then `python3 tools/art/glyphs/trace.py` (needs `pip install potracer`), paste `gl.json` into `GL`.
- `reference/` holds the older Blender and Node scripts that made the soldiers, ground vehicles and the jets without a free model. They are kept to show how, and **do not run as they are**: they need Blender's `bpy`, the model folders and some helper files that are not here.
- Real shapes only. If a shape is a stand-in, say so. Known stand-ins: Su-30, Su-35, J-16 and Su-34 share the Su-27 body, Ka-52 uses the Ka-50 body, the T-90S uses the T-72B3 drawing, mixed-buyer squads use the European ones. J-20, J-35, J-10C, JH-7, H-6K, Tu-160, Z-10, Y-20, Jaguar, the transports, radar planes, ships, submarines, sea drones and the newer vehicles and drones were shaped by hand from published sizes, so fine details are simplified. Borrowed drawings: M109A6 uses the M109A7, H-6N the H-6K, C-130H the C-130J, SOM the Taurus, and Tareq and Sindhughosh the Kilo.

## Design direction

Decisions the owner has already made. Do not undo them.

- Modern, realistic, a serious war mood. An app, not a presentation: matte field console (olive-black panels, no glass, no glossy gradients), see "War room look" below, detailed borders, smooth movement.
- Mostly 2D. No 3D engine, no live 3D renders.
- Zoomed out shows only symbols, zoomed in shows the models (`NEAR` in `app.js`).
- Army symbols: the branch silhouette on a blue tile (red for enemies, bronze for neutral) with the troop count in a white bubble on the corner. The owner tried a flat tag and asked to keep this one. Zooming between symbol and model fades (.35 s), never pops. The reach circle stays faint.
- Controls stay easy: tap an army, press Send (or Attack, Attach, Route), then tap the map. Pressing an order shrinks the panel to a slim bar at the top (`#sheet.cmd`, `.cmdbar`) so the whole map is free. No dragging armies: the owner asked for moves only after pressing a button. Split opens a picker to choose how many of each unit go, then you tap where the new group goes (`W.splitBy`). Armies move in smooth paths, not zig-zags.
- Always show how a fight works: odds, tactics, what a unit is strong against and what it should fear.
- The tree shows only what the country can build as open. Other types' branches stay visible but locked.
- Start flow: account level, Join new game, the WW3 world, pick a country with its type symbol and benefits.
- Radar is calm: a clean ring, the sweep only in Air mode.
- Different from Call of War, and faster. Do not copy its art, names or text.
- Real names, years, weapons and ranges from public sources, rounded. Never invent a figure and present it as real; game values are marked as game values.

Interface rules: works at 390, 768 and 1360 px wide with no sideways scrolling, touch targets at least 44 px, text at least 13 px, respects `prefers-reduced-motion` (`calm` in `app.js`), and `esc()` around any text that could come from outside. Words on screen are short and plain.

## Known limits and good next steps

- No sound or music.
- Computer players see through the fog of war.
- Single player only. The WW3 card is the only world.
- Account sync inside Claude and speed on a real phone are untested. Speed was only measured on a machine without a graphics card.
- Naval, transport and radar plane figures come from public sources, but some years and numbers disagree between sources; ships still planned or in testing are marked `proto` and shown as such. Strength, health and radar bars are game values.
- Unit figures are rounded and not all checked one by one. Iran uses the Russian unit list as an approximation.
- Border detail is made to look natural and is not surveyed.

## Working agreement

- Be concise and honest. Say what was not tested. If another way is better, say so.
- Do not over-engineer: no framework, build step or library without asking.
- Small, focused commits with a clear message. Do not commit `node_modules`, `tests/out`, or model files.
- This repository is public. Never commit keys, tokens or personal details.
- The Claude artifact version of the game is a separate copy. Pushing here does not update it.
- Flags are bundled into `flags.js` by `python3 tools/flags/bundle.py` (the game reads `FLAG`); rerun it after adding a file in `flags/`.
- `index.html` links scripts and styles with `?v=` so phones and GitHub Pages load new files: bump it on every release (`V=$(date +%y%m%d%H%M); sed -i -E "s/((src|href)=\"[a-z]+\.(js|css))(\?v=[0-9]+)?\"/\1?v=$V\"/g" index.html`).
- GitHub Pages (https://diegotheboomer-bot.github.io/ww3/) serves the `gh-pages` branch. After pushing `main`, run `git push origin main:gh-pages`.
- Map tiles are restyled when they load (`mapStyle` in `app.js`): water flattened to one blue, land desaturated and stepped into tones, for a map look over the satellite data. Every one of your moving armies shows the full route arrow, not only the selected one.
- Convoys (`W.cars`: metal, oil+chips, aircraft deliveries) drive at 16 map units per second (`drive` in `air.js`) and show as tokens (`truckToken`: side-view truck on a relation-coloured tile; the body shows the cargo: box with a chip for chips, ingots for metal, tank for oil, plane on a flatbed; paths in `TRUCKS`). Tap one for the convoy panel (`convoyH`): load, from → to, arrival, route arrow, send nearest army to escort or intercept (`data-hunt`), and how metal, chips and oil move. Enemy armies touching a convoy, air strikes and FPV teams destroy it.
- Tree pages (`CATS` in `app.js`): Infantry, Vehicles (armour, artillery, air defence), Air (fighters, strike, transport, radar planes), Navy (warships, submarines, sea drones), Drones & missiles. Each page shows its branches as separate rows with straight wires (label → spine → rows, no crossing). Every design shows its picture: researched bright, ready to research half-bright, locked dark.
- Corners: radii were cut to about 55% (min 5 px) at the owner's request ("too curved"). Keep new radii at 4 to 10 px; only count bubbles, dots and the speed knob stay round.
- Army panel: header, one total HP bar in hit points (not %), the orders, then the stack as small chips each with its own HP bar. No scrolling. Tapping the map with no order pressed only closes it. Far tokens: the model is absolutely positioned so the symbol sits on the army point (route lines start there).

## Recent UI features (read before changing the UI)
- Dock: Troops, Cities, Cyber, Power, Info, Tree. Cities (`citiesH` in `app.js`, mode `cities`) lists your cities. It uses the same rows and buttons as the province panel (`.pv`, `.ctC`). Each city has the name (opens the province), a locate pin (`data-locate`), its construction and production jobs with timer bars, a ✕ that cancels the current unit (`data-unq` → `W.cancel`), and Build and Produce shortcuts (`data-city-tab="i,Tab"`). The research in progress sits on top with its timer, or a button to the tree.
- Timers use `mmss()`. The research time left comes from `researchLeft()`, which measures the real rate of `R.wt`. The tree's node in research shows it as well.
- Don't use the class name `.job`, which pages.css already uses for the factory page.
- Army panel: one HP bar, orders, and stack chips with a segmented HP bar (see above).
- Tree: 5 category pages (`CATS`), straight wires, every design shown, dimmed until researched.
- Order mode: the panel becomes a slim top bar (`#sheet.cmd`).
- Corners are cut to 4 to 10 px.
- Releases: bump `?v=` in index.html, push main, then `git push origin main:gh-pages` (Pages serves gh-pages).
- Tree tiers (`tierOf`, `chevs` in `app.js`): fighters are labelled by real generation (4th, 4.5, 5th: stealth = 5th, in service from 2000 = 4.5) with a level inside that generation; other branches use "Tier N" by position in the line. Ships that are planned or in testing say so instead. The same gold chevron badge marks the level everywhere (1 to 3 chevrons, a number above 3). The detail panel explains the tier in plain words for new players. There are no 6th-gen units because none is in service.
- Research lines (`LINES` in `units.js`, names in `LINE`): each branch is split into lines of the same job (for example Multirole and Air superiority; Ground attack, Attack helicopters and Strategic bombers), ordered weakest to strongest from real-world standing, and researched in order. Each line's name shows above its row in the tree. Every type's lines hold exactly the units its nations have in `TREE`: `tests/sim.js` checks that. Type `c` also borrows exported designs, so its lines hold its own units plus some from the other lists. Fleets have one line per branch. Every line name needs a text in `LJOB` (`app.js`). Unit numbers (balance) still need a pass.
- Tree tiers (`tierOf`, `chevs` in `app.js`): fighters are labelled by real generation (4th, 4.5, 5th: stealth = 5th, in service from 2000 = 4.5) with a level inside that generation; other branches use "Tier N" by position in the row. The same gold chevron badge marks the level everywhere (1 to 3 chevrons, a number above 3). The detail panel explains the tier in plain words for new players. There are no 6th-gen units because none is in service.
- Research lines (`LINES` in `units.js`, names in `LINE`): each branch is split into lines of the same job (for example Multirole and Air superiority; Ground attack, Attack helicopters and Strategic bombers), ordered weakest to strongest from real-world standing, and researched in order. Each line's name shows above its row in the tree. Every type's lines hold exactly the units its nations had before; check that when editing. Unit numbers (balance) still need a pass.
- Tier badge (`chevs`): gold chevrons stacked with no box around them, one per step along the line (grows left to right; a number above 3). The detail panel's tier card shows the line name, "Nth gen · Level N" or "Tier N", what the line does (`LJOB`), the step in the line (entry, step k of n, top of the line), then two boxes: Beats (green) and Countered by (red) from `BEATS` and `FEARS`.
- Unit panel on phones: full height, small picture, role line and tier on one row, bars in two columns, so role, counters and the button show without scrolling. `#rs` (cost and button) stays solid at the bottom.

## Pace and balance (owner's decision: about 5x real life, a war lasts 5 to 7 days, later on an online server)
- `DAY = 17280` s (a game day is 4.8 real hours). Movement: `MARCH_KM_S = 1000/3600`, so a tank crosses France in about an hour; `tests/sim.js` expects Türkiye in 85 to 110 minutes.
- Research (`W.rsecs`, `RMIN` in world.js): the first design of a line takes 5 min (infantry) to 100 min (submarines), growing 65% a step, capped at 6 hours. Prices (`W.fee`) grow 1.7x a step, so top designs come late. Nobody starts with anything researched.
- Cross-line needs (`NEEDS` in units.js → `SLOT[k][id].also`): for example the first Air superiority, Close support or bomber design needs the first Multirole fighter; Main battle tanks need the first IFV; Cruise needs Ballistic. `W.canResearch` checks it.
- Production (`PMIN` in `W.secs`): 10 min infantry to 4.5 h submarines, 20% longer a step. Buildings take `BUILD.secs * 360` seconds.
- HP and damage: battles use the old values; the screen shows them x`HPX` (50). A fighter shows about 1,000 HP and 250 damage to planes, a big cargo plane about 4,000. Per-unit toughness `HX` and punch `AX` in units.js (A-10 1.8x HP, stealth jets 0.85x).
- Save format v10. Still to do: battle rounds, hacks, satellites, supply timers and the computer players' pace are on the old short-war clock; the sim only runs short wars. A server will be needed for wars that last days.
- Tree layout follows requirements: a design's column is its depth (longest chain of line steps and cross-line needs, `dep` in `lanes`). Lines that need another line start further right, and a dashed gold elbow (solid blue once met) runs from the needed design to them. Phones: smaller nodes; double-tap zoom is off (`touch-action:manipulation`), pinch still works.
- Map scale: aircraft are drawn smaller (`SIZE`, `z` in app.js) and army/ship models at 68% (`.im` scale in app.css). Aircraft fly on the long-war clock (`fast` in air.js, km/s: jets 1.25, drones 0.4), with fuel 3e4 s and patrols 1 h (radar planes 4 h). Still on the short clock: airport rearm and building repair.
- Combat targeting and mission kills (`SIG`, `MK` in combat.js): fire is shared by how well a shot hurts the target (atk²), its signature (size/heat/radar: tanks 3, ships 5, subs 0.6) and the square root of its count, not by HP, so cheap filler no longer soaks hits. A group below 60% health fires at half strength ("half fire" in the army panel). Ideas the owner raised and parked, in this order: trackable strikes with offline stances (with the server), directional arcs replacing the +20% per direction, datalink caps on stacks.
- Missiles fly at real speed on the 5x clock (`dur` in `W.strike`): a Tomahawk from Ottawa to Washington takes about 16 min, a hypersonic one a few minutes. Impacts already explode (`impact` → `bursts`, `Sprites.boom`). The incoming warning names the missile, the time to impact and that air defence can stop it.
- Computer players on the long clock (`AIK` in world.js, `think`): up to a third of idle armies march at once, targets within 600 map units (950 after a game day), capitals safe for half a game day. Every country starts with only its capital guard, so attacks wait until factories make troops (hours).
- Toasts (`toast(text, tone, ms, asset, kicker)`): icon tile, small-caps kicker (Done/Alert/Update or a custom one like "Research complete", "Unit ready"), and a bar that runs down with the time left. `made` now tells the player a unit is ready.
- First steps checklist (`guide()` in app.js, `#guide` in app.css): 5 steps that tick off from game state (research, factory, power plant, produce, declare war), with a button to the next screen; hides while a panel or battle is open, ✕ dismisses it. Replaces the old one-line `.first` hint.
- Research timer: the tree node and the detail panel show time left (`researchLeft`, `mmss`), updated live. Produce rows add the tier when two designs share a name (two "Rifle squad"s).
- Power: building past your power shows a "Not enough power" alert naming the plants; the top chip says "build a power plant".
- Building repair takes about 2 hours from 0 to 70 HP (was 78 s), so air raids on factories matter.

## War room look (UI and 2D design)

- Colours live in one `:root` block near the end of `app.css` ("field console"). Yellow `--acc` = you can press it or it is chosen. Red `--war` = war and nothing else. Blue = yours. `body.atwar` turns the header edge and panel tops red.
- Map: `mapStyle` paints two looks from the same picture, `night` (default) and `day`; the moon button by the zoom switches, remembered in `localStorage` `iron-meridian-map`. Only the painted copy of a tile is kept in memory.
- `tint(o)` decides country colour: you blue, anyone at war with you red, friends green, the rest uncoloured. Countries fighting somebody else only get red stripes.
- City lights (`lights`, `lit`) go out while `fx.grid` runs: the capital and about 3 in 10 cities. It is a picture of the 30% rule, not a rule.
- Order arrows (`Fx.axis`): blue = move, red = attack, dashed = not ordered yet, bars across it = travel time.
- Afterburners: `Fx.AB` lists only jets that really have one, with nozzle positions read off the top drawings. A new jet with an afterburner needs a line there. On for take-off, scrambles, a missile on the tail and 14 s after bombs. Low flyers, propeller aircraft and helicopters leave no contrail (`LOW`, `jet`).
- Bomb runs (`Fx.strike`, called on `bombed`): `STICK` bombers drop a long stick, `GUN` aircraft strafe, helicopters fire rockets, the rest drop guided bombs. The damage already happened in the world; the picture lands 1 to 3 s later. Your own strikes open the targeting camera (`#pod`), tap it to go there. Fall times and bomb counts are for looks, not real figures.
- Cyber: side panel, so the attack stays visible. `net(s)` draws the target from its real cities; `Fx.hack` runs the line on the map. Result text waits `Fx.HOP` seconds.
- Airborne aircraft are drawn about twice as large as parked ones when zoomed in, so flames and bombs can be seen.
- Everything respects `prefers-reduced-motion`. Screenshots: `docs/war-room/`.
- Title screen: `backdrop()` paints the night map, city lights and F-22s from the real unit drawing with `Fx.flame`; your record and the buttons sit in one strip along the bottom. Styles are at the end of `app.css`.
