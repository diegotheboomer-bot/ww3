/* Unit data. Row: id, class, name, year in service, speed or reach, main weapon, role line, model spec, strike data.
   Figures are published open-source values, rounded; several are estimates or maker claims (see the note on the tree screen). */
const BRANCHES = ['Infantry', 'Armour', 'Artillery', 'Air defence', 'Fighters', 'Strike aircraft', 'Drones', 'Missiles', 'Transport', 'Radar planes', 'Warships', 'Submarines', 'Sea drones'];
const NATIONS = {
  U: { name: 'United States', short: 'USA', mark: 'us', dust: '#a08a64', pat: 2, gnd: ['#a48b62', '#8c744d', '#a48b62'], air: ['#7f898f', '#6b757c', '#969fa5'], kit: ['#8b8060', '#66624a', '#4f4531'] },
  E: { name: 'France', short: 'Europe', mark: 'eu', dust: '#77684a', gnd: ['#4b5a39', '#54422e', '#22251f'], air: ['#848f96', '#78838a', '#9aa4aa'], kit: ['#5f6743', '#3f452d', '#4e3f2c'] },
  R: { name: 'Russia', short: 'Russia', mark: 'ru', dust: '#6f6148', gnd: ['#465232', '#8d7c52', '#23261f'], air: ['#66798a', '#465a6b', '#93abba'], kit: ['#545c3a', '#383f28', '#6b5c40'] },
  C: { name: 'China', short: 'China', mark: 'cn', dust: '#85764f', pat: 1, gnd: ['#5c6b41', '#a08f60', '#333c28'], air: ['#717c84', '#5f6a72', '#929da4'], kit: ['#6d6f4b', '#8a7d56', '#3c4229'] },
  N: { name: 'Neutral', short: 'Neutral' }
};
const J = (j, o) => ({ k: 'air', j, ...o }), H = (j, o) => ({ k: 'heli', j, ...o }), M = o => ({ k: 'inf', ...o }), G = (b, o) => ({ k: 'gnd', b, ...o }), D = (j, o) => ({ k: 'drone', j, ...o }), X = (j, o) => ({ k: 'missile', j, ...o });
/* strike: km range, km/h, kind */
const S = (km, v, kind, more) => ({ km, v, kind, ...more });
const TREE = {
  U: [
    [['usrifle', 'inf', 'Rifle squad', 1994, 'On foot', 'M4A1 carbine, M249', 'Takes and holds ground', M({ gun: 'm4' })],
     ['javelin', 'at', 'Javelin team', 1996, 'On foot', 'FGM-148 missile, 2.5 to 4 km', 'Hits tanks from above, fire and forget', M({ gun: 'jav' })],
     ['stryker', 'inf', 'Stryker infantry', 2002, '97 km/h', '12.7 mm M2 machine gun', 'Infantry that arrives fast', G('w8', { L: 7, W: 2.7, H: 1.9, top: 'rws' })],
     ['ussof', 'at', 'FPV drone team', 2024, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' })]],
    [['m1a1', 'tank', 'M1A1 Abrams', 1985, '67 km/h', '120 mm M256', 'Cold War heavyweight', G('mbt', { t: 'abrams' })],
     ['m60a3', 'tank', 'M60A3 TTS', 1979, '48 km/h', '105 mm M68', 'Older tank, cheap and simple', G('mbt', {})],
     ['bradley', 'tank', 'M2A3 Bradley', 2000, '61 km/h', '25 mm M242, TOW missiles', 'Carries infantry and kills armour', G('ifv', { L: 6.5, W: 3.2, H: 1.9, tow: 1 })],
     ['sepv3', 'tank', 'M1A2 SEPv3 Abrams', 2020, '67 km/h', '120 mm M256', 'Current US main battle tank', G('mbt', { t: 'abrams', rws: 1, era: 1 })]],
    [['m777', 'art', 'M777 howitzer', 2005, 'Towed', '155 mm, 24 to 40 km', 'Light enough for a helicopter', G('tow', {})],
     ['m109a6', 'art', 'M109A6 Paladin', 1992, '61 km/h', '155 mm M284, 24 to 30 km', 'Tracked gun that stops, fires and moves', G('spg', {}), { art: 'm109a7' }],
     ['himars', 'art', 'M142 HIMARS', 2005, '85 km/h', '6 GMLRS rockets, 70+ km', 'Shoot, then leave before they answer', G('t6', { L: 7, top: 'pod', arm: 1 })],
     ['m109a7', 'art', 'M109A7 Paladin', 2015, '61 km/h', '155 mm M284', 'Tracked gun that keeps up with tanks', G('spg', { L: 6.8 })]],
    [['thaad', 'aa', 'THAAD', 2008, 'Truck', '8 interceptors, about 200 km', 'Stops ballistic missiles very high up', G('t8', { L: 12, top: 'cans', n: 8, ang: .5, long: 6.2 }), { abm: 2 }],
     ['avenger', 'aa', 'Avenger', 1989, '89 km/h', '8 Stinger missiles, 12.7 mm gun', 'Light truck that guards against low flyers', G('t6', {})],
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
     ['mq1', 'drn', 'MQ-1B Predator', 1995, '217 km/h', '2 Hellfire missiles', 'The first armed drone used in war', D('mq1')],
     ['yfq42', 'drn', 'YFQ-42A', 2025, 'High subsonic', 'Air-to-air missiles planned', 'Robot wingman that flies beside fighters', D('yfq42'), { proto: 1 }],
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
     ['caesar', 'art', 'CAESAR', 2008, '80 km/h', '155 mm L52, 40+ km', 'Fast truck gun', G('t6', { L: 10, top: 'gun', arm: 1 })],
     ['rch155', 'art', 'RCH 155', 2025, '100 km/h', '155 mm L52, 40+ km', 'Robot gun turret on a Boxer, crew of two', G('w8', {})]],
    [['gepard', 'aa', 'Gepard', 1976, '65 km/h', 'Twin 35 mm guns', 'Old, and excellent against drones', G('spaag', {})],
     ['skyranger', 'aa', 'Skyranger 30', 2025, '100 km/h', '30 mm gun with airburst rounds', 'Wheeled drone hunter on a Boxer', G('w8', {})],
     ['sampt', 'aa', 'SAMP/T', 2011, 'Truck', 'Aster 30, about 100 km', 'European long-range missile shield', G('t8', { L: 10, top: 'cans', n: 8, ang: 1.45, long: 5 }), { abm: 1 }],
     ['irist', 'aa', 'IRIS-T SLM', 2022, 'Truck', '40 km, 20 km high', 'Superb against cruise missiles', G('t8', { L: 9.6, top: 'cans', n: 8, ang: 1.35, long: 3.6 })]],
    [['mirage', 'ftr', 'Mirage 2000-5', 1999, 'Mach 2.2', '30 mm DEFA, MICA', 'Classic French delta', J('mirage')],
     ['typhoon', 'ftr', 'Eurofighter Typhoon', 2003, 'Mach 2', '27 mm Mauser, Meteor', 'Fast-climbing interceptor', J('typhoon')],
     ['rafale', 'ftr', 'Rafale', 2006, 'Mach 1.8', '30 mm cannon, Meteor, MICA', 'Does every job in one sortie', J('rafale', { paint: ['#7b858c', '#727c83', '#858f96'] })],
     ['gripen', 'ftr', 'Gripen E', 2025, 'Mach 2', '27 mm cannon, Meteor', 'Flies from roads, cheap to run', J('gripen')]],
    [['tornado', 'bmb', 'Tornado IDS', 1982, 'Mach 1.3 low down', '27 mm Mauser, Taurus', 'Swing-wing low-level bomber', J('tornado', { paint: ['#7d878d', '#626c70', '#8a949a'] })],
     ['jaguar', 'bmb', 'SEPECAT Jaguar', 1974, 'Mach 1.6', '30 mm cannons, laser-guided bombs', 'British and French low-level attack jet', J('jaguar')],
     ['m2000d', 'bmb', 'Mirage 2000D', 1993, 'Mach 2.2', 'Laser-guided bombs, SCALP', 'Precision strike delta', J('mirage', { st: 1, paint: ['#5f6a55', '#4b5558', '#8a969b'] })],
     ['tiger', 'bmb', 'Tiger HAD', 2013, '290 km/h', '30 mm cannon, Hellfire or Spike', 'Slim attack helicopter', H('tiger', { paint: ['#5a6349', '#434a3b', '#5a6349'] })]],
    [['tb2', 'drn', 'Bayraktar TB2', 2014, '220 km/h', '4 MAM-L guided bombs', 'Turkish drone proven in several wars', D('tb2')],
     ['harfang', 'drn', 'EADS Harfang', 2008, '207 km/h', 'Cameras and radar', 'French long-endurance spotter drone', D('harfang')],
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
     ['koalitsiya', 'art', '2S35 Koalitsiya-SV', 2023, '60 km/h', '152 mm, up to 70 km claimed', 'Newest Russian gun, few in number', G('spg', {})],
     ['tos', 'art', 'TOS-1A', 2001, '60 km/h', '24 thermobaric rockets', 'Short range, terrible effect', G('trk', { L: 6.9, W: 3.5, top: 'tos' })],
     ['tornados', 'art', 'Tornado-S', 2017, '60 km/h', '12 rockets, 300 mm, 120 km', 'Heavy guided rockets', G('t8', { L: 12, top: 'smerch' })]],
    [['s400', 'aa', 'S-400 Triumf', 2007, 'Truck', 'Up to 400 km claimed', 'Long-range shield against almost everything', G('t8', { L: 13, top: 'cans', n: 4, ang: 1.5, long: 7.5, big: 1 }), { abm: 1 }],
     ['s350', 'aa', 'S-350 Vityaz', 2020, 'Truck', '12 missiles, up to 120 km claimed', 'Replaces the old S-300PS', G('t8', {}), { abm: 1 }],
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
     ['okhotnik', 'drn', 'S-70 Okhotnik', 2019, 'High subsonic', 'About 2 t of weapons inside', 'Heavy stealth drone, still in testing', D('okhotnik'), { proto: 1 }],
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
     ['phl03', 'art', 'PHL-03', 2004, '60 km/h', '12 rockets, 300 mm, about 130 km', 'Heavy rocket launcher', G('t8', {})],
     ['phl16', 'art', 'PHL-16', 2019, '60 km/h', 'Rockets to 280+ km', 'Modular heavy rocket launcher', G('t8', { L: 12, top: 'pod2' })],
     ['pcl181', 'art', 'PCL-181', 2020, '100 km/h', '155 mm L52', 'Fast truck gun', G('t6', { L: 9.5, top: 'gun', arm: 1 })]],
    [['hq16', 'aa', 'HQ-16B', 2012, 'Truck', 'About 70 km', 'Medium-range cover', G('t6', { L: 9.5, top: 'cans', n: 6, ang: 1.45, long: 4.6 })],
     ['pgz09', 'aa', 'PGZ-09', 2009, '55 km/h', 'Twin 35 mm guns', 'Tracked gun that guards tanks', G('spaag', {})],
     ['hq22', 'aa', 'HQ-22', 2017, 'Truck', '4 missiles, about 100 to 170 km', 'Longer reach at a lower price', G('t8', {})],
     ['hq9', 'aa', 'HQ-9B', 2017, 'Truck', 'About 250 km', 'Long-range missile shield', G('t8', { L: 12, top: 'cans', n: 4, ang: 1.5, long: 6.8, big: 1 }), { abm: 1 }],
     ['hq17', 'aa', 'HQ-17A', 2019, '80 km/h', '8 missiles, about 15 km', 'Guards columns on the move', G('t6', { L: 9, top: 'tor' })]],
    [['j16', 'ftr', 'J-16', 2015, 'Mach 2', '30 mm gun, PL-15', 'Heavy two-seat strike fighter', J('flanker', { two: 1, paint: ['#5b646b', '#535c63', '#78828a'] })],
     ['j20', 'ftr', 'J-20', 2017, 'About Mach 2', 'PL-15 missiles inside', 'Long-range stealth fighter', J('j20', { paint: ['#5d666d', '#4d565d', '#6a737a'] })],
     ['j10c', 'ftr', 'J-10C', 2018, 'Mach 1.8 to 2', '23 mm gun, PL-15', 'Light multirole fighter', J('j10')],
     ['j35', 'ftr', 'J-35A', 2025, 'About Mach 1.8', 'Missiles carried inside', 'Newer medium stealth fighter', J('j35', { paint: ['#69737a', '#626c73', '#737d84'] })]],
    [['jh7', 'bmb', 'JH-7A', 2004, 'Mach 1.5', '23 mm gun, guided bombs', 'Two-seat strike jet', J('jh7', { paint: ['#9aa6ad', '#909ca3', '#a9b4ba'] })],
     ['h6k', 'bmb', 'H-6K', 2009, '1,050 km/h', '6 cruise missiles', 'Carries CJ-series missiles far out', J('h6', { paint: ['#8b959b', '#828c92', '#99a3a9'] })],
     ['h6n', 'bmb', 'H-6N', 2019, '1,050 km/h', 'Air-launched ballistic missile', 'Refuels in the air to reach further', J('h6'), { art: 'h6k' }],
     ['z10', 'bmb', 'Z-10', 2012, '270 km/h', '23 or 30 mm, HJ-10', 'Main Chinese attack helicopter', H('z10', { paint: ['#4f5748', '#495142', '#4f5748'] })]],
    [['wl2', 'drn', 'GJ-2 Wing Loong II', 2018, '370 km/h', '12 missiles or bombs', 'Reaper-size armed drone', D('wl2')],
     ['wl1', 'drn', 'GJ-1 Wing Loong', 2011, '280 km/h', '2 missiles or bombs', 'First Chinese armed drone in wide use', D('wl1')],
     ['gj11', 'drn', 'GJ-11 Sharp Sword', 2019, 'High subsonic', 'Bombs carried inside', 'Stealthy flying-wing drone', D('gj11', { paint: ['#70797f', '#697278', '#777f85'] })],
     ['sunflower', 'owa', 'Sunflower 200', 2023, '160 to 220 km/h', '40 kg warhead', 'Shahed-type drone; 2,000 km is the maker’s claim', D('shahed', { L: 3.2, paint: ['#8f9a8a', '#859080', '#8f9a8a'] }), S(2000, 190, 'drone')]],
    [['cj10', 'msl', 'CJ-10', 2006, 'High subsonic', 'About 500 kg warhead', 'Truck-launched cruise missile', X('cruise', { L: 6.8, r: .3, paint: ['#6d7a56', '#66724f', '#6d7a56'] }), S(1500, 900, 'cruise')],
     ['df26', 'msl', 'DF-26', 2016, 'Very high re-entry speed', 'Conventional warhead', 'Reaches 4,000 km, about as far as Guam', X('irbm', { L: 14, r: .7, paint: ['#66734f', '#5e6a48', '#66734f'] }), S(4000, 14000, 'ballistic')],
     ['df17', 'msl', 'DF-17', 2019, 'Over Mach 5', 'Hypersonic glide vehicle', 'Range put at 1,800 to 2,500 km', X('hgv', { L: 11, r: .5, wave: 1, paint: ['#66734f', '#5e6a48', '#66734f'] }), S(2000, 7000, 'hypersonic')],
     ['cj100', 'msl', 'CJ-100', 2020, 'Supersonic', 'Conventional warhead', 'Fast cruise missile, up to 2,000 km', X('fast', { L: 9, r: .4, paint: ['#e3e3dd', '#dadad4', '#e3e3dd'] }), S(2000, 3500, 'cruise')]]
  ],
  /* bought from both sides: what India, Türkiye, Egypt, the Gulf states and others really fly and drive. Plain ids are shared with the trees above */
  M: [
    [['mxrifle', 'inf', 'Rifle squad', 2019, 'On foot', 'SIG716 and AK-203 rifles', 'Takes and holds ground', M({ gun: 'm4' }), { art: 'eurifle' }], 'kornet', 'btr82',
     ['mxsof', 'at', 'FPV drone team', 2025, 'On foot', 'FPV attack drones, about 10 km', 'Special forces who fly bomb drones into tanks', M({ gun: 'sof' }), { art: 'eusof' }]],
    ['m1a1', ['t90s', 'tank', 'T-90S Bhishma', 2004, '60 km/h', '125 mm 2A46M', 'Russian design, built in India', G('mbt', { t: 'russ', era: 1 })], 'leclerc', 'leo2'],
    ['m777', 'pzh', 'himars', ['k9', 'art', 'K9 Vajra-T', 2018, '67 km/h', '155 mm L52, 40 km', 'Korean gun, built in India', G('spg', {})]], ['pantsir', 'patriot', 'thaad', 's400'], ['mirage', 'f16', 'su30', 'rafale'], ['jaguar', 'tornado', 'ka52', 'ah64'],
    ['tb2', 'wl2', 'sunflower', ['akinci', 'drn', 'Bayraktar Akıncı', 2021, '360 km/h', 'About 1.5 t of missiles and bombs', 'Heavy Turkish drone with twin propellers', D('akinci')], ['kizilelma', 'drn', 'Bayraktar Kızılelma', 2022, 'About Mach 0.9', 'Missiles carried inside', 'Turkish jet drone built for air combat', D('kizilelma'), { proto: 1 }]],
    [['som', 'msl', 'SOM', 2012, 'High subsonic', '230 kg warhead', 'Turkish cruise missile dropped by jets', X('storm', {}), S(250, 950, 'cruise', { art: 'taurus' })], 'storm', 'atacms', ['brahmos', 'msl', 'BrahMos', 2007, 'Mach 2.8', '200 to 300 kg warhead', 'Indian and Russian supersonic cruise missile', X('fast', { L: 8.4, r: .35 }), S(450, 3400, 'cruise')]], ['cn235', 'c130', 'il76', 'c17', 'a400m'],
    [['a50ei', 'aew', 'A-50EI Phalcon', 2009, '800 km/h', 'EL/W-2090 radar, fixed dome', 'Indian: Israeli radar on a Russian airframe', J('aew'), { eye: 330 }], ['s2000', 'aew', 'Saab 2000 Erieye', 2009, '665 km/h', 'Erieye radar beam', 'Pakistani: small and cheap to fly', J('aew'), { eye: 300 }], ['netra', 'aew', 'Netra Mk1', 2017, '830 km/h', 'Indian radar beam, 250+ km', 'First radar plane designed in India', J('aew'), { eye: 310 }], ['e7', 'aew', 'E-7T Peace Eagle', 2014, '850 km/h', 'MESA radar, 370+ km', 'Turkish Boeing 737 with a radar fin', J('aew'), { eye: 390, deep: 1 }]]
  ]
};
TREE.U.push([['c130h', 'car', 'C-130H Hercules', 1974, '590 km/h', '19 t of cargo', 'Old faithful of the airlift fleet', J('cargo'), { art: 'c130' }], ['c130', 'car', 'C-130J Super Hercules', 1999, '640 km/h', '19 t of cargo', 'Lands on dirt strips, feeds cut-off troops', J('cargo')], ['c17', 'car', 'C-17 Globemaster III', 1995, '830 km/h', '77 t of cargo', 'Carries a tank across an ocean', J('cargo')], ['c5m', 'car', 'C-5M Super Galaxy', 2009, '830 km/h', '127 t of cargo', 'Largest US airlifter', J('cargo')]]);
TREE.E.push([['c160', 'car', 'C-160 Transall', 1967, '510 km/h', '16 t of cargo', 'French and German workhorse', J('cargo')], ['cn235', 'car', 'CN-235', 1988, '450 km/h', '6 t of cargo', 'Small airlifter for short strips', J('cargo')], ['c295', 'car', 'C-295', 2001, '480 km/h', '9 t of cargo', 'Stretched CN-235', J('cargo')], ['a400m', 'car', 'A400M Atlas', 2013, '780 km/h', '37 t of cargo', 'European airlifter with four big propellers', J('cargo')]]);
TREE.R.push([['an26', 'car', 'An-26', 1970, '440 km/h', '5.5 t of cargo', 'Small twin-propeller airlifter', J('cargo')], ['an12', 'car', 'An-12', 1959, '570 km/h', '20 t of cargo', 'Old four-engine airlifter', J('cargo')], ['il76', 'car', 'Il-76MD-90A', 2015, '850 km/h', '60 t of cargo', 'Russian heavy airlifter', J('cargo')], ['an124', 'car', 'An-124 Ruslan', 1986, '800 km/h', '120 to 150 t of cargo', 'One of the largest cargo planes ever built', J('cargo')]]);
TREE.C.push([['y8', 'car', 'Y-8', 1981, '550 km/h', '20 t of cargo', 'Chinese version of the An-12', J('cargo')], ['y9', 'car', 'Y-9', 2012, '570 km/h', '25 t of cargo', 'Modern four-propeller airlifter', J('cargo')], ['y20', 'car', 'Y-20A', 2016, '800 km/h', '55 to 66 t of cargo', 'Chinese heavy airlifter', J('cargo')], ['y20b', 'car', 'Y-20B', 2023, '800 km/h', '66 t class', 'New Chinese WS-20 engines, longer reach', J('cargo')]]);
/* Radar planes. eye is how far they see on the map, a game value guided by published radar ranges; deep means they find stealth aircraft sooner */
TREE.U.push([['e2c', 'aew', 'E-2C Hawkeye', 1973, '600 km/h', 'APS-145 radar', 'Small radar plane from carriers and short strips', J('aew'), { eye: 290 }], ['e3', 'aew', 'E-3 Sentry', 1977, '850 km/h', 'APY-1/2 radar, over 400 km', 'Flying command post with a spinning dome', J('aew'), { eye: 350 }], ['e3g', 'aew', 'E-3G Sentry', 2015, '850 km/h', 'APY-2 radar, new computers', 'Sentry with modern computers and links', J('aew'), { eye: 375 }], ['e2d', 'aew', 'E-2D Advanced Hawkeye', 2014, '600 km/h', 'APY-9 UHF radar', 'Its long radar waves help against stealth', J('aew'), { eye: 390, deep: 1 }]]);
TREE.E.push([['e3f', 'aew', 'E-3F SDCA', 1991, '850 km/h', 'APY-2 radar, over 400 km', 'French Sentry with bigger engines', J('aew'), { eye: 340 }], ['s340', 'aew', 'Saab 340 Erieye', 1997, '525 km/h', 'Erieye radar beam', 'Swedish: a radar beam on a small airliner', J('aew'), { eye: 290 }], ['emb145', 'aew', 'EMB-145H Erieye', 2009, '830 km/h', 'Erieye radar beam', 'Greek: jet speed and height for the same radar', J('aew'), { eye: 325 }], ['globaleye', 'aew', 'Saab GlobalEye', 2020, 'High subsonic', 'Erieye ER radar, 550 km class', 'Watches air, sea and ground for 11 hours', J('aew'), { eye: 420, deep: 1 }]]);
TREE.R.push([['tu126', 'aew', 'Tu-126', 1965, '790 km/h', 'Liana radar', 'First Soviet radar plane, long retired', J('aew'), { eye: 270 }], ['a50', 'aew', 'A-50', 1984, '800 km/h', 'Shmel radar', 'Radar dome on an Il-76', J('aew'), { eye: 320 }], ['a50u', 'aew', 'A-50U', 2012, '800 km/h', 'Shmel-M radar, digital', 'Main Russian radar plane, few left', J('aew'), { eye: 360 }], ['a100', 'aew', 'A-100 Premier', 2017, '800 km/h', 'Premier radar', 'Planned successor, still in testing', J('aew'), { eye: 410, deep: 1, proto: 1 }]]);
TREE.C.push([['kj200', 'aew', 'KJ-200', 2005, '550 km/h', 'Radar beam on a Y-8', 'Light radar plane', J('aew'), { eye: 290 }], ['kj2000', 'aew', 'KJ-2000', 2004, '800 km/h', 'Fixed radar dome, 470 km', 'Large radar plane on an Il-76', J('aew'), { eye: 365 }], ['kj500', 'aew', 'KJ-500', 2014, '550 km/h', 'Fixed radar dome, 470 km', 'The most numerous Chinese radar plane', J('aew'), { eye: 380 }], ['kj500a', 'aew', 'KJ-500A', 2020, '550 km/h', 'Fixed radar dome, 470 km', 'Refuels in the air and stays up longer', J('aew'), { eye: 395 }], ['kj600', 'aew', 'KJ-600', 2020, 'Propeller speed', 'Radar for aircraft carriers', 'Carrier radar plane, few details public', J('aew'), { eye: 405, deep: 1, proto: 1 }]]);
/* Fighting quality, 1 to 1.35. Newer usually means better; these are set by hand where the year misleads. Game values. */
const GRADE = { t90s: 1.15, cnrifle: 1, hj12: 1.07, zbl08: 1.15, cnsof: 1.22, eurifle: 1, nlaw: 1.07, okhotnik: 1.22, orion: 1, lancet: 1.08, geran: 1.12, yfq42: 1.22, mq9: 1.08, switch: 1.11, lucas: 1.13, gj11: 1.22, sunflower: 1.1, wl2: 1.13, sancar: 1.2,
  m60a3: .94, avenger: 1, mshorad: 1.08, patriot: 1.17, thaad: 1.23, gepard: 1, skyranger: 1.07, irist: 1.15, sampt: 1.22, pantsir: 1.02, buk: 1.1, s350: 1.16, s400: 1.23, pgz09: 1, hq17: 1.06, hq16: 1.11, hq22: 1.16, hq9: 1.23, tu160: 1.23, s340: 1, e3f: 1.08, emb145: 1.12, globaleye: 1.23, e2c: 1, e3: 1.09, e3g: 1.16, e2d: 1.23, kj200: 1, kj2000: 1.06,
  zumwalt: 1.14, burke1: 1.07, burke2a: 1.11, perry: 1, burke3: 1.27, lafayette: 1, f125: 1.05, horizon: 1.13, fremm: 1.18, fdi: 1.23, type23: 1, type31: 1.07, type45: 1.17, type26: 1.23, mogami: 1.13, maya: 1.25, asagiri: 1, takanami: 1.07, t053: .96, t054a: 1.04, t054b: 1.1, t052d: 1.18, t055: 1.29, rajput: 1, shivalik: 1.07, nilgiri: 1.14, kolkata: 1.17, visakh: 1.23, yavuz: 1, ada: 1.04, barbaros: 1.09, istanbul: 1.18, alvand: .9, jamaran: .95, sahand: 1, dena: 1.04,
  losangeles: 1.05, virginia: 1.14, ohio: 1.17, seawolf: 1.23, virginia5: 1.3, ghadir: .8, nahang: .84, fateh: .92, tareq: 1.02, triomphant: 1.13, scorpene: 1.06, rubis: 1, suffren: 1.23, sindhu: 1, shishumar: 1.03, kalvari: 1.1, arihant: 1.17, borei: 1.15, yasen: 1.21, yasenm: 1.26, akula: 1.08, kilo: 1, f16: 1.05, f22: 1.35, f35: 1.32, f15ex: 1.2, j20: 1.27, j35: 1.25, su57: 1.22, su35: 1.17, su30: 1.1, j16: 1.15, j10c: 1.12, typhoon: 1.2, rafale: 1.2, gripen: 1.18, mirage: 1.02, mig29: 1, m1a1: 1.12, bradley: 1, sepv3: 1.28, leo2: 1.28, leclerc: 1.18, chal2: 1.18, cv90: 1, bmp3: 1, t72b3: 1.05, t80bvm: 1.13, t90m: 1.2, t96a: 1.02, zbd04: 1, t99a: 1.2, t15: 1.05, b2: 1.3, b1b: 1.15, ah64: 1.2, a10: 1.1 };
/* Fleets belong to a country, not to a type: nobody builds another navy's ships. Same columns as TREE, three branches: warships, submarines, sea drones.
   sam: how many missiles or aircraft one ship can fire at before it must reload, abm as on land, land: cruise missiles it can launch at once, all game values.
   proto: planned, being built or in testing. deep: runs under water */
const A = () => ({ k: 'sea' });
const NAVY = {
  U: [[['perry', 'ship', 'Perry class', 1977, '29 knots', '76 mm gun, SM-1 missiles', 'Cold War escort frigate', A(), { sam: 1 }], ['burke1', 'ship', 'Burke Flight I', 1991, '30 knots', '90 launch cells, 127 mm gun', 'First Aegis destroyer of the class', A(), { sam: 4, abm: 1, land: 2 }], ['burke2a', 'ship', 'Burke Flight IIA', 2000, '30 knots', '96 launch cells, 2 helicopters', 'Adds helicopters to hunt submarines', A(), { sam: 4, abm: 1, land: 2 }], ['zumwalt', 'ship', 'Zumwalt class', 2016, '30 knots', '80 launch cells', 'Stealth destroyer, only three built', A(), { sam: 4, land: 3, hide: .6 }], ['burke3', 'ship', 'Burke Flight III', 2023, '30 knots', '96 launch cells, SPY-6 radar', 'New radar, best air defence at sea', A(), { sam: 6, abm: 2, land: 2 }]],
    [['losangeles', 'sub', 'Los Angeles class', 1976, '30 knots', 'Torpedoes, 12 Tomahawk tubes', 'Nuclear attack submarine', A(), { land: 1 }], ['virginia', 'sub', 'Virginia class', 2004, '25 knots', 'Torpedoes, 12 Tomahawk', 'Quiet and good near the shore', A(), { land: 1 }], ['ohio', 'sub', 'Ohio class SSGN', 2007, '20 knots', 'Up to 154 Tomahawk', 'Missile submarine rebuilt for cruise missiles', A(), { land: 6 }], ['seawolf', 'sub', 'Seawolf class', 1997, '35 knots', '8 torpedo tubes', 'Fast, deep and quiet. Only three built', A(), { land: 1 }], ['virginia5', 'sub', 'Virginia Block V', 2027, '25 knots', 'Torpedoes, 40 Tomahawk', 'Longer hull with four more missile tubes', A(), { land: 4, proto: 1 }]],
    [['seahunter', 'usv', 'Sea Hunter', 2016, '27 knots', 'Submarine-hunting sonar', 'Robot ship that crosses oceans alone', A(), { asw: 2 }], ['ghostfleet', 'usv', 'Overlord Ranger', 2021, '35 knots', 'Missile container on deck', 'Fast supply boat turned robot missile ship', A(), { land: 1 }], ['orcaxl', 'usv', 'Orca XLUUV', 2023, '8 knots', 'Sea mines', 'Submarine-size robot with a 6,500 nautical mile reach', A(), { deep: 1 }], ['corsair', 'usv', 'Saronic Corsair', 2025, '35 knots', '450 kg payload', 'Small robot boat, sent in packs', A(), { ram: 1 }]]],
  E: [[['lafayette', 'ship', 'La Fayette class', 1996, '25 knots', '8 Exocet, 100 mm gun', 'First stealth-shaped frigate', A(), { sam: 1, hide: .7 }], ['f125', 'ship', 'Baden-Württemberg class', 2019, '26 knots', '127 mm gun, 8 Harpoon', 'German frigate for long patrols', A(), { sam: 1 }], ['horizon', 'ship', 'Horizon class', 2008, '29 knots', '48 Aster missiles', 'French and Italian air defence ship', A(), { sam: 5, abm: 1 }], ['fremm', 'ship', 'FREMM Aquitaine', 2012, '27 knots', '16 Aster, 16 cruise missiles', 'Quiet submarine hunter', A(), { sam: 3, land: 2, asw: 1.4 }], ['fdi', 'ship', 'FDI Amiral Ronarc’h', 2025, '27 knots', '16 to 32 Aster, 8 Exocet', 'Newest French frigate, flat radar panels', A(), { sam: 4, abm: 1, asw: 1.4 }]],
    [['rubis', 'sub', 'Rubis class', 1983, '25 knots', 'Torpedoes, Exocet', 'Smallest nuclear attack submarine', A()], ['scorpene', 'sub', 'Scorpène class', 2005, '20 knots', 'Torpedoes, Exocet', 'Quiet diesel-electric boat for export', A()], ['triomphant', 'sub', 'Triomphant class', 1997, '25 knots', '16 M51 missiles (never used here)', 'French nuclear deterrent. Fights with torpedoes', A(), { hide: .8 }], ['suffren', 'sub', 'Suffren class', 2022, '25 knots', 'Torpedoes, Exocet, MdCN', 'New attack submarine with cruise missiles', A(), { land: 2 }]],
    [['magura5', 'usv', 'Magura V5', 2023, '42 knots', 'About 250 kg warhead', 'Ukrainian drone boat that sank warships', A(), { ram: 1 }], ['seababy', 'usv', 'Sea Baby', 2023, '48 knots', 'About 850 kg warhead', 'Ukrainian heavy drone boat', A(), { ram: 1 }], ['greyshark', 'usv', 'Greyshark', 2025, '10 knots', 'Sonar', 'German underwater scout drone', A(), { deep: 1, asw: 1.6, proto: 1 }], ['magura7', 'usv', 'Magura V7', 2025, '39 knots', '2 anti-aircraft missiles', 'Drone boat reported to have shot down jets', A(), { sam: 1 }]]],
  K: [[['type23', 'ship', 'Type 23 Duke class', 1990, '28 knots', '32 Sea Ceptor, 114 mm gun', 'Submarine hunter', A(), { sam: 2, asw: 1.4 }], ['type31', 'ship', 'Type 31 Inspiration class', 2027, '28 knots', '57 mm and 40 mm guns, Sea Ceptor', 'Affordable frigate, being built', A(), { sam: 2, proto: 1 }], ['type45', 'ship', 'Type 45 Daring class', 2009, '30 knots', '48 Aster missiles', 'Air defence destroyer', A(), { sam: 5, abm: 1 }], ['type26', 'ship', 'Type 26 City class', 2028, '26 knots', '48 Sea Ceptor, 24 strike cells', 'Very quiet frigate, being built', A(), { sam: 4, land: 2, asw: 1.6, proto: 1 }]],
    [['swiftsure', 'sub', 'Swiftsure class', 1973, '28 knots', '5 torpedo tubes', 'Cold War hunter', A()], ['trafalgar', 'sub', 'Trafalgar class', 1983, '30 knots', 'Torpedoes, Tomahawk', 'Quieter follow-on', A(), { land: 1 }], ['vanguard', 'sub', 'Vanguard class', 1993, '25 knots', 'Trident missiles (never used here)', 'British nuclear deterrent. Fights with torpedoes', A(), { hide: .8 }], ['astute', 'sub', 'Astute class', 2010, '29 knots', 'Up to 38 torpedoes and Tomahawk', 'Most capable British attack submarine', A(), { land: 2 }]],
    ['magura5', 'seababy', 'greyshark', 'magura7']],
  J: [[['asagiri', 'ship', 'Asagiri class', 1988, '30 knots', 'Sea Sparrow, 76 mm gun', 'General escort destroyer', A(), { sam: 1 }], ['takanami', 'ship', 'Takanami class', 2003, '30 knots', '32 launch cells, 127 mm gun', 'Improved escort destroyer', A(), { sam: 2 }], ['mogami', 'ship', 'Mogami class', 2022, '30 knots', '127 mm gun, mine drones', 'Compact stealth frigate with a small crew', A(), { sam: 2, hide: .7 }], ['maya', 'ship', 'Maya class', 2020, '30 knots', '96 launch cells, SM-3', 'Aegis destroyer that stops ballistic missiles', A(), { sam: 6, abm: 2 }]],
    [['oyashio', 'sub', 'Oyashio class', 1998, '20 knots', '6 torpedo tubes, Harpoon', 'Diesel-electric boat', A()], ['soryu', 'sub', 'Sōryū class', 2009, '20 knots', '6 torpedo tubes, Harpoon', 'Air-independent engines, stays down for weeks', A()], ['soryuli', 'sub', 'Sōryū class, lithium', 2020, '20 knots', '6 torpedo tubes, Harpoon', 'First submarine with lithium-ion batteries', A()], ['taigei', 'sub', 'Taigei class', 2022, '20 knots', 'Type 18 torpedoes, Harpoon', 'Newest Japanese boat', A(), { hide: .8 }]],
    ['seahunter', 'ghostfleet', 'orcaxl', 'corsair']],
  R: [[['udaloy', 'ship', 'Udaloy class', 1980, '29 knots', 'Anti-submarine missiles, two 100 mm guns', 'Large submarine hunter', A(), { sam: 2, asw: 1.4 }], ['stereg', 'ship', 'Steregushchiy class', 2007, '27 knots', '12 Redut cells, 100 mm gun', 'Corvette for home waters', A(), { sam: 2 }], ['grigor', 'ship', 'Admiral Grigorovich class', 2016, '30 knots', '24 Shtil, 8 Kalibr', 'Black Sea frigate', A(), { sam: 3, land: 1 }], ['gorshkov', 'ship', 'Admiral Gorshkov class', 2018, '29 knots', '32 Redut, 16 strike cells', 'Carries Kalibr, Onyx and Zircon', A(), { sam: 4, land: 2 }], ['gorshkov2', 'ship', 'Gorshkov, 32 cells', 2027, '29 knots', '32 Redut, 32 strike cells', 'Later ships with twice the strike missiles', A(), { sam: 4, land: 4, proto: 1 }]],
    [['kilo', 'sub', 'Kilo class', 1982, '20 knots', '6 torpedo tubes, Kalibr on newer boats', 'Quiet diesel-electric boat', A(), { land: 1 }], ['akula', 'sub', 'Akula class', 1986, '33 knots', '8 torpedo tubes', 'Nuclear attack submarine', A()], ['borei', 'sub', 'Borei class', 2013, '29 knots', '16 Bulava missiles (never used here)', 'Russian nuclear deterrent. Fights with torpedoes', A(), { hide: .8 }], ['yasen', 'sub', 'Yasen class', 2014, '31 knots', '32 cruise missiles', 'Cruise missile submarine', A(), { land: 4 }], ['yasenm', 'sub', 'Yasen-M class', 2021, '31 knots', '32 cruise missiles', 'Shorter, quieter and newer', A(), { land: 4, hide: .8 }]],
    [['cefalop', 'usv', 'Cephalopod', 2020, 'Slow', '2 light torpedoes', 'Underwater hunter drone, estimates only', A(), { deep: 1, asw: 1.6, proto: 1 }], ['oduvan', 'usv', 'Oduvanchik', 2023, '43 knots', '600 kg warhead claimed', 'Attack boat steered by wire or satellite', A(), { ram: 1 }], ['orkan', 'usv', 'Orkan', 2024, '43 knots', '250 kg warhead claimed', 'Smaller and harder to spot', A(), { ram: 1 }], ['poseidon', 'usv', 'Poseidon', 2027, 'Up to 70 knots claimed', 'Conventional charge here (nuclear in reality)', 'Giant torpedo drone, still in testing', A(), { ram: 2, deep: 1, proto: 1 }]]],
  C: [[['t053', 'ship', 'Type 053H3', 1998, '28 knots', '100 mm guns, 8 YJ-83', 'Older light frigate', A(), { sam: 1 }], ['t054a', 'ship', 'Type 054A', 2008, '27 knots', '32 launch cells, 76 mm gun', 'Backbone frigate, about 40 built', A(), { sam: 3 }], ['t054b', 'ship', 'Type 054B', 2025, '28 knots', '32 launch cells, 100 mm gun', 'Larger frigate with a new radar', A(), { sam: 3, asw: 1.4 }], ['t052d', 'ship', 'Type 052D', 2014, '30 knots', '64 launch cells, 130 mm gun', 'Main Chinese destroyer', A(), { sam: 5, abm: 1, land: 2 }], ['t055', 'ship', 'Type 055', 2020, '30 knots', '112 launch cells, 130 mm gun', 'Largest modern destroyer in Asia', A(), { sam: 6, abm: 2, land: 3 }]],
    [['t039', 'sub', 'Type 039 Song class', 1999, '22 knots', '6 torpedo tubes', 'First modern Chinese diesel boat', A()], ['t039a', 'sub', 'Type 039A Yuan class', 2006, '20 knots', '6 torpedo tubes', 'Air-independent engines, very quiet', A()], ['t093', 'sub', 'Type 093 Shang class', 2006, '30 knots', 'Torpedoes, anti-ship missiles', 'Nuclear attack submarine', A()], ['t094', 'sub', 'Type 094 Jin class', 2007, '20 knots', '12 JL missiles (never used here)', 'Chinese nuclear deterrent. Fights with torpedoes', A(), { hide: .8 }], ['t093b', 'sub', 'Type 093B', 2024, '30 knots', 'Torpedoes, vertical launch cells', 'Newest attack boat; details are estimates', A(), { land: 3 }]],
    [['jari15', 'usv', 'JARI-USV', 2018, '42 knots', '30 mm gun, 8 small cells', '15 m robot patrol boat', A(), { sam: 1 }], ['hsu001', 'usv', 'HSU-001', 2019, '8 knots', 'Sensors and small payloads', 'Underwater scout drone', A(), { deep: 1, asw: 1.6 }], ['orca', 'usv', 'JARI-USV-A Orca', 2024, '40 knots', 'Launch cells, torpedoes, helicopter deck', '58 m robot warship', A(), { sam: 2, land: 1, asw: 1.4, proto: 1 }], ['ajx002', 'usv', 'AJX002', 2025, 'Slow', 'Sea mines', '18 m underwater drone shown in Beijing', A(), { deep: 1 }]]],
  P: [[['alvand', 'ship', 'Alvand class', 1971, '39 knots', '114 mm gun, anti-ship missiles', 'British-built, older than its crew', A(), { sam: 0 }], ['jamaran', 'ship', 'Jamaran', 2010, '28 knots', '76 mm gun, 4 Noor missiles', 'First frigate built in Iran', A(), { sam: 1 }], ['sahand', 'ship', 'Sahand', 2018, '28 knots', '76 mm gun, 8 Qader missiles', 'Improved Moudge class', A(), { sam: 1 }], ['dena', 'ship', 'Dena', 2021, '28 knots', '76 mm gun, Qader missiles', 'Later Moudge class; reported sunk in 2026', A(), { sam: 1 }]],
    [['ghadir', 'sub', 'Ghadir class', 2007, '11 knots', '2 torpedo tubes', 'Midget submarine for shallow water', A(), { hide: .7 }], ['nahang', 'sub', 'Nahang', 2006, '8 knots', 'Torpedoes or divers', 'Single experimental midget', A(), { hide: .7 }], ['fateh', 'sub', 'Fateh class', 2019, '14 knots', '4 torpedo tubes', 'Coastal submarine designed in Iran', A()], ['tareq', 'sub', 'Tareq (Kilo) class', 1992, '20 knots', '6 torpedo tubes', 'Russian-built, largest in the fleet', A(), { art: 'kilo' }]],
    ['cefalop', 'oduvan', 'orkan']],
  I: [[['rajput', 'ship', 'Rajput class', 1980, '35 knots', '76 mm gun, BrahMos on some ships', 'Soviet-built destroyer', A(), { sam: 1, land: 1 }], ['shivalik', 'ship', 'Shivalik class', 2010, '32 knots', '8 BrahMos, 24 Shtil', 'First Indian stealth frigate', A(), { sam: 3, land: 1 }], ['nilgiri', 'ship', 'Nilgiri class', 2025, '28 knots', '32 Barak 8, 8 BrahMos', 'New stealth frigate', A(), { sam: 4, land: 1 }], ['kolkata', 'ship', 'Kolkata class', 2014, '30 knots', '32 Barak 8, 16 BrahMos', 'Guided-missile destroyer', A(), { sam: 4, land: 2 }], ['visakh', 'ship', 'Visakhapatnam class', 2021, '30 knots', '32 Barak 8, 16 BrahMos', 'Stealthier Kolkata', A(), { sam: 4, land: 2, abm: 1 }]],
    [['sindhu', 'sub', 'Sindhughosh class', 1986, '17 knots', '6 torpedo tubes, Klub', 'Indian Kilo class', A(), { art: 'kilo', land: 1 }], ['shishumar', 'sub', 'Shishumar class', 1986, '22 knots', '8 torpedo tubes', 'German Type 209 design', A()], ['kalvari', 'sub', 'Kalvari class', 2017, '20 knots', 'Torpedoes, Exocet', 'Scorpène built in Mumbai', A()], ['arihant', 'sub', 'Arihant class', 2016, '24 knots', 'K-15 and K-4 missiles (never used here)', 'Indian nuclear deterrent. Fights with torpedoes', A(), { hide: .8 }]],
    [['matangi', 'usv', 'Matangi', 2024, 'Boat speed', 'Cameras and sensors', 'Indian robot patrol boat', A(), {}], ['magura5', 'usv', '', 0]]],
  T: [[['yavuz', 'ship', 'Yavuz class', 1987, '27 knots', '127 mm gun, Harpoon', 'German MEKO 200 frigate', A(), { sam: 1 }], ['ada', 'ship', 'Ada class', 2011, '29 knots', '76 mm gun, 8 Atmaca or Harpoon', 'First warship designed in Türkiye', A(), { sam: 1, hide: .8 }], ['barbaros', 'ship', 'Barbaros class', 1997, '32 knots', '127 mm gun, 16 launch cells', 'Improved MEKO 200', A(), { sam: 2 }], ['istanbul', 'ship', 'İstanbul class', 2024, '29 knots', '16 MİDLAS cells, 16 Atmaca', 'First frigate designed in Türkiye', A(), { sam: 3 }]],
    [['atilay', 'sub', 'Atılay class', 1976, '22 knots', '8 torpedo tubes', 'German Type 209/1200', A()], ['preveze', 'sub', 'Preveze class', 1994, '22 knots', '8 torpedo tubes, Harpoon', 'Type 209/1400', A()], ['gur', 'sub', 'Gür class', 2003, '22 knots', '8 torpedo tubes, Harpoon', 'Improved Preveze', A()], ['reis', 'sub', 'Reis class', 2024, '20 knots', '8 torpedo tubes, Atmaca', 'Air-independent Type 214', A(), { hide: .8 }]],
    [['ulaq', 'usv', 'ULAQ', 2021, '35 knots', '4 Cirit, 2 L-UMTAS missiles', 'First armed robot boat from Türkiye', A(), {}], ['marlin', 'usv', 'Marlin', 2022, '36 knots', 'Torpedo or missiles', 'Robot boat that hunts submarines', A(), { asw: 1.6 }], ['sancar', 'usv', 'Sancar', 2023, '40 knots', 'Missiles, 12.7 mm gun', 'Newer robot patrol boat', A(), {}]]]
};
NAVY.I[2] = [NAVY.I[2][0], 'ulaq', 'sancar'];
const UNIT = {};
const enter = (rows, n, bi, keep) => { const name = q => { const o = q[8] || {}; UNIT[q[0]] = { id: q[0], c: q[1], name: q[2], year: q[3], speed: q[4], arm: q[5], role: q[6], m: q[7], s: o.km ? o : null, abm: o.abm || 0, art: o.art, sam: o.sam || 0, land: o.land || 0, eye: o.eye || 0, radar: !!o.eye, deep: !!o.deep, asw: o.asw || 1, hide: o.hide || 1, ram: o.ram || 0, proto: !!o.proto, n, b: bi, t: 0, q: 1 }; };
  const own = rows.filter(q => typeof q !== 'string'); own.forEach(name); if (!keep) rows.sort((x, y) => (x[3] || 0) - (y[3] || 0));
  rows.forEach((q, t) => { if (typeof q !== 'string') Object.assign(UNIT[q[0]], { t, q: GRADE[q[0]] || 1 + .22 * t / Math.max(1, rows.length - 1) }); });
  /* every branch runs from the weakest to the best */
  if (!keep) { rows.sort((x, y) => UNIT[x[0]].q - UNIT[y[0]].q); rows.forEach((q, t) => UNIT[q[0]].t = t); } };
for (const n in TREE) TREE[n].forEach((b, bi) => enter(b, n, bi, n === 'M' || bi === 8));
for (const n in NAVY) NAVY[n].forEach((b, i) => enter(b, n, 10 + i, b.some(q => typeof q === 'string')));
for (const u of Object.values(UNIT)) if (['ship', 'sub', 'usv'].includes(u.c)) { u.naval = u.c === 'sub' || u.deep ? 'sub' : 'surface'; u.kn = +(u.speed.match(/(\d+) knots/)?.[1] || 10); }

/* Countries come in three kinds, shown only by a symbol. The kind decides which units you can ever build. rows: the family trees it holds */
const TYPE = {
  a: { rows: ['U', 'E'], perk: [['radar', 'Radar sees 20% further'], ['plane', 'Planes rearm 30% faster'], ['lab', 'Research runs 15% faster']], air: 1.3, eye: 1.2, lab: 1.15 },
  b: { rows: ['R', 'C'], perk: [['missile', 'Missiles and drones cost 20% less'], ['tank', 'Armour builds 25% faster'], ['power', 'Each city adds 1 GW more']], arms: .8, tank: 1.25, grid: 1 },
  c: { rows: ['M'], perk: [['coin', 'Cities earn 40% more'], ['swap', 'Better prices on the market'], ['shield', 'Air defence costs 20% less']], city: 1.4, deal: 1, aa: .8 }
};
/* Research lines: each line is one job, weakest first, ending with the best in real service. You must research a line in order.
   Same branch order as BRANCHES. Line name, then ids. Type c buys from everyone, so its lines also borrow exported designs from the other lists. */
const LINES = {
  a: [[['Line infantry', 'usrifle', 'eurifle', 'stryker', 'boxer'], ['Anti-tank', 'nlaw', 'javelin', 'ussof', 'eusof']],
      [['Infantry fighting vehicles', 'bradley', 'cv90'], ['Main battle tanks', 'm60a3', 'm1a1', 'chal2', 'leclerc', 'leo2', 'sepv3']],
      [['Guns', 'm109a6', 'm777', 'caesar', 'pzh', 'm109a7', 'rch155'], ['Rockets', 'm270', 'himars']],
      [['Short range', 'avenger', 'gepard', 'skyranger', 'mshorad'], ['Long range', 'irist', 'sampt', 'patriot', 'thaad']],
      [['Multirole', 'f16', 'mirage', 'gripen', 'rafale', 'f35'], ['Air superiority', 'typhoon', 'f15ex', 'f22']],
      [['Close support', 'jaguar', 'a10', 'tiger', 'ah64'], ['Deep strike and bombers', 'tornado', 'm2000d', 'b1b', 'b2']],
      [['Recon and strike', 'harfang', 'mq1', 'tb2', 'mq9', 'yfq42'], ['One-way attack', 'switch', 'liutyi', 'lucas', 'hx2']],
      [['Ballistic', 'atacms', 'darkeagle'], ['Cruise', 'taurus', 'storm', 'jassm', 'mdcn', 'tomahawk', 'flamingo']],
      [['Tactical airlift', 'c160', 'cn235', 'c295', 'c130h', 'c130'], ['Heavy airlift', 'a400m', 'c17', 'c5m']],
      [['Propeller radar planes', 's340', 'e2c', 'e2d'], ['Jet radar planes', 'e3f', 'e3', 'emb145', 'e3g', 'globaleye']]],
  b: [[['Line infantry', 'rurifle', 'cnrifle', 'btr82', 'zbl08'], ['Anti-tank', 'kornet', 'hj12', 'rusof', 'cnsof']],
      [['Infantry fighting vehicles', 'bmp3', 'zbd04', 't15'], ['Main battle tanks', 't96a', 't72b3', 't80bvm', 't90m', 't99a']],
      [['Guns', 'msta', 'plz05', 'pcl181', 'koalitsiya'], ['Rockets', 'phl03', 'tos', 'tornados', 'phl16']],
      [['Short range', 'pgz09', 'pantsir', 'hq17'], ['Long range', 'hq16', 'buk', 'hq22', 's350', 'hq9', 's400']],
      [['Multirole', 'mig29', 'j10c', 'su30', 'j16', 'j35'], ['Air superiority', 'su35', 'su57', 'j20']],
      [['Close support', 'su25', 'z10', 'ka52'], ['Deep strike and bombers', 'jh7', 'h6k', 'su34', 'h6n', 'tu160']],
      [['Recon and strike', 'wl1', 'orion', 'wl2', 'okhotnik', 'gj11'], ['One-way attack', 'lancet', 'sunflower', 'geran']],
      [['Ballistic', 'iskander', 'df17', 'kinzhal', 'df26'], ['Cruise', 'cj10', 'kalibr', 'kh101', 'cj100']],
      [['Tactical airlift', 'an26', 'y8', 'an12', 'y9'], ['Heavy airlift', 'il76', 'y20', 'y20b', 'an124']],
      [['Propeller radar planes', 'tu126', 'kj200', 'kj500', 'kj500a', 'kj600'], ['Jet radar planes', 'a50', 'kj2000', 'a50u', 'a100']]],
  c: [[['Line infantry', 'mxrifle', 'stryker', 'btr82'], ['Anti-tank', 'nlaw', 'kornet', 'javelin', 'mxsof']],
      [['Infantry fighting vehicles', 'bradley', 'bmp3'], ['Main battle tanks', 'm1a1', 't90s', 'leclerc', 'leo2']],
      [['Guns', 'm777', 'caesar', 'pzh', 'k9'], ['Rockets', 'm270', 'tos', 'himars']],
      [['Short range', 'avenger', 'pantsir'], ['Long range', 'irist', 'patriot', 'thaad', 's400']],
      [['Multirole', 'mig29', 'f16', 'mirage', 'su30', 'rafale']],
      [['Strike jets', 'jaguar', 'su25', 'tornado'], ['Attack helicopters', 'z10', 'ka52', 'ah64']],
      [['Recon and strike', 'wl1', 'tb2', 'wl2', 'akinci', 'kizilelma'], ['One-way attack', 'sunflower']],
      [['Ballistic', 'atacms', 'iskander'], ['Cruise', 'som', 'taurus', 'storm', 'brahmos']],
      [['Tactical airlift', 'cn235', 'c295', 'c130h', 'c130'], ['Heavy airlift', 'a400m', 'il76', 'c17']],
      [['Propeller radar planes', 's340', 'e2c', 's2000'], ['Jet radar planes', 'a50ei', 'emb145', 'netra', 'e7']]]
};
/* quality rises along a line: the same numbers as before, handed out in line order */
for (const k of ['a', 'b']) for (const l of LINES[k].flat()) { const ids = l.slice(1), q = ids.map(i => UNIT[i].q).sort((x, y) => x - y); ids.forEach((id, t) => Object.assign(UNIT[id], { t, q: q[t] })); }
/* toughness (hx) and punch (ax) against the class average, from real-world reputation. Game values */
const HX = { a10: 1.8, su25: 1.5, su34: 1.2, b1b: 1.2, tu160: 1.25, b2: 1.1, c17: 1.4, il76: 1.3, y20: 1.3, a400m: 1.15, ah64: 1.3, ka52: 1.25, z10: 1.05, tiger: 1.1, f22: .85, f35: .85, j20: .85, j35: .85, su57: .9, mq9: .8, tb2: .7, wl2: .75, orion: .8, gj11: .85, t15: 1.15, sepv3: 1.1, leo2: 1.08, chal2: 1.12, t90m: 1.05 }, AX = { a10: 1.25, su25: 1.1, ah64: 1.15, ka52: 1.1, b2: 1.15, tu160: 1.1, f22: 1.15, su57: 1.05 };
for (const id in UNIT) { if (HX[id]) UNIT[id].hx = HX[id]; if (AX[id]) UNIT[id].ax = AX[id]; }
/* a line can need the first design of another line first: you learn a basic fighter before bombers. Line name -> line it needs */
const NEEDS = { 'Anti-tank': 'Line infantry', 'Main battle tanks': 'Infantry fighting vehicles', 'Rockets': 'Guns', 'Long range': 'Short range', 'Air superiority': 'Multirole', 'Close support': 'Multirole', 'Strike jets': 'Multirole', 'Deep strike and bombers': 'Multirole', 'Attack helicopters': 'Tactical airlift', 'One-way attack': 'Recon and strike', 'Cruise': 'Ballistic', 'Heavy airlift': 'Tactical airlift', 'Propeller radar planes': 'Tactical airlift', 'Jet radar planes': 'Propeller radar planes' };
const KIN = {}, LINE = {}; for (const k in TYPE) { KIN[k] = LINES[k].map(B => B.map(l => l.slice(1))); LINE[k] = LINES[k].map(B => B.map(l => l[0])); }
const lineName = (s, b, i) => b > 9 ? '' : LINE[LAND[s].k][b][i] || '';
const SLOT = {}; for (const k in KIN) { SLOT[k] = {}; KIN[k].forEach((R, b) => R.forEach((r, i) => r.forEach((id, t) => SLOT[k][id] = { b, r: i, t, n: r.length, line: LINE[k][b][i], prev: r[t - 1] || null }))); for (const id in SLOT[k]) { const q = SLOT[k][id], need = q.t === 0 && NEEDS[q.line]; if (need) { KIN[k].forEach((R, b) => R.forEach((r, i) => { if (LINE[k][b][i] === need && r[0]) q.also = r[0]; })); } } }
const FLEET = {}, BERTH = {}; for (const n in NAVY) { FLEET[n] = NAVY[n].map(r => r.map(q => typeof q === 'string' ? q : q[0])); BERTH[n] = {}; FLEET[n].forEach((r, i) => r.forEach((id, t) => BERTH[n][id] = { b: 10 + i, r: 0, t, prev: r[t - 1] || null })); }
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
for (const s in LAND) LAND[s].navy = s;
/* smaller fleets use the yard they really buy from most; everyone else gets Turkish exports. An approximation */
const BUYS = { U: 'CA KR TW PH CO MX', E: 'IS ES IT DE NO SE FI LV PL UA RO GR EG MA NL BE PT DK BG HR SI LT EE IE SA AE MY', C: 'PK BD TH MM KP LK KH NG', R: 'BY KZ VN DZ SY VE CU LY AZ' };
const REGION_OWNER = {};
for (const [code, [name, cap, ...others]] of Object.entries(REGIONS)) {
  const model = 'CA KR TW PH'.split(' ').includes(code) ? 'U' : 'IS ES IT DE NO SE FI LV PL UA RO GR'.split(' ').includes(code) ? 'E' : 'BY KP KZ'.split(' ').includes(code) ? 'R' : 'T';
  const col = ['#d18266','#67afad','#9298db','#d7ad5b','#68ad82','#c580aa','#669ece'][Object.keys(LAND).length % 7];
  LAND[code] = { ...LAND[model], name, cap, col, navy: Object.keys(BUYS).find(n => BUYS[n].split(' ').includes(code)) || 'T' };
  for (const city of [cap, ...others]) REGION_OWNER[city] = code;
}
const rifle = s => ({ U:'usrifle', E:'eurifle', R:'rurifle', C:'cnrifle', M:'mxrifle' })[LAND[s].row];
const kind = s => TYPE[LAND[s].k], slot = (s, id) => SLOT[LAND[s].k][id] || BERTH[LAND[s].navy][id], rowsOf = (s, b) => b > 9 ? [FLEET[LAND[s].navy][b - 10]] : KIN[LAND[s].k][b], roster = s => [...Object.keys(SLOT[LAND[s].k]), ...Object.keys(BERTH[LAND[s].navy])];
/* aircraft that need a runway, how far they fly (km), how fast on the map, and what hides from radar */
const RUNWAY = new Set(['mq1', 'mq9', 'yfq42', 'tb2', 'harfang', 'akinci', 'kizilelma', 'orion', 'okhotnik', 'wl1', 'wl2', 'gj11']), HEAVY = { b1b: 1, b2: 1, tu160: 1, h6k: .8, h6n: .85 }, STEALTH = new Set(['f22', 'f35', 'b2', 'j20', 'j35', 'su57', 'gj11', 'okhotnik', 'kizilelma']);
const winged = u => u.c === 'ftr' || u.c === 'car' || u.c === 'aew' || u.c === 'bmb' && u.m.k === 'air' || RUNWAY.has(u.id);
// Approximate mission radii for game balance, in km. Payload and reserves vary by mission.
const RADIUS_KM = {
  f16: 550, f22: 850, f35: 1100, f15ex: 1250, b1b: 5500, b2: 5500, a10: 460, mq9: 900, c130: 1600, c17: 2250,
  mirage: 750, typhoon: 1100, rafale: 1400, gripen: 800, tornado: 1300, m2000d: 900, tb2: 150, a400m: 1650,
  mig29: 700, su30: 1500, su35: 1500, su57: 1500, tu160: 6000, su25: 400, su34: 1100, orion: 250, il76: 2000,
  j16: 1500, j20: 1800, j10c: 900, j35: 1100, jh7: 1500, h6k: 3500, wl2: 750, gj11: 1200, y20: 2200,
  c130h: 1500, c5m: 2600, c160: 900, cn235: 750, c295: 1000, an12: 1300, an26: 600, an124: 2600, y8: 1200, y9: 1400, y20b: 2500, h6n: 4000, jaguar: 850,
  mq1: 600, yfq42: 1100, harfang: 700, akinci: 900, kizilelma: 900, okhotnik: 1500, wl1: 550,
  e2c: 1300, e3: 2500, e3g: 2600, e2d: 1500, e3f: 2500, s340: 900, emb145: 1300, globaleye: 2600, tu126: 2200, a50: 1800, a50u: 2000, a100: 2200, kj200: 1500, kj2000: 1800, kj500: 1700, kj500a: 2300, kj600: 1200, a50ei: 1900, s2000: 1200, netra: 1200, e7: 2300
};
const reachKm = u => RADIUS_KM[u.id] ?? 1000;
const naval = a => !!UNIT[a.units?.[0]?.[0]]?.naval, sunk = a => UNIT[a.units?.[0]?.[0]]?.naval === 'sub';
/* anything that shoots at aircraft and missiles: air defence units, and ships with their own */
const shoots = u => u.c === 'aa' ? 2 : u.sam || 0;
const FPV = new Set(['ussof', 'eusof', 'rusof', 'cnsof', 'mxsof']), HUNT = new Set(['switch', 'hx2', 'lancet']);
