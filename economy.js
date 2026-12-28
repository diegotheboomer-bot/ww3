/* Economy data. Power is a balance (made against used, in GW); money, oil and chips are stocks. All numbers are game values.
   make/use are per day; power and draw are GW. */
const BUILD = {
  dockyard: { name:'Shipyard', what:'Builds warships, submarines and sea drones.', cost:{m:150,c:5}, secs:20, draw:2 },
  steel: { name: 'Metal works', what: 'Produces metal. Trucks deliver it to factories in other provinces.', cost: { m: 90 }, secs: 16, draw: 1 },
  farm: { name: 'Farm', what: 'Produces 18 food per day to supply your troops.', cost: { m: 65 }, secs: 12, food: 18 },
  armorworks: { name: 'Tank plant', what: 'Build tanks, artillery and air defence.', cost: { m: 115, c: 4 }, secs: 15, draw: 2 },
  airworks: { name: 'Aircraft factory', what: 'Build aircraft and drones. Planes also need an airport.', cost: { m: 140, c: 8 }, secs: 18, draw: 2 },
  missileworks: { name: 'Missile factory', what: 'Produce missiles and one-way drones.', cost: { m: 125, c: 6 }, secs: 16, draw: 2 },
  hub: { name: 'Resource hub', what: 'Supplies 8 oil and 5 chips per day before regional bonuses.', cost: { m: 150 }, secs: 16, draw: 2, make: { o: 8, c: 5 } },
  solar: { name: 'Solar farm', what: 'Clean power. Burns nothing.', cost: { m: 70 }, secs: 9, power: 2 },
  gas: { name: 'Gas power plant', what: 'Solid power, but burns oil.', cost: { m: 95 }, secs: 12, power: 5, burn: 5 },
  nuclear: { name: 'Nuclear plant', what: 'Huge power. Slow to build.', cost: { m: 260, c: 20 }, secs: 32, power: 14 },
  oil: { name: 'Oil refinery', what: 'Makes oil. Double in oil regions.', cost: { m: 90 }, secs: 11, draw: 1, make: { o: 16 } },
  fab: { name: 'Chip factory', what: 'Makes chips. Double in chip regions.', cost: { m: 140 }, secs: 16, draw: 3, make: { c: 10 } },
  arms: { name: 'Barracks', what: 'Train infantry and anti-tank teams.', cost: { m: 120, c: 4 }, secs: 14, draw: 2 },
  base: { name: 'Missile base', what: '4 launchers. They reload in about 10 seconds.', cost: { m: 110, c: 8 }, secs: 13, draw: 1 },
  shield: { name: 'Air defence site', what: '6 interceptors that guard this area.', cost: { m: 110, c: 12 }, secs: 13, draw: 1 },
  data: { name: 'Data centre', what: 'Faster research and faster hacks.', cost: { m: 130, c: 14 }, secs: 15, draw: 3 },
  air: { name: 'Airport', what: 'Home for 12 aircraft. They take off, strike and rearm here.', cost: { m: 120, o: 10 }, secs: 14, draw: 1 },
  radar: { name: 'Radar station', what: 'Sees aircraft far out, so air defence and fighters react by themselves.', cost: { m: 90, c: 10 }, secs: 11, draw: 1 },
  space: { name: 'Launch site', what: 'Puts satellites into orbit that spot enemy armies.', cost: { m: 190, c: 24 }, secs: 22, draw: 2 }
};
for (const k in BUILD) Object.assign(BUILD[k], { id: k, n: 'U', m: { k: 'bld', j: k }, hp: 70 });
const RICH = { o: ['Houston', 'Calgary', 'Kazan', 'Omsk', 'Novosibirsk', 'Oslo', 'Harbin', 'Urumqi', 'Bucharest', 'Shiraz'], c: ['Taipei', 'Seoul', 'Tokyo', 'Los Angeles', 'Shanghai', 'Berlin'] };
const COST = { inf: { m: 22 }, at: { m: 30, c: 2 }, art: { m: 42, o: 6, c: 2 }, aa: { m: 46, c: 8 }, tank: { m: 58, o: 14, c: 4 }, ftr: { m: 62, o: 18, c: 11 }, bmb: { m: 68, o: 20, c: 10 }, drn: { m: 26, c: 5 }, car: { m: 56, o: 14, c: 6 }, aew: { m: 105, o: 24, c: 26 }, ship: { m: 150, o: 30, c: 16 }, sub: { m: 165, o: 22, c: 20 }, usv: { m: 34, o: 3, c: 6 } };
const SECS = { inf: 4, at: 5, art: 6, aa: 7, tank: 9, ftr: 9, bmb: 11, drn: 4, car: 9, aew: 16, ship: 24, sub: 26, usv: 6 };
const ARMS = { drone: { m: 11, c: 1 }, cruise: { m: 36, c: 7 }, ballistic: { m: 52, c: 9 }, hypersonic: { m: 76, c: 16 } };
