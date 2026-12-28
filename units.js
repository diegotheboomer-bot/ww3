/* Unit data. Row: id, class, name, year in service, speed or reach, main weapon, role line, model spec, strike data.
   Figures are published open-source values, rounded; several are estimates or maker claims (see the note on the tree screen). */
const BRANCHES = ['Infantry', 'Armour', 'Artillery', 'Air defence', 'Fighters', 'Strike aircraft', 'Drones', 'Missiles', 'Transport'];
const NATIONS = {
  U: { name: 'United States', short: 'USA', mark: 'us', dust: '#a08a64', pat: 2, gnd: ['#a48b62', '#8c744d', '#a48b62'], air: ['#7f898f', '#6b757c', '#969fa5'], kit: ['#8b8060', '#66624a', '#4f4531'] },
  E: { name: 'France', short: 'Europe', mark: 'eu', dust: '#77684a', gnd: ['#4b5a39', '#54422e', '#22251f'], air: ['#848f96', '#78838a', '#9aa4aa'], kit: ['#5f6743', '#3f452d', '#4e3f2c'] },
  R: { name: 'Russia', short: 'Russia', mark: 'ru', dust: '#6f6148', gnd: ['#465232', '#8d7c52', '#23261f'], air: ['#66798a', '#465a6b', '#93abba'], kit: ['#545c3a', '#383f28', '#6b5c40'] },
  C: { name: 'China', short: 'China', mark: 'cn', dust: '#85764f', pat: 1, gnd: ['#5c6b41', '#a08f60', '#333c28'], air: ['#717c84', '#5f6a72', '#929da4'], kit: ['#6d6f4b', '#8a7d56', '#3c4229'] },
  N: { name: 'Neutral', short: 'Neutral' }
};
const J = (j, o) => ({ k: 'air', j, ...o }), H = (j, o) => ({ k: 'heli', j, ...o }), M = o => ({ k: 'inf', ...o }), G = (b, o) => ({ k: 'gnd', b, ...o }), D = (j, o) => ({ k: 'drone', j, ...o }), X = (j, o) => ({ k: 'missile', j, ...o });
/* strike: km range, km/h, kind */
const S = (km, v, kind) => ({ km, v, kind });
const TREE = {
  U: [
    [['usrifle', 'inf', 'Rifle squad', 1994, 'On foot', 'M4A1 carbine, M249', 'Takes and holds ground', M({ gun: 'm4' })],
     ['javelin', 'at', 'Javelin team', 1996, 'On foot', 'FGM-148 missile, 2.5 to 4 km', 'Hits tanks from above, fire and forget', M({ gun: 'jav' })],
     ['stryker', 'inf', 'Stryker infantry', 2002, '97 km/h', '12.7 mm M2 machine gun', 'Infantry that arrives fast', G('w8', { L: 7, W: 2.7, H: 1.9, top: 'rws' })],
     ['ussof', 'at', 'FPV drone team', 2024, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' })]],
    [['m1a1', 'tank', 'M1A1 Abrams', 1985, '67 km/h', '120 mm M256', 'Cold War heavyweight', G('mbt', { t: 'abrams' })],
     ['bradley', 'tank', 'M2A3 Bradley', 2000, '61 km/h', '25 mm M242, TOW missiles', 'Carries infantry and kills armour', G('ifv', { L: 6.5, W: 3.2, H: 1.9, tow: 1 })],
     ['sepv3', 'tank', 'M1A2 SEPv3 Abrams', 2020, '67 km/h', '120 mm M256', 'Current US main battle tank', G('mbt', { t: 'abrams', rws: 1, era: 1 })]],
    [['m777', 'art', 'M777 howitzer', 2005, 'Towed', '155 mm, 24 to 40 km', 'Light enough for a helicopter', G('tow', {})],
     ['himars', 'art', 'M142 HIMARS', 2005, '85 km/h', '6 GMLRS rockets, 70+ km', 'Shoot, then leave before they answer', G('t6', { L: 7, top: 'pod', arm: 1 })],
     ['m109a7', 'art', 'M109A7 Paladin', 2015, '61 km/h', '155 mm M284', 'Tracked gun that keeps up with tanks', G('spg', { L: 6.8 })]],
    [['thaad', 'aa', 'THAAD', 2008, 'Truck', '8 interceptors, about 200 km', 'Stops ballistic missiles very high up', G('t8', { L: 12, top: 'cans', n: 8, ang: .5, long: 6.2 }), { abm: 2 }],
     ['patriot', 'aa', 'Patriot PAC-3 MSE', 2016, 'Truck', 'Hit-to-kill interceptors', 'The main Western missile shield', G('t8', { L: 11, top: 'boxes', ang: .65 }), { abm: 2 }],
     ['mshorad', 'aa', 'Sgt Stout M-SHORAD', 2021, '97 km/h', '30 mm gun, Stinger missiles', 'Shoots drones and helicopters on the move', G('w8', { L: 7, W: 2.7, H: 1.9, top: 'shorad' })]],
    [['f16', 'ftr', 'F-16C Fighting Falcon', 1984, 'Mach 2', '20 mm M61, AMRAAM', 'Cheap, quick and everywhere', J('f16')],
     ['f22', 'ftr', 'F-22A Raptor', 2005, 'Mach 2 class, supercruise', '6 AMRAAM, 2 Sidewinder inside', 'Stealth air superiority', J('f22', { paint: ['#7e8a92', '#69757d', '#8f9aa1'] })],
     ['f35', 'ftr', 'F-35A Lightning II', 2016, 'Mach 1.6', '4 AMRAAM inside, 25 mm gun', 'Stealth multirole with superb sensors', J('f35', { paint: ['#6d767c', '#666f75', '#737c82'] })],
     ['f15ex', 'ftr', 'F-15EX Eagle II', 2024, 'Mach 2.5 class', 'Up to 12 AMRAAM', 'The missile truck', J('f15', { paint: ['#626b72', '#596269', '#6d767d'] })]],
    [['b1b', 'bmb', 'B-1B Lancer', 1986, 'Mach 1.2', '34 t of bombs inside', 'Biggest bomb load in the US fleet', J('b1', { paint: ['#5c6469', '#545c61', '#666e73'] })],
     ['b2', 'bmb', 'B-2A Spirit', 1997, 'High subsonic', '18 t of bombs inside', 'Flying wing that radar struggles to see', J('b2', { paint: ['#4d555b', '#495157', '#555d63'] })],
     ['a10', 'bmb', 'A-10C Thunderbolt II', 2007, '680 km/h', '30 mm GAU-8, Maverick', 'Slow, tough tank killer', J('a10')],
     ['ah64', 'bmb', 'AH-64E Apache', 2013, '279 km/h', '30 mm M230, Hellfire', 'Hides low, hits hard', H('ah64', { paint: ['#5b5e4c', '#54574a', '#5b5e4c'] })]],
    [['mq9', 'drn', 'MQ-9A Reaper', 2007, '370 km/h', 'Hellfire, 227 kg bombs', 'Watches for a day, then strikes', D('mq9')],
     ['switch', 'drn', 'Switchblade 600', 2021, '40+ km reach', 'Anti-armour warhead', 'Loiters, then dives on a tank', D('switch', { paint: ['#4d5157', '#474b51', '#4d5157'] })],
     ['lucas', 'owa', 'LUCAS', 2025, '180 km/h', 'About 20 kg warhead', 'Low-cost one-way drone. Send many', D('shahed', { L: 3, paint: ['#a9adab', '#a1a5a3', '#a9adab'] }), S(1000, 180, 'drone')]],
    [['atacms', 'msl', 'ATACMS', 1991, 'About Mach 3', 'Unitary or cluster warhead', 'Short-range ballistic missile fired by HIMARS', X('srbm', { L: 4, r: .305 }), S(300, 3700, 'ballistic')],
     ['jassm', 'msl', 'AGM-158B JASSM-ER', 2014, 'High subsonic', '450 kg penetrator', 'Stealthy cruise missile dropped by bombers', X('jassm', { L: 4.3 }), S(925, 950, 'cruise')],
     ['tomahawk', 'msl', 'Tomahawk Block V', 2021, '880 km/h', '450 kg warhead', 'Long-range cruise missile from ships and subs', X('cruise', { L: 5.6, r: .26 }), S(1600, 880, 'cruise')],
     ['darkeagle', 'msl', 'Dark Eagle LRHW', 2025, 'Over Mach 5', 'Hypersonic glide body', 'Glides and turns, very hard to stop', X('hgv', { L: 10.7, r: .44, paint: ['#e9e9e4', '#e0e0da', '#e9e9e4'] }), S(2775, 6200, 'hypersonic')]]
  ],
  E: [
    [['eurifle', 'inf', 'Rifle squad', 2010, 'On foot', 'HK416, FN Minimi', 'Takes and holds ground', M({ gun: 'm4' })],
     ['nlaw', 'at', 'NLAW team', 2009, 'On foot', 'NLAW missile, up to 800 m', 'Light, simple, deadly up close', M({ gun: 'nlaw' })],
     ['boxer', 'inf', 'Boxer infantry', 2011, '103 km/h', '12.7 mm or 40 mm', 'Heavily protected eight-wheeler', G('w8', { L: 7.9, W: 3, H: 2.2, top: 'rws' })],
     ['eusof', 'at', 'FPV drone team', 2024, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' })]],
    [['cv90', 'tank', 'CV90', 1993, '70 km/h', '40 mm Bofors', 'Swedish infantry fighting vehicle', G('ifv', { L: 6.5, W: 3.1, H: 1.8, big: 1 })],
     ['leclerc', 'tank', 'Leclerc', 1993, '71 km/h', '120 mm CN120-26', 'French tank with an autoloader', G('mbt', { t: 'leclerc' })],
     ['chal2', 'tank', 'Challenger 2', 1998, '59 km/h', '120 mm L30A1 rifled', 'Heavy British armour', G('mbt', { t: 'chal', paint: ['#a39470', '#8f8261', '#a39470'] })],
     ['leo2', 'tank', 'Leopard 2A7', 2014, '70 km/h', '120 mm L55', 'Benchmark for Western tanks', G('mbt', { t: 'leo' })]],
    [['m270', 'art', 'M270 MLRS', 1990, '64 km/h', '12 rockets, 70+ km guided', 'Tracked rocket launcher', G('trk', { L: 6.9, W: 3, top: 'pod2' })],
     ['pzh', 'art', 'PzH 2000', 1998, '67 km/h', '155 mm L52, 30 to 40 km', 'Can land several shells at once', G('spg', { L: 7.8, long: 1 })],
     ['caesar', 'art', 'CAESAR', 2008, '80 km/h', '155 mm L52, 40+ km', 'Fast truck gun', G('t6', { L: 10, top: 'gun', arm: 1 })]],
    [['gepard', 'aa', 'Gepard', 1976, '65 km/h', 'Twin 35 mm guns', 'Old, and excellent against drones', G('spaag', {})],
     ['sampt', 'aa', 'SAMP/T', 2011, 'Truck', 'Aster 30, about 100 km', 'European long-range missile shield', G('t8', { L: 10, top: 'cans', n: 8, ang: 1.45, long: 5 }), { abm: 1 }],
     ['irist', 'aa', 'IRIS-T SLM', 2022, 'Truck', '40 km, 20 km high', 'Superb against cruise missiles', G('t8', { L: 9.6, top: 'cans', n: 8, ang: 1.35, long: 3.6 })]],
    [['mirage', 'ftr', 'Mirage 2000-5', 1999, 'Mach 2.2', '30 mm DEFA, MICA', 'Classic French delta', J('mirage')],
     ['typhoon', 'ftr', 'Eurofighter Typhoon', 2003, 'Mach 2', '27 mm Mauser, Meteor', 'Fast-climbing interceptor', J('typhoon')],
     ['rafale', 'ftr', 'Rafale', 2006, 'Mach 1.8', '30 mm cannon, Meteor, MICA', 'Does every job in one sortie', J('rafale', { paint: ['#7b858c', '#727c83', '#858f96'] })],
     ['gripen', 'ftr', 'Gripen E', 2025, 'Mach 2', '27 mm cannon, Meteor', 'Flies from roads, cheap to run', J('gripen')]],
    [['tornado', 'bmb', 'Tornado IDS', 1982, 'Mach 1.3 low down', '27 mm Mauser, Taurus', 'Swing-wing low-level bomber', J('tornado', { paint: ['#7d878d', '#626c70', '#8a949a'] })],
     ['m2000d', 'bmb', 'Mirage 2000D', 1993, 'Mach 2.2', 'Laser-guided bombs, SCALP', 'Precision strike delta', J('mirage', { st: 1, paint: ['#5f6a55', '#4b5558', '#8a969b'] })],
     ['tiger', 'bmb', 'Tiger HAD', 2013, '290 km/h', '30 mm cannon, Hellfire or Spike', 'Slim attack helicopter', H('tiger', { paint: ['#5a6349', '#434a3b', '#5a6349'] })]],
    [['tb2', 'drn', 'Bayraktar TB2', 2014, '220 km/h', '4 MAM-L guided bombs', 'Turkish drone proven in several wars', D('tb2')],
     ['hx2', 'drn', 'HX-2', 2025, '100 km reach', 'Anti-armour warhead', 'German loitering drone, resists jamming', D('hx2', { paint: ['#3c4043', '#36393c', '#3c4043'] })],
     ['liutyi', 'owa', 'An-196 Liutyi', 2023, 'About 200 km/h', '50 to 75 kg warhead', 'Ukrainian long-range one-way drone', D('liutyi', { paint: ['#b9bfc0', '#afb5b6', '#b9bfc0'] }), S(1000, 200, 'drone')]],
    [['storm', 'msl', 'Storm Shadow / SCALP', 2003, 'High subsonic', '450 kg BROACH', '250+ km official, about 550 km reported', X('storm', { L: 5.1 }), S(550, 1000, 'cruise')],
     ['taurus', 'msl', 'Taurus KEPD 350', 2006, 'High subsonic', '480 kg MEPHISTO', 'Built to break bunkers and bridges', X('storm', { L: 5.1, slim: 1 }), S(500, 1100, 'cruise')],
     ['mdcn', 'msl', 'MdCN', 2017, 'High subsonic', 'About 300 kg warhead', 'French cruise missile from ships and subs', X('cruise', { L: 6.5, r: .25 }), S(1000, 1000, 'cruise')],
     ['flamingo', 'msl', 'FP-5 Flamingo', 2025, '900 km/h', '1,150 kg warhead claimed', 'Ukrainian; 3,000 km is the maker’s claim', X('flamingo', { L: 12 }), S(3000, 900, 'cruise')]]
  ],
  R: [
    [['rurifle', 'inf', 'Motor rifle squad', 1991, 'On foot', 'AK-74M, PKP', 'Takes and holds ground', M({ gun: 'ak' })],
     ['kornet', 'at', 'Kornet team', 1998, 'On foot', '9M133 missile, 5.5 km', 'Laser-guided, long reach', M({ gun: 'kornet' })],
     ['btr82', 'inf', 'BTR-82A infantry', 2013, '80 km/h', '30 mm 2A72', 'Amphibious eight-wheeler', G('w8', { L: 7.6, W: 2.9, H: 1.5, top: 'gun30', low: 1 })],
     ['rusof', 'at', 'FPV drone team', 2023, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' })]],
    [['bmp3', 'tank', 'BMP-3', 1987, '70 km/h', '100 mm and 30 mm guns', 'Heavily armed infantry carrier', G('ifv', { L: 7.1, W: 3.1, H: 1.5, low: 1, twin: 1 })],
     ['t72b3', 'tank', 'T-72B3', 2013, '60 to 70 km/h', '125 mm 2A46M-5', 'The most numerous Russian tank', G('mbt', { t: 'russ', era: 1 })],
     ['t80bvm', 'tank', 'T-80BVM', 2018, '70 km/h', '125 mm 2A46M-4', 'Gas turbine, loves the cold', G('mbt', { t: 'russ', era: 1, slat: 1, paint: ['#5c6a4a', '#6b6a4c', '#5c6a4a'] })],
     ['t90m', 'tank', 'T-90M Proryv', 2020, '60 to 70 km/h', '125 mm 2A46M-5', 'Best protected Russian tank in service', G('mbt', { t: 't90', era: 1, slat: 1, rws: 1 })]],
    [['msta', 'art', '2S19 Msta-S', 1989, '60 km/h', '152 mm, about 29 km', 'Tracked workhorse gun', G('spg', { L: 7.2 })],
     ['tos', 'art', 'TOS-1A', 2001, '60 km/h', '24 thermobaric rockets', 'Short range, terrible effect', G('trk', { L: 6.9, W: 3.5, top: 'tos' })],
     ['tornados', 'art', 'Tornado-S', 2017, '60 km/h', '12 rockets, 300 mm, 120 km', 'Heavy guided rockets', G('t8', { L: 12, top: 'smerch' })]],
    [['s400', 'aa', 'S-400 Triumf', 2007, 'Truck', 'Up to 400 km claimed', 'Long-range shield against almost everything', G('t8', { L: 13, top: 'cans', n: 4, ang: 1.5, long: 7.5, big: 1 }), { abm: 1 }],
     ['pantsir', 'aa', 'Pantsir-S1', 2012, '90 km/h', '12 missiles, twin 30 mm', 'Close guard against drones', G('t8', { L: 10, top: 'pantsir' })],
     ['buk', 'aa', 'Buk-M3', 2016, '65 km/h', '6 missiles, about 70 km', 'Mobile medium range', G('trk', { L: 8, W: 3.2, top: 'buk' })]],
    [['mig29', 'ftr', 'MiG-29', 1983, 'Mach 2.25', '30 mm GSh-301, R-73', 'Agile dogfighter', J('mig29')],
     ['su30', 'ftr', 'Su-30SM', 2012, 'Mach 2', '30 mm GSh-301, R-77', 'Two seats, long reach', J('flanker', { can: 1, two: 1 })],
     ['su35', 'ftr', 'Su-35S', 2014, 'Mach 2.25', '30 mm GSh-301, R-37M', 'Thrust-vectoring heavy fighter', J('flanker', { paint: ['#56666f', '#495a64', '#8fa3ae'] })],
     ['su57', 'ftr', 'Su-57', 2020, 'About Mach 2', 'Missiles carried inside', 'Russia’s stealth fighter, few in number', J('su57', { paint: ['#74858f', '#93a4ad', '#a4b6c0'] })]],
    [['su25', 'bmb', 'Su-25SM', 2006, '950 km/h', '30 mm GSh-30-2, rockets', 'Armoured close support', J('su25', { paint: ['#6f7650', '#a08e68', '#93b2bf'] })],
     ['ka52', 'bmb', 'Ka-52 Alligator', 2011, '300 km/h', '30 mm 2A42, Vikhr', 'Twin rotors, ejection seats', H('ka52', { paint: ['#4e5a48', '#475241', '#4e5a48'] })],
     ['su34', 'bmb', 'Su-34', 2014, 'Mach 1.8', 'Glide bombs, 30 mm gun', 'Side-by-side crew, 8+ t of weapons', J('flanker', { duck: 1, can: 1, st: 1 })],
     ['tu160', 'bmb', 'Tu-160', 1987, 'Mach 2.05', '12 cruise missiles inside', 'Largest supersonic bomber ever built', J('tu160', { paint: ['#e6e8e6', '#dfe1df', '#d5d8d6'] })]],
    [['orion', 'drn', 'Orion', 2020, '200 km/h', 'Small guided bombs', 'Medium-altitude drone', D('orion')],
     ['lancet', 'drn', 'Lancet-3', 2020, '40 km reach', '3 to 5 kg warhead', 'Hunts guns and air defence', D('lancet', { paint: ['#d7d8d2', '#cdcec8', '#d7d8d2'] })],
     ['geran', 'owa', 'Geran-2', 2022, '180 km/h', '50 to 90 kg warhead', 'Shahed-136 built in Russia. Sent in swarms', D('shahed', { L: 3.5, paint: ['#33373a', '#2e3235', '#33373a'] }), S(2000, 180, 'drone')]],
    [['iskander', 'msl', 'Iskander-M', 2006, 'Mach 6 to 7', '480 to 700 kg warhead', 'Quasi-ballistic, manoeuvres and drops decoys', X('srbm', { L: 7.3, r: .46, paint: ['#59654a', '#525d44', '#59654a'] }), S(500, 7500, 'ballistic')],
     ['kh101', 'msl', 'Kh-101', 2012, '720 to 950 km/h', '400 to 450 kg warhead', 'Stealthy cruise missile from Tu-95 and Tu-160', X('jassm', { L: 7.4, long: 1 }), S(2500, 850, 'cruise')],
     ['kalibr', 'msl', 'Kalibr 3M14', 2015, 'High subsonic', '450 kg warhead', 'Cruise missile from ships and subs', X('cruise', { L: 6.2, r: .27, paint: ['#d9dad4', '#d0d1cb', '#d9dad4'] }), S(1600, 900, 'cruise')],
     ['kinzhal', 'msl', 'Kinzhal', 2018, 'Up to Mach 10 claimed', '480 kg warhead', 'Air-launched ballistic missile from MiG-31K', X('srbm', { L: 8, r: .5, cap: 1, paint: ['#e4e4de', '#dbdbd5', '#e4e4de'] }), S(2000, 9000, 'hypersonic')]]
  ],
  C: [
    [['cnrifle', 'inf', 'Rifle squad', 2019, 'On foot', 'QBZ-191, QJB-201', 'Takes and holds ground', M({ gun: 'm4' })],
     ['hj12', 'at', 'HJ-12 team', 2014, 'On foot', 'HJ-12 missile, 4 km', 'Fire-and-forget, top attack', M({ gun: 'jav' })],
     ['zbl08', 'inf', 'ZBL-08 infantry', 2009, '100 km/h', '30 mm autocannon', 'Fast wheeled infantry', G('w8', { L: 8, W: 3, H: 1.7, top: 'gun30' })],
     ['cnsof', 'at', 'FPV drone team', 2024, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' })]],
    [['t96a', 'tank', 'Type 96A', 2006, '65 km/h', '125 mm smoothbore', 'Backbone of the tank force', G('mbt', { t: 'cn', small: 1 })],
     ['zbd04', 'tank', 'ZBD-04A', 2011, '65 km/h', '100 mm and 30 mm guns', 'Tracked infantry fighting vehicle', G('ifv', { L: 7.2, W: 3.2, H: 1.8, twin: 1 })],
     ['t99a', 'tank', 'Type 99A', 2011, '75 to 80 km/h', '125 mm ZPT-98', 'Best Chinese main battle tank', G('mbt', { t: 'cn', era: 1 })],
     ['t15', 'tank', 'Type 15', 2018, '70 km/h', '105 mm rifled', 'Light tank for high mountains', G('mbt', { t: 'cn', small: 1, light: 1 })]],
    [['plz05', 'art', 'PLZ-05', 2008, '65 km/h', '155 mm L52', 'Tracked howitzer', G('spg', { L: 7.4, long: 1 })],
     ['phl16', 'art', 'PHL-16', 2019, '60 km/h', 'Rockets to 280+ km', 'Modular heavy rocket launcher', G('t8', { L: 12, top: 'pod2' })],
     ['pcl181', 'art', 'PCL-181', 2020, '100 km/h', '155 mm L52', 'Fast truck gun', G('t6', { L: 9.5, top: 'gun', arm: 1 })]],
    [['hq16', 'aa', 'HQ-16B', 2012, 'Truck', 'About 70 km', 'Medium-range cover', G('t6', { L: 9.5, top: 'cans', n: 6, ang: 1.45, long: 4.6 })],
     ['hq9', 'aa', 'HQ-9B', 2017, 'Truck', 'About 250 km', 'Long-range missile shield', G('t8', { L: 12, top: 'cans', n: 4, ang: 1.5, long: 6.8, big: 1 }), { abm: 1 }],
     ['hq17', 'aa', 'HQ-17A', 2019, '80 km/h', '8 missiles, about 15 km', 'Guards columns on the move', G('t6', { L: 9, top: 'tor' })]],
    [['j16', 'ftr', 'J-16', 2015, 'Mach 2', '30 mm gun, PL-15', 'Heavy two-seat strike fighter', J('flanker', { two: 1, paint: ['#5b646b', '#535c63', '#78828a'] })],
     ['j20', 'ftr', 'J-20', 2017, 'About Mach 2', 'PL-15 missiles inside', 'Long-range stealth fighter', J('j20', { paint: ['#5d666d', '#4d565d', '#6a737a'] })],
     ['j10c', 'ftr', 'J-10C', 2018, 'Mach 1.8 to 2', '23 mm gun, PL-15', 'Light multirole fighter', J('j10')],
     ['j35', 'ftr', 'J-35A', 2025, 'About Mach 1.8', 'Missiles carried inside', 'Newer medium stealth fighter', J('j35', { paint: ['#69737a', '#626c73', '#737d84'] })]],
    [['jh7', 'bmb', 'JH-7A', 2004, 'Mach 1.5', '23 mm gun, guided bombs', 'Two-seat strike jet', J('jh7', { paint: ['#9aa6ad', '#909ca3', '#a9b4ba'] })],
     ['h6k', 'bmb', 'H-6K', 2009, '1,050 km/h', '6 cruise missiles', 'Carries CJ-series missiles far out', J('h6', { paint: ['#8b959b', '#828c92', '#99a3a9'] })],
     ['z10', 'bmb', 'Z-10', 2012, '270 km/h', '23 or 30 mm, HJ-10', 'Main Chinese attack helicopter', H('z10', { paint: ['#4f5748', '#495142', '#4f5748'] })]],
    [['wl2', 'drn', 'GJ-2 Wing Loong II', 2018, '370 km/h', '12 missiles or bombs', 'Reaper-size armed drone', D('wl2')],
     ['gj11', 'drn', 'GJ-11 Sharp Sword', 2019, 'High subsonic', 'Bombs carried inside', 'Stealthy flying-wing drone', D('gj11', { paint: ['#70797f', '#697278', '#777f85'] })],
     ['sunflower', 'owa', 'Sunflower 200', 2023, '160 to 220 km/h', '40 kg warhead', 'Shahed-type drone; 2,000 km is the maker’s claim', D('shahed', { L: 3.2, paint: ['#8f9a8a', '#859080', '#8f9a8a'] }), S(2000, 190, 'drone')]],
    [['cj10', 'msl', 'CJ-10', 2006, 'High subsonic', 'About 500 kg warhead', 'Truck-launched cruise missile', X('cruise', { L: 6.8, r: .3, paint: ['#6d7a56', '#66724f', '#6d7a56'] }), S(1500, 900, 'cruise')],
     ['df26', 'msl', 'DF-26', 2016, 'Very high re-entry speed', 'Conventional warhead', 'Reaches 4,000 km, about as far as Guam', X('irbm', { L: 14, r: .7, paint: ['#66734f', '#5e6a48', '#66734f'] }), S(4000, 14000, 'ballistic')],
     ['df17', 'msl', 'DF-17', 2019, 'Over Mach 5', 'Hypersonic glide vehicle', 'Range put at 1,800 to 2,500 km', X('hgv', { L: 11, r: .5, wave: 1, paint: ['#66734f', '#5e6a48', '#66734f'] }), S(2000, 7000, 'hypersonic')],
     ['cj100', 'msl', 'CJ-100', 2020, 'Supersonic', 'Conventional warhead', 'Fast cruise missile, up to 2,000 km', X('fast', { L: 9, r: .4, paint: ['#e3e3dd', '#dadad4', '#e3e3dd'] }), S(2000, 3500, 'cruise')]]
  ],
  /* bought from both sides: what India, Türkiye, Egypt, the Gulf states and others really fly and drive. Plain ids are shared with the trees above */
  M: [
    [['mxrifle', 'inf', 'Rifle squad', 2019, 'On foot', 'SIG716 and AK-203 rifles', 'Takes and holds ground', M({ gun: 'm4' }), { art: 'eurifle' }], 'kornet',
     ['mxsof', 'at', 'FPV drone team', 2025, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' }), { art: 'eusof' }]],
    [['t90s', 'tank', 'T-90S Bhishma', 2004, '60 km/h', '125 mm 2A46M', 'Russian design, built in India', G('mbt', { t: 'russ', era: 1 }), { art: 't72b3' }], 'm1a1', 'leclerc', 'leo2'],
    ['m777', 'himars', 'pzh'], ['pantsir', 's400', 'patriot', 'thaad'], ['f16', 'su30', 'mirage', 'rafale'], ['tornado', 'ah64', 'ka52'], ['tb2', 'wl2', 'sunflower'],
    ['storm', 'atacms', ['brahmos', 'msl', 'BrahMos', 2007, 'Mach 2.8', '200 to 300 kg warhead', 'Indian and Russian supersonic cruise missile', X('fast', { L: 8.4, r: .35 }), S(450, 3400, 'cruise')]], ['c130', 'il76', 'a400m']
  ]
};
TREE.U.push([['c130', 'car', 'C-130J Super Hercules', 1999, '640 km/h', '19 t of cargo', 'Lands on dirt strips, feeds cut-off troops', J('cargo')], ['c17', 'car', 'C-17 Globemaster III', 1995, '830 km/h', '77 t of cargo', 'Carries a tank across an ocean', J('cargo')]]);
TREE.E.push([['a400m', 'car', 'A400M Atlas', 2013, '780 km/h', '37 t of cargo', 'European airlifter with four big propellers', J('cargo')]]);
TREE.R.push([['il76', 'car', 'Il-76MD-90A', 2015, '850 km/h', '60 t of cargo', 'Russian heavy airlifter', J('cargo')]]);
TREE.C.push([['y20', 'car', 'Y-20', 2016, '800 km/h', '66 t of cargo', 'Chinese heavy airlifter', J('cargo')]]);
/* Fighting quality, 1 to 1.35. Newer usually means better; these are set by hand where the year misleads. Game values. */
const GRADE = { f16: 1.05, f22: 1.35, f35: 1.32, f15ex: 1.2, j20: 1.27, j35: 1.25, su57: 1.22, su35: 1.17, su30: 1.1, j16: 1.15, j10c: 1.12, typhoon: 1.2, rafale: 1.2, gripen: 1.18, mirage: 1.02, mig29: 1, m1a1: 1.12, bradley: 1, sepv3: 1.28, leo2: 1.28, leclerc: 1.18, chal2: 1.18, cv90: 1, bmp3: 1, t72b3: 1.05, t80bvm: 1.13, t90m: 1.2, t96a: 1.02, zbd04: 1, t99a: 1.2, t15: 1.05, b2: 1.3, tu160: 1.2, b1b: 1.15, ah64: 1.2, a10: 1.1 };
const UNIT = {};
for (const n in TREE) TREE[n].forEach((b, bi) => (n === 'M' || bi === 8 ? b : b.sort((x, y) => x[3] - y[3])).forEach((q, t) => { if (typeof q === 'string') return; UNIT[q[0]] = { id: q[0], c: q[1], name: q[2], year: q[3], speed: q[4], arm: q[5], role: q[6], m: q[7], s: q[8] && q[8].km ? q[8] : null, abm: q[8]?.abm || 0, art: q[8]?.art, n, b: bi, t, q: GRADE[q[0]] || 1 + .22 * t / Math.max(1, b.length - 1) }; }));

/* Countries come in three kinds, shown only by a symbol. The kind decides which units you can ever build. rows: the family trees it holds */
const TYPE = {
  a: { rows: ['U', 'E'], perk: [['radar', 'Radar sees 20% further'], ['plane', 'Planes rearm 30% faster'], ['lab', 'Research runs 15% faster']], air: 1.3, eye: 1.2, lab: 1.15 },
  b: { rows: ['R', 'C'], perk: [['missile', 'Missiles and drones cost 20% less'], ['tank', 'Armour builds 25% faster'], ['power', 'Each city adds 1 GW more']], arms: .8, tank: 1.25, grid: 1 },
  c: { rows: ['M'], perk: [['coin', 'Cities earn 40% more'], ['swap', 'Better prices on the market'], ['shield', 'Air defence costs 20% less']], city: 1.4, deal: 1, aa: .8 }
};
/* Research lines: each line is one job (same use), weakest first, ending with the best in real service. You must research a line in order.
   Branches: Infantry, Armour, Artillery, Air defence, Fighters, Strike aircraft, Drones, Missiles, Transport. Line name, then ids. */
const LINES = {
  a: [[['Line infantry', 'usrifle', 'eurifle', 'stryker', 'boxer'], ['Anti-tank', 'nlaw', 'javelin', 'ussof', 'eusof']],
      [['Infantry fighting vehicles', 'bradley', 'cv90'], ['Main battle tanks', 'm1a1', 'chal2', 'leclerc', 'leo2', 'sepv3']],
      [['Guns', 'm777', 'caesar', 'm109a7', 'pzh'], ['Rockets', 'himars', 'm270']],
      [['Short range', 'gepard', 'mshorad'], ['Long range', 'irist', 'sampt', 'patriot', 'thaad']],
      [['Multirole', 'f16', 'mirage', 'gripen', 'rafale', 'f35'], ['Air superiority', 'typhoon', 'f15ex', 'f22']],
      [['Ground attack', 'tornado', 'm2000d', 'a10'], ['Attack helicopters', 'tiger', 'ah64'], ['Strategic bombers', 'b1b', 'b2']],
      [['Recon and strike', 'tb2', 'mq9'], ['Loitering munitions', 'switch', 'hx2'], ['One-way attack', 'liutyi', 'lucas']],
      [['Ballistic', 'atacms', 'darkeagle'], ['Cruise', 'taurus', 'storm', 'jassm', 'mdcn', 'tomahawk', 'flamingo']],
      [['Airlift', 'c130', 'a400m', 'c17']]],
  b: [[['Line infantry', 'rurifle', 'cnrifle', 'btr82', 'zbl08'], ['Anti-tank', 'kornet', 'hj12', 'rusof', 'cnsof']],
      [['Infantry fighting vehicles', 'bmp3', 'zbd04', 't15'], ['Main battle tanks', 't96a', 't72b3', 't80bvm', 't90m', 't99a']],
      [['Guns', 'pcl181', 'msta', 'plz05'], ['Rockets', 'tos', 'tornados', 'phl16']],
      [['Short range', 'pantsir', 'hq17'], ['Long range', 'hq16', 'buk', 'hq9', 's400']],
      [['Multirole', 'mig29', 'j10c', 'su30', 'j16', 'j35'], ['Air superiority', 'su35', 'su57', 'j20']],
      [['Ground attack', 'su25', 'jh7', 'su34'], ['Attack helicopters', 'z10', 'ka52'], ['Strategic bombers', 'h6k', 'tu160']],
      [['Recon and strike', 'wl2', 'orion', 'gj11'], ['Loitering munitions', 'lancet'], ['One-way attack', 'sunflower', 'geran']],
      [['Ballistic', 'iskander', 'df17', 'kinzhal', 'df26'], ['Cruise', 'kalibr', 'cj10', 'kh101', 'cj100']],
      [['Airlift', 'il76', 'y20']]],
  c: [[['Line infantry', 'mxrifle'], ['Anti-tank', 'kornet', 'mxsof']],
      [['Main battle tanks', 'm1a1', 't90s', 'leclerc', 'leo2']],
      [['Guns', 'm777', 'pzh'], ['Rockets', 'himars']],
      [['Short range', 'pantsir'], ['Long range', 'patriot', 's400', 'thaad']],
      [['Multirole', 'f16', 'mirage', 'su30', 'rafale']],
      [['Ground attack', 'tornado'], ['Attack helicopters', 'ka52', 'ah64']],
      [['Recon and strike', 'tb2', 'wl2'], ['One-way attack', 'sunflower']],
      [['Ballistic', 'atacms'], ['Cruise', 'storm', 'brahmos']],
      [['Airlift', 'c130', 'a400m', 'il76']]]
};
const KIN = {}, LINE = {}; for (const k in TYPE) { KIN[k] = LINES[k].map(B => B.map(l => l.slice(1))); LINE[k] = LINES[k].map(B => B.map(l => l[0])); }
const SLOT = {}; for (const k in KIN) { SLOT[k] = {}; KIN[k].forEach((R, b) => R.forEach((r, i) => r.forEach((id, t) => SLOT[k][id] = { b, r: i, t, prev: r[t - 1] || null }))); }
/* bloc, kind, own tree row, capital */
const LAND = {
  U: { name: 'United States', col: '#4a9fe0', bloc: 'W', k: 'a', row: 'U', cap: 'Washington' }, E: { name: 'France', col: '#3dbb9b', bloc: 'W', k: 'a', row: 'E', cap: 'Paris' },
  K: { name: 'United Kingdom', col: '#8f86e0', bloc: 'W', k: 'a', row: 'E', cap: 'London' }, J: { name: 'Japan', col: '#d98fb4', bloc: 'W', k: 'a', row: 'U', cap: 'Tokyo' },
  R: { name: 'Russia', col: '#e05347', bloc: 'O', k: 'b', row: 'R', cap: 'Moscow' }, C: { name: 'China', col: '#e3a93f', bloc: 'O', k: 'b', row: 'C', cap: 'Beijing' }, P: { name: 'Iran', col: '#b7774a', bloc: 'O', k: 'b', row: 'R', cap: 'Tehran' },
  I: { name: 'India', col: '#e8925a', bloc: 'O', k: 'c', row: 'M', cap: 'Delhi' }, T: { name: 'Türkiye', col: '#7fb6c9', bloc: 'W', k: 'c', row: 'M', cap: 'Ankara' }
};
// Each selectable country needs a city on the existing province map.
// A regional center represents the capital where the map omits it.
const REGIONS = {
  CA: ['Canada','Ottawa','Winnipeg','Calgary','Quebec'], KR: ['South Korea','Seoul'], TW: ['Taiwan','Taipei'], PH: ['Philippines','Manila'],
  IS: ['Iceland','Reykjavik'], ES: ['Spain','Madrid'], IT: ['Italy','Rome'], DE: ['Germany','Berlin'], NO: ['Norway','Oslo'],
  SE: ['Sweden','Stockholm'], FI: ['Finland','Helsinki'], LV: ['Latvia','Riga'], PL: ['Poland','Warsaw'], UA: ['Ukraine','Kyiv'],
  RO: ['Romania','Bucharest'], GR: ['Greece','Athens'], BY: ['Belarus','Minsk'], KP: ['North Korea','Pyongyang'], MN: ['Mongolia','Ulaanbaatar'],
  KZ: ['Kazakhstan','Astana','Aktau'], UZ: ['Uzbekistan','Tashkent'], GE: ['Georgia','Tbilisi'], IQ: ['Iraq','Baghdad'],
  SA: ['Saudi Arabia','Riyadh'], YE: ['Yemen',"Sana'a"], EG: ['Egypt','Cairo'], LY: ['Libya','Tripoli'], DZ: ['Algeria','Algiers'],
  MA: ['Morocco','Rabat'], SD: ['Sudan','Khartoum'], ML: ['Mali','Bamako'], NG: ['Nigeria','Lagos'], TD: ['Chad',"N'Djamena"],
  ET: ['Ethiopia','Addis Ababa'], PK: ['Pakistan','Karachi'], MM: ['Myanmar','Yangon'], TH: ['Thailand','Bangkok'], VN: ['Vietnam','Hanoi'],
  MX: ['Mexico','Mexico City'], GT: ['Guatemala','Guatemala'], CU: ['Cuba','Havana'], CO: ['Colombia','Bogota'], VE: ['Venezuela','Caracas'], GL: ['Greenland','Nuuk']
};
/* countries added so the map follows real borders (tools/map/zones.py); flags from flag-icons (MIT), as SVG */
const SVG_FLAG = new Set(["NE", "MR", "AF", "TM", "CF", "SS", "SO", "KG", "CM", "OM", "CI", "BF", "GH", "LA", "SY", "BG", "GN", "TN", "NP", "IE", "TJ", "BD", "SN", "LT", "AT", "EE", "KH", "HU", "PT", "DK", "ER", "MY", "CZ", "HN", "RS", "JO", "NI", "GY", "AZ", "BA", "NL", "BJ", "CH", "SK", "EH", "LR", "HR", "PA", "MD", "AE", "BE", "LK", "SR", "DO", "CD", "BT", "AM", "SL", "SI"]);
Object.assign(REGIONS, {"NE": ["Niger", "Niamey"], "MR": ["Mauritania", "Nouakchott"], "AF": ["Afghanistan", "Kabul"], "TM": ["Turkmenistan", "Ashgabat"], "CF": ["Central African Republic", "Bangui"], "SS": ["South Sudan", "Juba"], "SO": ["Somalia", "Mogadishu"], "KG": ["Kyrgyzstan", "Bishkek"], "CM": ["Cameroon", "Yaoundé"], "OM": ["Oman", "Muscat"], "CI": ["Côte d'Ivoire", "Yamoussoukro"], "BF": ["Burkina Faso", "Ouagadougou"], "GH": ["Ghana", "Accra"], "LA": ["Laos", "Vientiane"], "SY": ["Syria", "Damascus"], "BG": ["Bulgaria", "Sofia"], "GN": ["Guinea", "Conakry"], "TN": ["Tunisia", "Tunis"], "NP": ["Nepal", "Kathmandu"], "IE": ["Ireland", "Dublin"], "TJ": ["Tajikistan", "Dushanbe"], "BD": ["Bangladesh", "Dhaka"], "SN": ["Senegal", "Dakar"], "LT": ["Lithuania", "Vilnius"], "AT": ["Austria", "Vienna"], "EE": ["Estonia", "Tallinn"], "KH": ["Cambodia", "Phnom Penh"], "HU": ["Hungary", "Budapest"], "PT": ["Portugal", "Lisbon"], "DK": ["Denmark", "Copenhagen"], "ER": ["Eritrea", "Asmara"], "MY": ["Malaysia", "Kuala Lumpur"], "CZ": ["Czechia", "Prague"], "HN": ["Honduras", "Tegucigalpa"], "RS": ["Serbia", "Belgrade"], "JO": ["Jordan", "Amman"], "NI": ["Nicaragua", "Managua"], "GY": ["Guyana", "Georgetown"], "AZ": ["Azerbaijan", "Baku"], "BA": ["Bosnia and Herzegovina", "Sarajevo"], "NL": ["Netherlands", "Amsterdam"], "BJ": ["Benin", "Porto-Novo"], "CH": ["Switzerland", "Bern"], "SK": ["Slovakia", "Bratislava"], "EH": ["Western Sahara", "Laayoune"], "LR": ["Liberia", "Monrovia"], "HR": ["Croatia", "Zagreb"], "PA": ["Panama", "Panama City"], "MD": ["Moldova", "Chișinău"], "AE": ["United Arab Emirates", "Abu Dhabi"], "BE": ["Belgium", "Brussels"], "LK": ["Sri Lanka", "Colombo"], "SR": ["Suriname", "Paramaribo"], "DO": ["Dominican Republic", "Santo Domingo"], "CD": ["Democratic Republic of the Congo", "North Congo"], "BT": ["Bhutan", "Thimphu"], "AM": ["Armenia", "Yerevan"], "SL": ["Sierra Leone", "Freetown"], "SI": ["Slovenia", "Ljubljana"]});
const REGION_OWNER = {};
for (const [code, [name, cap, ...others]] of Object.entries(REGIONS)) {
  const model = 'CA KR TW PH'.split(' ').includes(code) ? 'U' : 'IS ES IT DE NO SE FI LV PL UA RO GR'.split(' ').includes(code) ? 'E' : 'BY KP KZ'.split(' ').includes(code) ? 'R' : 'T';
  const col = ['#d18266','#67afad','#9298db','#d7ad5b','#68ad82','#c580aa','#669ece'][Object.keys(LAND).length % 7];
  LAND[code] = { ...LAND[model], name, cap, col };
  for (const city of [cap, ...others]) REGION_OWNER[city] = code;
}
const rifle = s => ({ U:'usrifle', E:'eurifle', R:'rurifle', C:'cnrifle', M:'mxrifle' })[LAND[s].row];
const kind = s => TYPE[LAND[s].k], slot = (s, id) => SLOT[LAND[s].k][id];
/* aircraft that need a runway, how far they fly (km), how fast on the map, and what hides from radar */
const RUNWAY = new Set(['mq9', 'tb2', 'orion', 'wl2', 'gj11']), HEAVY = { b1b: 1, b2: 1, tu160: 1, h6k: .8 }, STEALTH = new Set(['f22', 'f35', 'b2', 'j20', 'j35', 'su57', 'gj11']);
const winged = u => u.c === 'ftr' || u.c === 'car' || u.c === 'bmb' && u.m.k === 'air' || RUNWAY.has(u.id);
// Approximate mission radii for game balance, in km. Payload and reserves vary by mission.
const RADIUS_KM = {
  f16: 550, f22: 850, f35: 1100, f15ex: 1250, b1b: 5500, b2: 5500, a10: 460, mq9: 900, c130: 1600, c17: 2250,
  mirage: 750, typhoon: 1100, rafale: 1400, gripen: 800, tornado: 1300, m2000d: 900, tb2: 150, a400m: 1650,
  mig29: 700, su30: 1500, su35: 1500, su57: 1500, tu160: 6000, su25: 400, su34: 1100, orion: 250, il76: 2000,
  j16: 1500, j20: 1800, j10c: 900, j35: 1100, jh7: 1500, h6k: 3500, wl2: 750, gj11: 1200, y20: 2200
};
const reachKm = u => RADIUS_KM[u.id] ?? 1000;
// Fictional campaign variants. All performance figures are game values.
const SPECIAL = {
  eyes: { ...UNIT.c130, id:'eyes', art:'c130', name:'Sentinel radar aircraft', role:'Wide-area reconnaissance', arm:'Radar and communications', radar:true, tech:2 },
  destroyer: { ...UNIT.t90s, id:'destroyer', art:'destroyer', name:'Meridian-class destroyer', role:'Surface escort and submarine detection', arm:'Game naval weapons', naval:'surface', tech:1 },
  submarine: { ...UNIT.t90s, id:'submarine', art:'submarine', name:'Sounder-class submarine', role:'Covert reconnaissance and convoy interdiction', arm:'Game torpedoes', naval:'sub', tech:2 }
};
Object.assign(UNIT,SPECIAL);
RADIUS_KM.eyes = 2500;
const naval = a => !!UNIT[a.units?.[0]?.[0]]?.naval;
const FPV = new Set(['ussof', 'eusof', 'rusof', 'cnsof', 'mxsof']), HUNT = new Set(['switch', 'hx2', 'lancet']);
