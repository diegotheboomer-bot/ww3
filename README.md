# Iron Meridian

A modern war strategy game that runs in the browser. Plain HTML, CSS and JavaScript, no build step.

```bash
npm start
```

Then open http://localhost:8123. How the code works, the rules and how to make new art: [AGENTS.md](AGENTS.md).

[Play Iron Meridian](https://diegotheboomer-bot.github.io/ww3/)

The campaign is fictional. It uses 112 playable countries and territories on the existing province map. Some countries are represented by a regional center. Each starts at peace with four infantry squads and no infrastructure.

- Select a city and use **+** to build. Barracks train infantry and anti-tank teams. Tank plants produce armor, artillery and air defense. Aircraft factories produce aircraft and drones. Planes need an airport. Missile factories build missiles and one-way drones.
- Shipyards build warships, submarines and sea drones. Each navy has its own real classes. A shipyard on the coast launches straight into the water; one built inland sends each hull to the coast by heavy trailer, slowly and at extra cost.
- Radar planes such as the E-3 Sentry fly a patrol, see far and help your fighters and air defence hit.
- Research equipment in **Tree**. Choose **Units** in a city with the right facility to queue production.
- Select an army and choose **Move**, **Attack** or **Route**. Tap waypoints and press **Set route**. Dragging onto a detected foreign stack asks before declaring war.
- At 1×, an east–west crossing of Türkiye takes roughly an hour. Orders advance while the game is running. Campaigns use a new save slot, leaving earlier saves and account records untouched.

## Credits and licences

- **Aircraft and truck drawings** in `art/` are traced from open FlightGear models under the GNU GPL: [FGMEMBERS](https://github.com/FGMEMBERS) (including the Rafale, Gripen and F-15), [F-35A](https://github.com/PaoloAmoroso/F-35A), [F-22A](https://github.com/racerretrocoder/Flightgear-F-22A-Raptor), [Typhoon](https://github.com/IAHM-COL/EF-Typhoon), [Su-57](https://github.com/ShFsn/Su-57). Check the GPL before you sell or relicense anything that uses them.
- **Ships, submarines, sea drones, radar planes, transports, newer vehicles and buildings** were shaped in code for this game from published sizes. Details are simplified.
- **Soldiers** use the public domain body from [MakeHuman](https://github.com/makehumancommunity/makehuman).
- **Map** contains modified Copernicus Sentinel data 2021, processed by [ESA WorldCover](https://esa-worldcover.org) (CC BY 4.0). Land colours and coast from [Natural Earth](https://www.naturalearthdata.com) (public domain). Height and sea depth from Terrain Tiles by Mapzen, on AWS.
