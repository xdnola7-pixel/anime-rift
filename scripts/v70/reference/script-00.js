

'use strict';

// ============================================================
// 1. ROSTER, STAGES & EMBEDDED ASSETS (86 PIXEL SPRITES + ANIME ART)
// ============================================================
const roster = [
  {
    id: 0, name: 'Waguri', rank: 'C', rarityLabel: 'RARA (C)',
    style: 'Velocista Estelar · Combo Ágil', difficulty: '★★☆ (Intermedia)',
    col: '#F4A4C6', accent: '#FFE28A', bgGrad: 'linear-gradient(135deg,#2A1230,#5A234E)',
    quote: '«¡Un toque de azúcar y estrellas basta para romper cualquier grieta!»',
    moves: ['Pastel estelar', 'Dulce escudo', 'Festival dulce'],
    moveDescs: [
      ['Ataque Básico', 'Cadena ágil de 3 golpes con remate impulsor.'],
      ['Pastel estelar', 'Lanza estrella y corazón gemelos a media distancia.'],
      ['Dulce escudo', 'Barrera de caramelos (+3 HP, +20 guardia) y choque cercano.'],
      ['Festival dulce', 'Explosión estelar masiva en área con gran empuje.']
    ],
    speed: 375, jumpV: -575, reach: 108, dmg: 8, weight: 0.96,
    stats: [
      ['VELOCIDAD', 94], ['ALCANCE', 70], ['PODER', 78], ['DEFENSA', 76], ['MOVILIDAD', 92]
    ],
    icons: {
      one: '<path d="M12 3l2.4 5.2L20 9l-4.2 3.8 1.1 5.6L12 15.6 7.1 18.4l1.1-5.6L4 9l5.6-.8z" fill="currentColor" stroke="none"/>',
      two: '<circle cx="12" cy="12" r="7"/><path d="M12 5a7 7 0 0 1 7 7M8.5 12a3.5 3.5 0 0 0 7 0"/>',
      ult: '<path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" fill="currentColor" stroke="none"/><circle cx="18.5" cy="5.5" r="2" fill="currentColor" stroke="none"/><circle cx="5.5" cy="18.5" r="1.8" fill="currentColor" stroke="none"/>'
    }
  },
  {
    id: 1, name: 'Rem', rank: 'S', rarityLabel: 'LEGENDARIA (S)',
    style: 'Control Criogénico · Gran Alcance', difficulty: '★★★ (Técnica)',
    col: '#83CAFF', accent: '#C99EFF', bgGrad: 'linear-gradient(135deg,#0B1A36,#1E3F6E)',
    quote: '«Si alguien amenaza a quienes protejo, el hielo dictará sentencia.»',
    moves: ['Cristal helado', 'Giro oni', 'Despertar oni'],
    moveDescs: [
      ['Ataque Básico', 'Barrido de mangual de 3 golpes con mayor alcance.'],
      ['Cristal helado', 'Lanza criogénica veloz que aplica Escarcha y ralentiza.'],
      ['Giro oni', 'Avance giratorio con mangual que presiona al rival.'],
      ['Despertar oni', 'Erupción de pilares de hielo pixel art con daño crítico.']
    ],
    speed: 345, jumpV: -555, reach: 128, dmg: 9, weight: 1.05,
    stats: [
      ['VELOCIDAD', 78], ['ALCANCE', 94], ['PODER', 90], ['DEFENSA', 84], ['MOVILIDAD', 76]
    ],
    icons: {
      one: '<polygon points="12,2 17,12 12,22 7,12" fill="currentColor" opacity=".88"/><path d="M12 2v20M7 12h10"/>',
      two: '<circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.2 2.2M16.2 16.2l2.2 2.2M18.4 5.6l-2.2 2.2M7.8 16.2l-2.2 2.2"/>',
      ult: '<path d="M4 20L9 7l3 6 3-9 5 16z" fill="currentColor" stroke="none"/><path d="M2 20h20"/>'
    }
  }
];

// V26: truly wider arenas. Geometry, camera and blast zones share the same
// world-space bounds; scenery tiles instead of being stretched to fake width.
const WORLD_WIDTH = 3600;
const WORLD_HEIGHT = 930;
const MAX_HP = 360;
const stages = [
  {
    name: 'Neo Tokio', c0: '#13183B', c1: '#B55F91', trim: '#7EF3FF',
    tags: ['HORIZONTE NEÓN', '9 PASARELAS · 3600 M'],
    desc: 'Distrito urbano con azoteas, estaciones, neones, tendido eléctrico y nueve pasarelas que forman tres rutas de salto. Cada estructura tiene colisión real.',
    plats: [[80,570,3440],[260,465,260],[640,390,250],[995,470,270],[1350,390,270],[1730,310,240],[2090,395,270],[2490,475,260],[2850,390,280],[3200,465,210]]
  },
  {
    name: 'Templo Sakura', c0: '#492D4E', c1: '#F0A6AD', trim: '#FFD6E6',
    tags: ['ATARDECER SAKURA', '9 TERRAZAS · 3600 M'],
    desc: 'Santuario ceremonial con escalinatas, torii, faroles, raíces y pétalos. Nueve terrazas escalonadas permiten combos aéreos y recuperación desde el suelo.',
    plats: [[80,570,3440],[280,470,270],[650,405,220],[1020,335,270],[1410,410,260],[1790,475,250],[2150,405,270],[2520,335,260],[2930,420,260],[3250,475,200]]
  },
  {
    name: 'El Vacío', c0: '#0B0C29', c1: '#5E3FB3', trim: '#B794FF',
    tags: ['GRIETA DIMENSIONAL', '10 ISLAS · 3600 M'],
    desc: 'Fragmentos de piedra flotante, monolitos rúnicos y portales. Diez plataformas a tres niveles, unidas por rutas accesibles de doble salto.',
    plats: [[80,570,3440],[240,470,225],[565,390,230],[880,310,220],[1230,420,285],[1570,485,180],[1880,415,250],[2190,310,230],[2545,395,250],[2890,470,220],[3190,395,220]]
  },
  {
    name: 'Jardines de Lugunica', c0: '#123845', c1: '#9EC0A3', trim: '#D7EDD1',
    tags: ['MANSIÓN ROSWAAL', '9 PÉRGOLAS · 3600 M'],
    desc: 'Jardines extensos con mansión, arcos, fuentes, plantas y luciérnagas. Nueve pérgolas transitables y pasos escalonados hasta las torres del jardín.',
    plats: [[80,570,3440],[260,470,225],[590,405,230],[950,335,230],[1310,435,270],[1670,350,230],[2030,275,230],[2400,385,270],[2790,465,270],[3140,390,230]]
  }
];

const ANIME_FULL_SRC = ["[asset redacted]","[asset redacted]"];
const ANIME_BUST_SRC = ["[asset redacted]","[asset redacted]"];
const refs = ["[asset redacted]","[asset redacted]"];
const IMG_POOL_SRC = ["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
const FRAMES_SPEC = [{"idle":[[0,0.5,110,127],[1,0.5,110,127],[2,0.5,110,127],[3,0.5,110,127],[4,0.5,110,127],[5,0.5,110,127]],"walk":[[6,0.5,110,127],[7,0.5,110,127],[8,0.5,110,127],[9,0.5,110,127],[10,0.5,110,127],[11,0.5,110,127],[12,0.5,110,127]],"jump":[[13,0.5,120,140],[14,0.5,120,140],[15,0.5,120,140],[16,0.5,120,140]],"attack":[[17,0.4737,95,117],[18,0.5636,220,117],[19,0.3693,176,117],[20,0.3265,196,120]],"one":[[21,0.3782,119,120],[22,0.1807,238,120]],"two":[[65,0.38,109,128],[66,0.38,111,128],[67,0.36,114,128],[68,0.36,115,128]],"hurt":[[24,0.36,125,108],[25,0.5,86,108]],"ko":[[26,0.5,150,94],[27,0.5,150,94],[28,0.5,150,94],[29,0.5,150,94]],"ult":[[21,0.3782,119,120],[22,0.1807,238,120],[23,0.1141,368,120],[23,0.1141,368,120]],"guard":[[62,0.5,85,124]],"combat_idle":[[62,0.5,85,124],[63,0.5,85,124],[64,0.5,84,124]],"candybag":[[65,0.38,109,128],[66,0.38,111,128],[67,0.36,114,128],[68,0.36,115,128]],"defeat":[[69,0.5,75,102],[70,0.38,130,102],[71,0.52,283,88]]},{"idle":[[30,0.5,110,128],[31,0.5,110,128],[32,0.5,110,128],[33,0.5,110,128],[34,0.5,110,128],[35,0.5,110,128]],"walk":[[36,0.5,110,125],[37,0.5,110,125],[38,0.5,110,125],[39,0.5,110,125],[40,0.5,110,125],[41,0.5,110,125],[42,0.5,110,125]],"jump":[[43,0.5,114,129],[44,0.5,114,129]],"attack":[[45,0.4286,105,114],[46,0.4251,167,127],[47,0.4118,136,114],[48,0.3448,174,125],[49,0.3254,126,114],[50,0.2396,217,117]],"one":[[51,0.3421,114,110],[52,0.2632,152,110],[53,0.274,146,110]],"two":[[75,0.6,105,126],[76,0.5,143,126],[77,0.36,119,126],[78,0.54,154,126],[79,0.48,125,126],[80,0.58,92,126]],"hurt":[[56,0.3627,102,109],[57,0.6,110,109]],"ko":[[58,0.5,150,80],[59,0.5,150,80],[60,0.5,150,80],[61,0.5,150,80]],"ult":[[51,0.3421,114,110],[52,0.2632,152,110],[53,0.274,146,110],[54,0.3,190,110],[55,0.5478,115,110],[54,0.3,190,110],[55,0.5478,115,110]],"guard":[[72,0.5,73,125]],"combat_idle":[[72,0.5,73,125],[73,0.5,73,125],[74,0.5,73,125]],"flailspin":[[75,0.6,105,126],[76,0.5,143,126],[77,0.36,119,126],[78,0.54,154,126],[79,0.48,125,126],[80,0.58,92,126]],"defeat":[[81,0.52,107,102],[82,0.52,108,94]]}];
const FX_ICE_SPEC = [[83,0.5,137,105],[84,0.5,138,124],[85,0.5,165,142]];

const fullImgs = ANIME_FULL_SRC.map(s => { const im = new Image(); im.src = s; return im; });
const bustImgs = ANIME_BUST_SRC.map(s => { const im = new Image(); im.src = s; return im; });
const refImgs = refs.map(s => { const im = new Image(); im.src = s; return im; });
const imgPool = IMG_POOL_SRC.map(s => { const im = new Image(); im.src = s; return im; });
const frames = FRAMES_SPEC.map(ch => {
  const out = {};
  for (const [anim, seq] of Object.entries(ch)) {
    out[anim] = seq.map(([idx, ax, w, h]) => [imgPool[idx], ax, w, h]);
  }
  return out;
});
const fxIce = FX_ICE_SPEC.map(([idx, ax, w, h]) => [imgPool[idx], ax, w, h]);

// V24: 24 cleaned animated fighter atlases, cut from the actual user-supplied sheets.
// The mechanical build step replaces this marker with portable embedded WEBP data.
const V24_ATLASES=[{"name":"Agnes Tachyon","pair":1,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Gojo Satoru","pair":1,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Sukuna","pair":2,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Yuji Itadori","pair":2,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Maki Zenin","pair":3,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Denji","pair":3,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Asta","pair":4,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Subaru Natsuki","pair":4,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Frieren","pair":5,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Fern","pair":5,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Emilia","pair":6,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Kurumi Tokisaki","pair":6,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Alya Kujou","pair":7,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Saitama","pair":7,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Deku","pair":8,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Bakugo","pair":8,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Reinhard","pair":9,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Bocchi","pair":9,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Megumin","pair":10,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Hatsune Miku","pair":10,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Miku Nakano","pair":11,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Kasane Teto","pair":11,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Marin Kitagawa","pair":12,"side":0,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46},{"name":"Waguri","pair":12,"side":1,"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14],"attack":[15,16,17,18,19,20,21,22],"combat_idle":[23,24,25],"one":[26,27,28,29],"two":[30,31,32,33],"ult":[34,35,36,37],"hurt":[38,39],"ko":[40,41],"defeat":[42,43],"guard":[44,45]},"src":"[asset redacted]","portrait_src":"[asset redacted]","width":816,"height":1104,"count":46}];
const NEW_FIGHTER_META = [
  ['Agnes Tachyon','A','#c88bfa','bolt','Corredora científica','Poción eléctrica','Patada meteoro','Ecuación del trueno','rush'],
  ['Gojo Satoru','SSS','#ac9fff','void','Hechicero del infinito','Azul infinito','Rojo inverso','Púrpura ilimitado','burst'],
  ['Sukuna','SSS','#eb6574','flame','Rey de las maldiciones','Desmantelar','Fuego maldito','Santuario malévolo','rush'],
  ['Yuji Itadori','B','#f3a08b','impact','Puños malditos','Puño divergente','Destello negro','Combo del tigre','rush'],
  ['Maki Zenin','S','#76e6b1','blade','Maestra de armas','Corte celestial','Danza de acero','Cazadora suprema','rush'],
  ['Denji','A','#f7a36b','flame','Demonio motosierra','Diente serrado','Embestida feroz','Motor infernal','rush'],
  ['Asta','SS','#d3cfff','blade','Antimagia total','Corte antimagia','Torbellino negro','Unión demoníaca','rush'],
  ['Subaru Natsuki','C','#9e82fc','shadow','Voluntad inquebrantable','Retorno estratégico','Mano invisible','Satella · Sombras eternas','barrier'],
  ['Frieren','SS','#e8d1a2','arcane','Maga de mil años','Zoltraak','Escudo ancestral','Lluvia de magia','barrier'],
  ['Fern','S','#b99af6','arcane','Precisión arcana','Ráfaga mágica','Guardia arcana','Lluvia Zoltraak','barrier'],
  ['Emilia','S','#a8e8ff','ice','Espíritu de hielo','Cristal helado','Muro cristalino','Pacto de hielo','barrier'],
  ['Kurumi Tokisaki','SS','#f49bba','shadow','Reloj del destino','Bala Zafkiel','Salto temporal','Tiempo detenido','rush'],
  ['Alya Kujou','B','#c8ecff','ice','Corazón oculto','Palabras gélidas','Tormenta ligera','Aurora secreta','barrier'],
  ['Saitama','SSS','#f7df83','impact','Un golpe inesperado','Puño normal','Salto veloz','Puño serio','rush'],
  ['Deku','S','#75ecba','bolt','Héroe heredero','Latigazo negro','Full Cowl','United Smash','rush'],
  ['Bakugo','S','#ffaf67','flame','Explosión imparable','Explosión AP','Propulsión','Howitzer Impact','rush'],
  ['Reinhard','SSS','#ffda85','blade','Espada del amanecer','Espada legendaria','Aura divina','Juicio solar','barrier'],
  ['Bocchi','C','#f99ed5','sound','Guitarra tímida','Acorde roto','Huida escénica','Solo de guitarra','rush'],
  ['Megumin','SS','#f2a46f','flame','Archimaga explosiva','Chispa arcana','Sello mágico','EX-PLO-SION','burst'],
  ['Hatsune Miku','SS','#7be9e6','sound','Ídolo digital','Nota sónica','Ritmo de neón','Concierto final','rush'],
  ['Miku Nakano','B','#8ed4bb','sound','Melodía serena','Susurro musical','Escudo escolar','Confesión estelar','barrier'],
  ['Kasane Teto','S','#f18caa','sound','Voz del espiral','Tornado Drill','Eco vocal','Final Loop','rush'],
  ['Marin Kitagawa','A','#ffbfe0','star','Cosplay estelar','Flash cosplay','Salto brillante','Estrella fugaz','rush']
];
const metaByName = new Map(NEW_FIGHTER_META.map(r => [r[0], r]));
const ATLAS_CELL_W = 136, ATLAS_CELL_H = 138, ATLAS_COLS = 6;
for (const pack of V24_ATLASES) {
  const oldWaguri = pack.name === 'Waguri';
  const fighterId = oldWaguri ? 0 : roster.length;
  if (!oldWaguri) {
    const m = metaByName.get(pack.name);
    if (!m) continue;
    const [name,rank,col,element,style,pow1,pow2,ultimate,variant] = m;
    const fast = variant === 'rush', defense = variant === 'barrier';
    roster.push({
      id:fighterId,name,rank,rarityLabel:rank==='SSS'?'MITO (SSS)':rank==='SS'?'MÍTICO (SS)':rank==='S'?'LEGENDARIO (S)':rank==='A'?'ÉPICO (A)':rank==='B'?'RARO (B)':'COMÚN (C)',
      style,difficulty:fast?'★★☆ (Ágil)':'★★★ (Técnica)',col,accent:'#ffdf8d',element,variant,
      bgGrad:`linear-gradient(135deg,#101629,${col}55)`,
      quote:`«${name} está listo para cruzar la grieta dimensional.»`,
      moves:[pow1,pow2,ultimate],
      moveDescs:[['ATAQUE BÁSICO','Combo de 3 golpes, remate vertical al 100% de impacto.'],
        [pow1,'Proyectil direccional: apunta con W/S o el joystick.'],
        [pow2,defense?'Defensa especial y contraataque.':'Ataque de avance que puede dirigirse arriba o abajo.'],
        [ultimate,'Definitiva direccional con efectos únicos y gran impulso.']],
      speed:fast?382:350,jumpV:fast?-592:-565,reach:fast?111:125,dmg:fast?8:9,weight:fast?.95:1.02,
      stats:[['VELOCIDAD',fast?92:77],['ALCANCE',fast?73:89],['PODER',rank==='SSS'?95:83],['DEFENSA',defense?91:73],['MOVILIDAD',fast?94:77]],
      icons: { one:roster[1].icons.one,two:roster[0].icons.two,ult:roster[1].icons.ult }
    });
    ANIME_FULL_SRC.push(pack.portrait_src);
    ANIME_BUST_SRC.push(pack.portrait_src);
    const artImg=new Image();artImg.src=pack.portrait_src;
    fullImgs.push(artImg);bustImgs.push(artImg);
  }
  const atlasImg=new Image();atlasImg.src=pack.src;
  const stateFrames={};
  for (const [state,frameIndices] of Object.entries(pack.frames)) {
    stateFrames[state]=frameIndices.map(index => [atlasImg,0.5,ATLAS_CELL_W,ATLAS_CELL_H,
      (index%ATLAS_COLS)*ATLAS_CELL_W,Math.floor(index/ATLAS_COLS)*ATLAS_CELL_H,ATLAS_CELL_W,ATLAS_CELL_H]);
  }
  if (oldWaguri) frames[0]=stateFrames;
  else frames.push(stateFrames);
}
roster[0].element='star';roster[0].variant='barrier';
roster[1].element='ice';roster[1].variant='rush';
const V32_PACKS=[{"id":25,"meta":["Naruto Uzumaki","Naruto","A","bolt","#ffbc60","Ninja del viento","Rasengan","Clones sombra","Modo Sabio","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":26,"meta":["Sasuke Uchiha","Naruto","S","bolt","#a7a1ff","Espadachín del rayo","Chidori","Fuego Uchiha","Susanoo","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":27,"meta":["Sakura Haruno","Naruto","A","impact","#ff9abf","Puño médico","Golpe de chakra","Sello de fuerza","Cien sanaciones","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":28,"meta":["Kakashi Hatake","Naruto","S","bolt","#a3dfff","Ninja copiador","Raikiri","Perros ninja","Kamui","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":29,"meta":["Itachi Uchiha","Naruto","SS","flame","#fa829d","Ilusión carmesí","Cuervos ilusorios","Amaterasu","Tsukuyomi","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":30,"meta":["Madara Uchiha","Naruto","SSS","flame","#dca3ff","Leyenda Uchiha","Katon majestuoso","Meteoro","Susanoo perfecto","burst"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":31,"meta":["Goku","Dragon Ball","S","impact","#ffa66a","Guerrero saiyajin","Kamehameha","Teletransporte","Ultra Instinto","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":32,"meta":["Vegeta","Dragon Ball","SS","bolt","#c9b0ff","Príncipe saiyajin","Galick Gun","Ráfaga Ki","Final Flash","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":33,"meta":["Gohan","Dragon Ball","A","impact","#d7adff","Poder oculto","Masenko","Patada ascendiente","Bestia","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":34,"meta":["Trunks del Futuro","Dragon Ball","A","blade","#87aaff","Espadachín del futuro","Corte relámpago","Masenko","Espada espiritual","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":35,"meta":["Broly","Dragon Ball","SSS","impact","#9dff80","Furia legendaria","Impacto salvaje","Cometa verde","Explosión Omega","burst"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":36,"meta":["Monkey D. Luffy","One Piece","S","impact","#ffad85","Capitán elástico","Gomu Gomu","Gear Segundo","Gear Quinto","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":37,"meta":["Roronoa Zoro","One Piece","SS","blade","#97e9a4","Tres espadas","Corte Oni","Tornado espada","Ashura","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":38,"meta":["Sanji","One Piece","A","flame","#ffd17b","Pierna negra","Diable Jambe","Sky Walk","Ifrit Jambe","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":39,"meta":["Nami","One Piece","C","bolt","#ffa96d","Clima táctico","Bastón eléctrico","Nube tormenta","Zeus","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":40,"meta":["Nico Robin","One Piece","A","shadow","#bca4ff","Fruta floreciente","Brazos múltiples","Gigante Fleur","Demonio Fleur","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":41,"meta":["Ichigo Kurosaki","Bleach","SS","blade","#ffc17c","Shinigami sustituto","Getsuga Tensho","Shunpo","Bankai Tensa","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":42,"meta":["Rukia Kuchiki","Bleach","A","ice","#c9d5ff","Espada de nieve","Sode no Shirayuki","Escarcha lunar","Hakka no Togame","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":43,"meta":["Sosuke Aizen","Bleach","SSS","arcane","#dbb8ff","Hipnosis absoluta","Kyoka Suigetsu","Kido","Hogyoku","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":44,"meta":["Orihime Inoue","Bleach","C","star","#ffc59d","Escudo celestial","Escudo Shun Shun","Lanza de luz","Rechazo divino","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":45,"meta":["Tanjiro Kamado","Demon Slayer","A","blade","#84d9cb","Respiración del agua","Rueda de agua","Danza de fuego","Hinokami Kagura","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":46,"meta":["Nezuko Kamado","Demon Slayer","S","flame","#ffa0c7","Sangre demoníaca","Patada rosa","Sangre ardiente","Despertar","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":47,"meta":["Zenitsu Agatsuma","Demon Slayer","A","bolt","#ffe57b","Trueno dormido","Primer trueno","Destello veloz","Séptima forma","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":48,"meta":["Shinobu Kocho","Demon Slayer","S","blade","#cfb0ff","Insecto venenoso","Picadura mariposa","Danza abeja","Cien venenos","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":49,"meta":["Kyojuro Rengoku","Demon Slayer","SS","flame","#ffb470","Pilar de la llama","Tigre ardiente","Espada solar","Novena forma","burst"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":50,"meta":["Momo Ayase","Dandadan","A","arcane","#f8a4a9","Poder psíquico","Mano espectral","Empuje psi","Despertar psíquico","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":51,"meta":["Okarun","Dandadan","S","shadow","#b9c8f5","Velocidad paranormal","Turbo embestida","Túnel oscuro","Turbo final","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":52,"meta":["Aira Shiratori","Dandadan","A","star","#ffaac9","Guerrera espectral","Giro de seda","Salto acrobático","Acrobática final","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":53,"meta":["Jiji Enjoji","Dandadan","A","flame","#b0abfc","Evil Eye","Mirada maldita","Salto del ojo","Gran maldición","burst"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":54,"meta":["Shigeo Kageyama","Mob Psycho 100","SSS","arcane","#a8d9ff","Psíquico al cien","Psicocinesis","Barrera psíquica","100 por ciento","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":55,"meta":["Arataka Reigen","Mob Psycho 100","C","impact","#ffde91","Maestro carisma","Sal de oficina","Patada sorpresa","Autoestima MAX","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":56,"meta":["Teruki Hanazawa","Mob Psycho 100","S","arcane","#ddccff","Psíquico elegante","Campo psíquico","Vuelo psi","Tormenta mental","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":57,"meta":["Sung Jinwoo","Solo Leveling","SSS","shadow","#b395ff","Monarca de sombras","Daga sombra","Invocar Igris","Ejército de sombras","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":58,"meta":["Cha Hae-in","Solo Leveling","SS","blade","#ffe2a0","Cazadora veloz","Espada luminosa","Danza de cortes","Juicio de luz","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":59,"meta":["Light Yagami","Death Note","B","shadow","#c8abd7","Estratega de libreta","Trampa calculada","Sombra del juicio","Último nombre","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":60,"meta":["L Lawliet","Death Note","B","impact","#c8d2e8","Detective prodigio","Deduction strike","Trampa de azúcar","Jaque mate","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":61,"meta":["Misa Amane","Death Note","C","star","#fba7d5","Ídolo del destino","Flash fotográfico","Corazones negros","Ojos de shinigami","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":62,"meta":["Ryuk","Death Note","SS","shadow","#aa8aff","Shinigami de manzanas","Manzana maldita","Vuelo sombrío","Juicio shinigami","burst"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":63,"meta":["Kiyotaka Ayanokoji","Classroom of the Elite","S","impact","#deb4a2","Estrategia perfecta","Contraataque","Golpe preciso","Dominio total","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":64,"meta":["Suzune Horikita","Classroom of the Elite","A","blade","#c4b5f0","Combate disciplinado","Patada de élite","Defensa total","Voluntad de acero","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":65,"meta":["Kakeru Ryuen","Classroom of the Elite","A","impact","#c882ad","Pelea callejera","Golpe brutal","Intimidación","Rey de la clase","rush"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":66,"meta":["Arisu Sakayanagi","Classroom of the Elite","A","arcane","#d1c6ef","Ajedrez táctico","Peón de presión","Jugada sorpresa","Jaque mate final","barrier"],"frames":{"idle":[0,1,2,3,4,5],"walk":[6,7,8,9,10,11,12],"jump":[13,14,15,16],"attack":[17,18,19,20,21,22,23,24],"combat_idle":[25,26,27],"one":[28,29,30,31,32,33],"two":[34,35,36,37],"ult":[38,39,40,41],"hurt":[42,43,44,45],"guard":[46,47,48],"ko":[49,50,51,52],"defeat":[53,54,55,56]},"atlas":"[asset redacted]","portrait":"[asset redacted]"}];
/* V32 roster extension: injected immediately after the original 25 fighters.
   No original entry or V31 animation is changed. V32_PACKS is built offline. */
const V32_ORIGINAL_FIGHTER_COUNT=roster.length;
const V32_ATLAS_IMAGES=new Map();
for(const pack of V32_PACKS){
  const [name,anime,rank,colElement,col,style,pow1,pow2,ultimate,variant]=pack.meta;
  const id=roster.length,fast=variant==='rush',defense=variant==='barrier';
  if(id!==pack.id)throw Error('V32 roster order '+id+' != '+pack.id);
  const rarityLabel=rank==='SSS'?'CELESTIAL (SSS)':rank==='SS'?'MÍTICO (SS)':rank==='S'?'LEGENDARIO (S)':rank==='A'?'ÉPICO (A)':rank==='B'?'RARO (B)':'COMÚN (C)';
  const r={id,name,anime,rank,rarityLabel,style,difficulty:fast?'★★☆ (Ágil)':'★★★ (Técnica)',
    col,accent:'#ffe6a7',element:colElement,variant,
    bgGrad:`linear-gradient(135deg,#11132c,${col}70)`,
    quote:`«${name} cruza las dimensiones de ${anime}.»`,
    moves:[pow1,pow2,ultimate],
    moveDescs:[['COMBO BÁSICO','Tres golpes y remate vertical: combina con doble salto.'],
      [pow1,'Habilidad direccional. Apunta arriba, abajo o en diagonal.'],
      [pow2,defense?'Poder defensivo con contraataque táctico.':'Técnica aérea cancelable desde un combo.'],
      [ultimate,'Definitiva direccional: requiere energía de Rift.']],
    speed:fast?387:352,jumpV:fast?-603:-575,reach:fast?112:128,
    dmg:fast?8.5:9.5,weight:fast?.94:1.06,
    stats:[['VELOCIDAD',fast?94:79],['ALCANCE',fast?75:89],['PODER',rank==='SSS'?95:rank==='SS'?91:83],
      ['DEFENSA',defense?94:72],['MOVILIDAD',fast?94:78]],
    icons:{one:roster[1].icons.one,two:roster[0].icons.two,ult:roster[1].icons.ult}}
  // Higher rarity adds tactical options/charges, not instant guaranteed wins.
  if(['A','S','SS','SSS'].includes(rank))r.moveDescs.push(['RIFT LINK','Técnica avanzada: cancela básico hacia poder mientras conectas golpes.']);
  if(['S','SS','SSS'].includes(rank))r.moveDescs.push(['PASIVA DE DOMINIO','Recuperación de energía mejorada durante combos.']);
  if(['SS','SSS'].includes(rank))r.moveDescs.push(['DESPERTAR','Efecto adicional de aura al alcanzar el máximo de energía.']);
  roster.push(r);
  ANIME_FULL_SRC.push(pack.portrait);ANIME_BUST_SRC.push(pack.portrait);
  const portrait=new Image();portrait.src=pack.portrait;
  fullImgs.push(portrait);bustImgs.push(portrait);
  // Lazy image decoding: a low-memory phone loads only visible fighters.
  const atlas=new Image();V32_ATLAS_IMAGES.set(id,atlas);
  const actions={};
  for(const[state,indices]of Object.entries(pack.frames)){
    actions[state]=indices.map(index=>[atlas,.5,136,138,(index%6)*136,Math.floor(index/6)*138,136,138]);
  }
  frames.push(actions);
}
if(roster.length!==67||frames.length!==67||V32_ORIGINAL_FIGHTER_COUNT!==25)throw Error('V32 roster integrity failed');
// Anime Rift V47: thirty fighters sharing the original combat engine.
const V51_PACKS=[{"id":67,"meta":["Megumi Fushiguro","Jujutsu Kaisen","S","shadow","#6f8bd5","Invocador de sombras","Lobos de las sombras","Diez sombras","Jardín de sombras","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":68,"meta":["Nobara Kugisaki","Jujutsu Kaisen","A","impact","#ec7a9b","Martillo y resonancia","Clavos malditos","Resonancia","Resonancia final","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":69,"meta":["Yuta Okkotsu","Jujutsu Kaisen","SS","shadow","#d9d7ff","Energía maldita","Corte maldito","Pacto de Rika","Amor verdadero","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":70,"meta":["Toji Fushiguro","Jujutsu Kaisen","SS","blade","#b1a3e0","Asesino celestial","Hoja invertida","Velocidad mortal","Lanza celestial","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":71,"meta":["Ram","Re:Zero","S","arcane","#ff8cac","Magia de viento","Viento cortante","Barrera del aire","Tormenta de Roswaal","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":72,"meta":["Beatrice","Re:Zero","SS","shadow","#f3a8e0","Magia de sombras","Mina oscura","Cristales Shamak","Al Shamak","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":73,"meta":["Echidna","Re:Zero","SS","arcane","#ddd2ef","Bruja de la avaricia","Pacto arcano","Niebla blanca","Juicio de la bruja","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":74,"meta":["Obito Uchiha","Naruto","SS","void","#c17cff","Kamui dimensional","Corte Kamui","Intangibilidad","Vacío Kamui","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":75,"meta":["Giyu Tomioka","Demon Slayer","S","ice","#78c6fc","Respiración del agua","Décima forma","Undécima forma","Calma total","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":76,"meta":["Akaza","Demon Slayer","SS","impact","#f480bd","Arte demoníaco","Brújula","Destrucción","Aniquilación","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":77,"meta":["Muzan Kibutsuji","Demon Slayer","SSS","shadow","#e26f97","Progenitor demoníaco","Látigos de sangre","Regeneración","Rey de los demonios","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":78,"meta":["Reze","Chainsaw Man","SS","flame","#fab188","Corazón explosivo","Detonación","Salto explosivo","Explosión en cadena","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":79,"meta":["Makima","Chainsaw Man","SS","shadow","#e98380","Control absoluto","Cadena de control","Bang","Dominio del control","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":80,"meta":["Aki Hayakawa","Chainsaw Man","S","blade","#89cffb","Cazador de demonios","Katana maldita","Demonio zorro","Contrato final","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":81,"meta":["Yuno","Black Clover","S","arcane","#8cf8d5","Espíritu del viento","Filo de viento","Sylph","Espíritu Boreas","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":82,"meta":["Noelle Silva","Black Clover","S","water","#9fc3fb","Magia acuática","Lanza marina","Armadura Valkyria","Dragón marino","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":83,"meta":["Yami Sukehiro","Black Clover","SS","shadow","#b5a8df","Espada oscura","Corte dimensional","Maná oscuro","Equinoccio negro","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":84,"meta":["Shoto Todoroki","My Hero Academia","S","ice","#8dcaf0","Hielo y fuego","Muro de hielo","Ráfaga ardiente","Fósforo","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":85,"meta":["Tomura Shigaraki","My Hero Academia","SS","shadow","#c1aae8","Desintegración","Polvo mortal","Garra de caos","Despertar del caos","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":86,"meta":["Stain","My Hero Academia","A","blade","#ee8e8e","Asesino de héroes","Cuchillas veloces","Parálisis sanguínea","Juicio del asesino","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":87,"meta":["Genos","One Punch Man","S","flame","#f5b867","Cíborg demoníaco","Cañón de incineración","Impulso jet","Explosión máxima","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[21,22,23,24],"hurt":[28,29],"guard":[0,1],"ko":[30,30],"defeat":[30,30]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":88,"meta":["Garou","One Punch Man","SS","impact","#ec9f9f","Cazador de héroes","Puño de agua","Contraataque","Puño monstruoso","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":89,"meta":["Stark","Frieren","A","impact","#db9e7a","Guerrero del hacha","Hacha relámpago","Resistencia","Golpe celestial","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":90,"meta":["Übel","Frieren","S","arcane","#9fea91","Magia cortante","Reelseiden","Corte absoluto","Círculo de la muerte","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":91,"meta":["Himmel","Frieren","S","blade","#8fd5ee","Héroe legendario","Espada heroica","Corte luminoso","Juramento del héroe","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":92,"meta":["Kazuma Sato","KonoSuba","B","arcane","#abf0b0","Aventurero oportunista","Steal","Snipe","Suerte imposible","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":93,"meta":["Aqua","KonoSuba","A","water","#8bcdfa","Diosa del agua","Agua sagrada","Bendición","God Blow","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":94,"meta":["Darkness","KonoSuba","B","impact","#f6c58b","Cruzada indomable","Carga heroica","Guardia férrea","Resistencia extrema","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":95,"meta":["Evil Eye","Dandadan","SS","shadow","#a77af5","Casa maldita","Balón maldito","Puerta oscura","Maldición del ojo","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":96,"meta":["Igris","Solo Leveling","SS","blade","#a99eff","Caballero de las sombras","Espada sombría","Telequinesis","Corte del soberano","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[24,25,26,27],"hurt":[28,29],"guard":[0,1],"ko":[30,31],"defeat":[30,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"}];
const V51_ATLAS_IMAGES=new Map();
for(const pack of V51_PACKS){
  const [name,anime,rank,colElement,col,style,pow1,pow2,ultimate,variant]=pack.meta;
  const id=roster.length,fast=variant==='rush',defense=variant==='barrier';
  if(id!==pack.id)throw Error('V51 character order mismatch: '+id);
  const rarityLabel=rank==='SSS'?'CELESTIAL (SSS)':rank==='SS'?'MÍTICO (SS)':rank==='S'?'LEGENDARIO (S)':rank==='A'?'ÉPICO (A)':rank==='B'?'RARO (B)':'COMÚN (C)';
  const r={id,name,anime,rank,rarityLabel,style,difficulty:fast?'★★☆ (Ágil)':'★★★ (Técnica)',
    col,accent:'#ffe6a7',element:colElement,variant,
    bgGrad:'linear-gradient(135deg,#11132c,'+col+'70)',
    quote:'«'+name+' cruza las dimensiones de '+anime+'.»',
    moves:[pow1,pow2,ultimate],
    moveDescs:[['COMBO BÁSICO','Tres golpes enlazados con doble salto.'],
      [pow1,'Habilidad direccional. Apunta arriba, abajo o en diagonal.'],
      [pow2,defense?'Defensa táctica y contraataque.':'Técnica cancelable desde un combo.'],
      [ultimate,'Definitiva direccional: requiere energía de Rift.']],
    speed:fast?387:352,jumpV:fast?-603:-575,reach:fast?112:128,
    dmg:fast?8.5:9.5,weight:fast?.94:1.06,
    stats:[['VELOCIDAD',fast?94:79],['ALCANCE',fast?75:89],['PODER',rank==='SSS'?95:rank==='SS'?91:83],
      ['DEFENSA',defense?94:72],['MOVILIDAD',fast?94:78]],
    icons:{one:roster[1].icons.one,two:roster[0].icons.two,ult:roster[1].icons.ult}};
  if(['A','S','SS','SSS'].includes(rank))r.moveDescs.push(['RIFT LINK','Cancela básicos con habilidades enlazadas.']);
  if(['S','SS','SSS'].includes(rank))r.moveDescs.push(['PASIVA DE DOMINIO','Recuperación de energía mejorada durante combos.']);
  if(['SS','SSS'].includes(rank))r.moveDescs.push(['DESPERTAR','Efecto adicional al completar energía.']);
  roster.push(r);
  ANIME_FULL_SRC.push(pack.portrait);ANIME_BUST_SRC.push(pack.portrait);
  const portrait=new Image();portrait.src=pack.portrait;
  fullImgs.push(portrait);bustImgs.push(portrait);
  const atlas=new Image();V51_ATLAS_IMAGES.set(id,atlas);
  const actions={};
  for(const [state,indices]of Object.entries(pack.frames))
    actions[state]=indices.map(index=>[atlas,.5,136,138,(index%8)*136,Math.floor(index/8)*138,136,138]);
  const invalidSecondJump=new Set([69,70,71,72,73,76,85,91]);
  if(invalidSecondJump.has(id))actions.jump[1]=actions.jump[0];
  if(id===88){ // Garou's source sheet supplies only two idle poses.
    actions.idle[2]=actions.idle[0];actions.idle[3]=actions.idle[1];
    actions.combat_idle[2]=actions.combat_idle[0];actions.combat_idle[3]=actions.combat_idle[1];
  }
  frames.push(actions);
}
if(roster.length!==97||frames.length!==97)throw Error('V51 roster integrity failed');

// Anime Rift V55: the approved 21 new fighters use the same shared 32-frame
// atlas conventions, controls, physics and gameplay engine as fighters 67–96.
const V55_PACKS=[{"id":97,"meta":["Beru","Solo Leveling","SS","shadow","#aa86ed","Garrazos de las sombras","Garras regias","Asalto de la colonia","Rey de las sombras","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":98,"meta":["Ritsu Kageyama","Mob Psycho 100","A","psychic","#8ce6ff","Telequinesis precisa","Pulso psíquico","Muralla mental","Despertar psíquico","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":99,"meta":["Sho Suzuki","Mob Psycho 100","S","fire","#ff985c","Fuego psíquico","Llama mental","Propulsión ardiente","Explosión carmesí","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":100,"meta":["Tohka Yatogami","Date A Live","SS","blade","#c395ff","Espadachina astral","Corte Sandalphon","Arco de la princesa","Juicio púrpura","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":101,"meta":["Origami Tobichi","Date A Live","S","beam","#83c8ff","Artillera astral","Láser de Metatron","Descarga orbital","Forma de ángel","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":102,"meta":["Oguri Cap","Umamusume","A","rush","#d7d8f5","Corredora imparable","Galope relámpago","Cambio de ritmo","Recta final","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":103,"meta":["T.M. Opera O","Umamusume","S","light","#ffca71","Emperatriz del escenario","Carrera imperial","Corona de gloria","Gran ovación","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":104,"meta":["Meisho Doto","Umamusume","A","star","#f4bc98","Corredora perseverante","Paso de flores","Ímpetu tímido","Estallido primaveral","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":105,"meta":["Rokusuke Koenji","Classroom of the Elite","S","strike","#ecd39b","Atleta orgulloso","Patada impecable","Reflejo perfecto","Elegancia absoluta","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":106,"meta":["Near","Death Note","S","psychic","#d6f0ff","Estratega silencioso","Jaque de piezas","Dados del destino","Última deducción","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":107,"meta":["Mello","Death Note","A","blast","#f3c486","Estratega impulsivo","Trampa explosiva","Caza de sombras","Plan arriesgado","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":108,"meta":["Nijika Ijichi","Bocchi the Rock!","A","sonic","#ffcf7c","Ritmo brillante","Golpe de batería","Compás de oro","Final a todo volumen","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":109,"meta":["Ryo Yamada","Bocchi the Rock!","A","sonic","#94b9eb","Bajista de ondas","Pulso de bajo","Frecuencia azul","Eco profundo","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":110,"meta":["Ikuyo Kita","Bocchi the Rock!","A","sonic","#ff9aaa","Guitarrista luminosa","Acorde carmesí","Ráfaga de notas","Concierto estelar","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":111,"meta":["Taro Sakamoto","Sakamoto Days","SS","strike","#bde1c6","Exasesino legendario","Contraataque cotidiano","Puño del tendero","Instinto absoluto","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":112,"meta":["Shin Asakura","Sakamoto Days","S","psychic","#a1e0f9","Telépata de combate","Predicción mental","Evasión instantánea","Lectura total","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":113,"meta":["Nagumo","Sakamoto Days","SS","blade","#fa879b","Maestro del engaño","Filo secreto","Cambio de identidad","Mil cortes","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":114,"meta":["Rudo","Gachiakuta","S","strike","#87d6d1","Puños de chatarra","Golpe de guante","Furia de residuos","Despertar del objeto","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":115,"meta":["Enjin","Gachiakuta","S","wind","#8ddbd0","Portador del paraguas","Vendaval de acero","Torbellino guardián","Ciclón desgarrador","barrier"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":116,"meta":["Zanka","Gachiakuta","A","blade","#d9c18a","Guerrero del bastón","Estocada de hierro","Giro del asta","Lluvia de golpes","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"},{"id":117,"meta":["Riyo","Gachiakuta","S","blade","#ff738c","Tijeras implacables","Corte cruzado","Tijera creciente","Cizalla final","rush"],"frames":{"idle":[0,1,2,3],"combat_idle":[0,1,2,3],"walk":[4,5,6,7,8,9],"jump":[10,11],"attack":[12,13,14,15],"one":[16,17,18,19],"two":[20,21,22,23],"ult":[20,21,22,24],"hurt":[28,28],"guard":[0,1],"ko":[31,31],"defeat":[31,31]},"atlas":"[asset redacted]","portrait":"[asset redacted]"}];
const V55_ATLAS_IMAGES=new Map();
for(const pack of V55_PACKS){
  const [name,anime,rank,element,col,style,pow1,pow2,ultimate,variant]=pack.meta;
  const id=roster.length, fast=variant==='rush', defense=variant==='barrier';
  if(id!==pack.id)throw Error('V55 fighter order mismatch: '+name+' '+id);
  const rarityLabel=rank==='SSS'?'CELESTIAL (SSS)':rank==='SS'?'MÍTICO (SS)':rank==='S'?'LEGENDARIO (S)':rank==='A'?'ÉPICO (A)':'RARO (B)';
  const fighter={id,name,anime,rank,rarityLabel,style,difficulty:fast?'★★☆ (Ágil)':'★★★ (Técnica)',
    col,accent:'#ffe4b3',element,variant,bgGrad:'linear-gradient(135deg,#101529,'+col+'70)',
    quote:'«'+name+' entra en la grieta de '+anime+'.»',moves:[pow1,pow2,ultimate],
    moveDescs:[['COMBO BÁSICO','Tres golpes y doble salto.'],
      [pow1,'Primera habilidad, con efecto y recarga individuales.'],
      [pow2,'Segunda habilidad, con efecto y recarga individuales.'],
      [ultimate,'Definitiva direccional al completar la energía de Rift.']],
    speed:fast?390:355,jumpV:fast?-606:-578,reach:fast?116:133,dmg:fast?8.6:9.6,weight:fast?.95:1.05,
    stats:[['VELOCIDAD',fast?93:79],['ALCANCE',fast?77:90],['PODER',rank==='SS'?92:rank==='S'?85:79],
      ['DEFENSA',defense?93:73],['MOVILIDAD',fast?94:78]],
    icons:{one:roster[1].icons.one,two:roster[0].icons.two,ult:roster[1].icons.ult}};
  if(['A','S','SS','SSS'].includes(rank))fighter.moveDescs.push(['RIFT LINK','Cancela combos básicos con habilidades.']);
  if(['S','SS','SSS'].includes(rank))fighter.moveDescs.push(['PASIVA','Recarga mejorada durante combos.']);
  roster.push(fighter);
  ANIME_FULL_SRC.push(pack.portrait);ANIME_BUST_SRC.push(pack.portrait);
  const portrait=new Image();portrait.src=pack.portrait;
  fullImgs.push(portrait);bustImgs.push(portrait);
  const atlas=new Image();V55_ATLAS_IMAGES.set(id,atlas);
  const actions={};
  for(const [state,indices] of Object.entries(pack.frames))
    actions[state]=indices.map(index=>[atlas,.5,136,138,(index%8)*136,Math.floor(index/8)*138,136,138]);
  frames.push(actions);
}
if(roster.length!==118||frames.length!==118)throw Error('V55 roster integrity failed');


function v32EnsureAtlas(id){
  if(id>=97&&id<roster.length){const image=V55_ATLAS_IMAGES.get(id);if(image&&!image.src)image.src=V55_PACKS[id-97].atlas;return;}
  if(id>=67&&id<97){const image=V51_ATLAS_IMAGES.get(id);if(image&&!image.src)image.src=V51_PACKS[id-67].atlas;return;}
  if(id<25||id>=67)return;
  const image=V32_ATLAS_IMAGES.get(id);
  if(image&&!image.src)image.src=V32_PACKS[id-25].atlas;
}

// Draw either traditional one-image frames or the atlas-cropped V24 frames.
function blitFrame(ctx,fr,x,y,w,h) {
  if (fr.length>=8) ctx.drawImage(fr[0],fr[4],fr[5],fr[6],fr[7],x,y,w,h);
  else ctx.drawImage(fr[0],x,y,w,h);
}

// ============================================================
// 2. CONFIG & PROFILE PERSISTENCE (localStorage) + I18N
// ============================================================
const CFG_KEY = 'animeRift_cfg_v22';
const PROF_KEY = 'animeRift_prof_v22';

const DEFAULT_CFG = {
  quality: 'auto', // low | med | high | auto
  fpsCap: 60,      // 30 | 60
  particles: true,
  shadows: true,
  shake: true,
  showFps: false,
  timerOn: true,
  masterVol: 0.85,
  musicVol: 0.45,
  sfxVol: 0.90,
  touchMode: 'auto', // auto | on | off
  touchScale: 1.0,
  touchAlpha: 0.92,
  touchPadX: 0,
  touchPadY: 0,
  stickSens: 1.0,
  stickDeadzone: 0.14,
  vibrate: true,
  lang: 'es', // es | en
  reduceFlash: false,
  skipIntro: false,
  binds: {
    left: 'a', right: 'd', jump: 'w', crouch: 's',
    attack: 'j', one: 'z', two: 'x', ult: 'c', block: 'f', dash: 'q'
  }
};

const DEFAULT_PROF = {
  name: 'LUCHADOR',
  xp: 0,
  matches: 0,
  wins: 0,
  losses: 0,
  draws: 0,
  picks: [0, 0],
  bestCombo: 0,
  totalParries: 0,
  totalRifts: 0,
  totalDmg: 0,
  mastery: {}, // Individual fighter XP persists independently of account level.
  equippedPortrait: 'bust_1',
  equippedTitle: 'novato',
  equippedSkin: { 0: 'wag_classic', 1: 'rem_classic' }
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return JSON.parse(JSON.stringify(fallback));
    const parsed = JSON.parse(raw);
    const out = Object.assign(JSON.parse(JSON.stringify(fallback)), parsed);
    if (fallback.binds && parsed.binds) out.binds = Object.assign({}, fallback.binds, parsed.binds);
    return out;
  } catch (_) {
    return JSON.parse(JSON.stringify(fallback));
  }
}
let cfg = loadJson(CFG_KEY, DEFAULT_CFG);
let prof = loadJson(PROF_KEY, DEFAULT_PROF);
if(!prof.mastery||typeof prof.mastery!=='object'||Array.isArray(prof.mastery))prof.mastery={};
// Explicit control migration from the older V22/V23 saves; preserve other custom bindings.
if (cfg.binds.ult === 'v') cfg.binds.ult = 'c';
if (cfg.binds.block === 'k') cfg.binds.block = 'f';
function saveCfg() { try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); } catch (_) {} applyCfgLive(); }
function saveProf() { try { localStorage.setItem(PROF_KEY, JSON.stringify(prof)); } catch (_) {} refreshProfileHeader(); }

const I18N = {
  es: {
    tagline: '118 LUCHADORES · UNIVERSOS EN COLISIÓN', pressStart: 'PULSA PARA COMENZAR',
    mainSub: 'MENÚ PRINCIPAL', mPlay: 'JUGAR', mTrain: 'ENTRENAMIENTO', mChars: 'PERSONAJES',
    mColl: 'COLECCIÓN', mProf: 'PERFIL', mCfg: 'CONFIGURACIÓN', mCred: 'CRÉDITOS',
    modeTitle: 'SELECCIÓN DE MODO', modeCpu: 'COMBATE CONTRA CPU', modeTrain: 'ENTRENAMIENTO',
    modeMulti: 'MULTIJUGADOR', modeRank: 'CLASIFICATORIAS',
    charTitle: 'SELECCIÓN DE PERSONAJES', confirmChar: 'CONFIRMAR ›',
    stageTitle: 'SELECCIÓN DE ESCENARIO', enterFight: 'ENTRAR AL COMBATE ›',
    cfgTitle: 'CONFIGURACIÓN', profTitle: 'PERFIL DEL LUCHADOR', collTitle: 'COLECCIÓN', credTitle: 'CRÉDITOS Y CONTROLES'
  },
  en: {
    tagline: 'TWO WORLDS · ONE RIFT', pressStart: 'PRESS TO START',
    mainSub: 'MAIN MENU', mPlay: 'PLAY', mTrain: 'TRAINING', mChars: 'FIGHTERS',
    mColl: 'COLLECTION', mProf: 'PROFILE', mCfg: 'SETTINGS', mCred: 'CREDITS',
    modeTitle: 'MODE SELECT', modeCpu: 'VS CPU BATTLE', modeTrain: 'TRAINING MODE',
    modeMulti: 'MULTIPLAYER', modeRank: 'RANKED MATCH',
    charTitle: 'CHARACTER SELECT', confirmChar: 'CONFIRM ›',
    stageTitle: 'STAGE SELECT', enterFight: 'ENTER BATTLE ›',
    cfgTitle: 'SETTINGS', profTitle: 'FIGHTER PROFILE', collTitle: 'COLLECTION', credTitle: 'CREDITS & CONTROLS'
  }
};

function applyLang() {
  const dict = I18N[cfg.lang] || I18N.es;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const k = el.dataset.i18n;
    if (dict[k]) el.textContent = dict[k];
  });
}

const TITLES_CATALOG = [
  { id: 'novato', name: 'Novato de la Grieta', desc: 'Disponible desde el inicio.', check: () => true },
  { id: 'victor', name: 'Vencedor Dimensional', desc: 'Consigue tu primera victoria contra la CPU.', check: () => prof.wins >= 1 },
  { id: 'parry', name: 'Muro Inquebrantable', desc: 'Realiza 3 bloqueos perfectos acumulados.', check: () => prof.totalParries >= 3 },
  { id: 'combo', name: 'Tormenta de Golpes', desc: 'Alcanza un combo de 5 o más golpes.', check: () => prof.bestCombo >= 5 },
  { id: 'rift', name: 'Rompedor de Grietas', desc: 'Ejecuta un Rift Break vertical.', check: () => prof.totalRifts >= 1 },
  { id: 'master', name: 'Maestro Dimensional', desc: 'Llega a maestría nivel 5 con cualquier luchador.', check: () => roster.some(r => getMasteryInfo(r.id).level>=5) },
  { id: 'veteran', name: 'Leyenda del Abismo', desc: 'Completa 10 combates oficiales.', check: () => prof.matches >= 10 }
];
const PORTRAITS_CATALOG = [
  { id: 'bust_1', name: 'Rem · Ilustración Anime', src: () => ANIME_BUST_SRC[1], unlocked: () => true },
  { id: 'bust_0', name: 'Waguri · Ilustración Anime', src: () => ANIME_BUST_SRC[0], unlocked: () => true },
  { id: 'pix_1', name: 'Rem · Pixel Clásico', src: () => refs[1], unlocked: () => prof.matches >= 1, req: 'Juega 1 combate' },
  { id: 'pix_0', name: 'Waguri · Pixel Clásico', src: () => refs[0], unlocked: () => prof.matches >= 1, req: 'Juega 1 combate' }
];
const SKINS_CATALOG = [
  { id: 'rem_classic', charId: 1, name: 'Rem · Sirvienta de Roswaal', status: 'EQUIPABLE', unlocked: true },
  { id: 'wag_classic', charId: 0, name: 'Waguri · Uniforme Estelar', status: 'EQUIPABLE', unlocked: true },
  { id: 'rem_oni', charId: 1, name: 'Rem · Oni Desatada', status: 'PRÓXIMA ACTUALIZACIÓN', unlocked: false },
  { id: 'wag_festival', charId: 0, name: 'Waguri · Festival Nocturno', status: 'PRÓXIMA ACTUALIZACIÓN', unlocked: false }
];

function getLevelInfo() {
  const lvl = Math.floor(prof.xp / 200) + 1;
  const cur = prof.xp % 200;
  return { lvl, cur, next: 200 };
}
function getMasteryInfo(charId) {
  const data=prof.mastery?.[charId]||{xp:0,wins:0,matches:0};
  const xp=Math.max(0,Number(data.xp)||0);
  let level=1,remaining=xp,next=90;
  while(level<30&&remaining>=next){remaining-=next;level++;next=90+35*(level-1);}
  const title=level>=20?'LEYENDA DE LA GRIETA':level>=10?'MAESTRO DE COMBATE':
    level>=5?'ESPECIALISTA':level>=3?'DISCÍPULO':'RECLUTA DIMENSIONAL';
  return {level,cur:remaining,next,percent:level>=30?100:remaining/next*100,
    title,xp,wins:data.wins||0,matches:data.matches||0};
}
function awardMastery(charId,won,stats) {
  if(!prof.mastery[charId])prof.mastery[charId]={xp:0,wins:0,matches:0};
  const entry=prof.mastery[charId];
  const gain=(won?75:40)+Math.min(96,(stats.hitsLanded||0)*4)+
    Math.min(60,(stats.maxCombo||0)*8)+Math.min(48,(stats.parries||0)*12);
  entry.xp+=gain;entry.matches++;if(won)entry.wins++;
  return {gain,level:getMasteryInfo(charId).level};
}
function getPortraitUrl(id) {
  const it = PORTRAITS_CATALOG.find(x => x.id === id) || PORTRAITS_CATALOG[0];
  return it.src();
}
function getTitleName(id) {
  const it = TITLES_CATALOG.find(x => x.id === id) || TITLES_CATALOG[0];
  return it.name;
}

// ============================================================
// 3. WEB AUDIO ENGINE: SFX + PROCEDURAL BGM (OFFLINE)
// ============================================================
let audioCtx = null, bgmTimer = 0, bgmMode = 'none', bgmStep = 0;
function ensureAudio() {
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  } catch (_) { return null; }
}
function effectiveVol(kind) {
  const base = kind === 'music' ? cfg.musicVol : cfg.sfxVol;
  return Math.max(0, Math.min(1, cfg.masterVol * base));
}
function playTone(type, f0, f1, dur, vol = 0.14, delay = 0, kind = 'sfx') {
  const v = vol * effectiveVol(kind);
  if (v <= 0.002) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(40, f0), t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + dur);
    gain.gain.setValueAtTime(v, t);
    gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    osc.connect(gain); gain.connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.015);
  } catch (_) {}
}
function playNoise(dur, vol = 0.12, highpass = 600) {
  const v = vol * effectiveVol('sfx');
  if (v <= 0.002) return;
  const ctx = ensureAudio();
  if (!ctx) return;
  try {
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const flt = ctx.createBiquadFilter();
    flt.type = 'highpass'; flt.frequency.value = highpass;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(v, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    src.connect(flt); flt.connect(gain); gain.connect(ctx.destination);
    src.start();
  } catch (_) {}
}
function playSfx(name) {
  switch (name) {
    case 'uiMove': playTone('triangle', 520, 660, 0.045, 0.07); break;
    case 'uiOk': playTone('triangle', 580, 920, 0.09, 0.11); playTone('sine', 880, 1180, 0.08, 0.07, 0.04); break;
    case 'uiBack': playTone('triangle', 420, 240, 0.08, 0.09); break;
    case 'uiSlash': playNoise(0.14, 0.09, 1400); playTone('sine', 420, 860, 0.12, 0.07); break;
    case 'jump': playTone('triangle', 240, 480, 0.11, 0.11); break;
    case 'djump': playTone('sine', 360, 740, 0.13, 0.13); break;
    case 'dash': playNoise(0.12, 0.09, 1200); playTone('sine', 300, 140, 0.10, 0.08); break;
    case 'swing': playNoise(0.08, 0.08, 1500); break;
    case 'hit': playNoise(0.09, 0.15, 300); playTone('square', 190, 75, 0.09, 0.12); break;
    case 'heavy': playNoise(0.15, 0.19, 180); playTone('sawtooth', 160, 52, 0.16, 0.15); break;
    case 'block': playTone('triangle', 540, 320, 0.08, 0.13); break;
    case 'parry': playTone('sine', 880, 1560, 0.18, 0.16); playTone('triangle', 1320, 1980, 0.16, 0.11, 0.04); break;
    case 'break': playNoise(0.24, 0.18, 400); playTone('sawtooth', 420, 90, 0.28, 0.16); break;
    case 'ice': playTone('sine', 1100, 620, 0.16, 0.12); playTone('triangle', 1550, 980, 0.12, 0.08, 0.03); break;
    case 'star': playTone('sine', 660, 1180, 0.14, 0.11); playTone('sine', 880, 1420, 0.12, 0.08, 0.04); break;
    case 'shield': playTone('sine', 420, 840, 0.22, 0.12); break;
    case 'ult': playTone('sawtooth', 140, 560, 0.35, 0.15); playNoise(0.35, 0.14, 500); break;
    case 'rift': playNoise(0.28, 0.20, 220); playTone('sawtooth', 260, 780, 0.26, 0.16); break;
    case 'ko': playNoise(0.42, 0.22, 160); playTone('sawtooth', 220, 48, 0.48, 0.19); break;
    case 'vs': playTone('sawtooth', 180, 340, 0.22, 0.11); playNoise(0.16, 0.09, 900); break;
    case 'go': playTone('square', 440, 880, 0.22, 0.12); break;
  }
}
function setBgm(mode) {
  if (bgmMode === mode) return;
  bgmMode = mode;
  clearInterval(bgmTimer);
  bgmStep = 0;
  if (mode === 'none') return;
  const menuNotes = [220, 261.6, 329.6, 392, 329.6, 261.6, 293.7, 349.2];
  const battleNotes = [146.8, 174.6, 220, 261.6, 293.7, 261.6, 220, 196];
  const interval = mode === 'battle' ? 190 : 340;
  bgmTimer = setInterval(() => {
    if (document.hidden || effectiveVol('music') <= 0.003) return;
    const seq = mode === 'battle' ? battleNotes : menuNotes;
    const f = seq[bgmStep % seq.length];
    if (mode === 'battle') {
      playTone('sawtooth', f, f * 0.99, 0.14, 0.045, 0, 'music');
      if (bgmStep % 2 === 0) playTone('triangle', f * 2, f * 2, 0.10, 0.032, 0, 'music');
    } else {
      playTone('sine', f, f * 1.005, 0.30, 0.042, 0, 'music');
      if (bgmStep % 4 === 0) playTone('triangle', f * 0.5, f * 0.5, 0.55, 0.036, 0, 'music');
    }
    bgmStep++;
  }, interval);
}
function triggerHaptic(ms = 14) {
  if (cfg.vibrate && navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} }
}

// ============================================================
// 4. PARALLAX 3-LAYER SCENERY GENERATOR (ALSO POWERS STAGE THUMBS!)
// ============================================================
const scenery=Array(stages.length).fill(null);
const sceneryUsage=Array(stages.length).fill(0);
let sceneryTick=0;
function getScenery(idx) { idx = ((idx % 4) + 4) % 4;
  if(scenery[idx]){sceneryUsage[idx]=++sceneryTick;return scenery[idx];}
  const st=stages[idx];
  let seed = 1013 + idx * 777;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  const far = document.createElement('canvas');
  far.width = 1440; far.height = 720;
  const g0 = far.getContext('2d');
  const sky = g0.createLinearGradient(0, 0, 0, 720);
  sky.addColorStop(0, ['#0D1330', '#3D2444', '#080922', '#0D2B38'][idx]);
  sky.addColorStop(0.62, ['#A75A84', '#F2B19F', '#52398E', '#9CB9A0'][idx]);
  sky.addColorStop(1, '#141E33');
  g0.fillStyle = sky; g0.fillRect(0, 0, 1440, 720);

  for (let i = 0; i < 140; i++) {
    g0.fillStyle = `rgba(255,248,238,${(0.18 + rnd() * 0.65).toFixed(2)})`;
    const sz = rnd() > 0.85 ? 2 : 1;
    g0.fillRect(rnd() * 1440, rnd() * 290, sz, sz);
  }

  const mx = [900, 760, 720, 880][idx], my = [130, 145, 175, 125][idx];
  const glow = g0.createRadialGradient(mx, my, 8, mx, my, idx === 2 ? 190 : 145);
  glow.addColorStop(0, idx === 2 ? '#E8C4FFCC' : '#FFF3DBBB');
  glow.addColorStop(0.45, idx === 2 ? '#8A4FFF55' : '#FFD1C244');
  glow.addColorStop(1, '#FFFFFF00');
  g0.fillStyle = glow; g0.beginPath(); g0.arc(mx, my, 200, 0, Math.PI * 2); g0.fill();
  if (idx === 2) {
    g0.strokeStyle = '#E5CCFF'; g0.lineWidth = 4;
    g0.beginPath(); g0.ellipse(mx, my, 92, 34, -0.25, 0, Math.PI * 2); g0.stroke();
    g0.strokeStyle = '#7BF0FF88'; g0.lineWidth = 2;
    g0.beginPath(); g0.ellipse(mx, my, 124, 46, -0.25, 0, Math.PI * 2); g0.stroke();
  } else {
    g0.fillStyle = idx === 1 ? '#FFE6D8' : '#FFF4DE';
    g0.beginPath(); g0.arc(mx, my, 46, 0, Math.PI * 2); g0.fill();
  }

  for (let l = 0; l < 2; l++) {
    g0.fillStyle = [
      ['#36345C', '#242947'], ['#724C68', '#523854'],
      ['#27204D', '#19173A'], ['#385E68', '#254450']
    ][idx][l];
    g0.beginPath(); g0.moveTo(0, 720);
    for (let x = -20; x <= 1460; x += 24) g0.lineTo(x, 290 + l * 65 + Math.sin(x * 0.007 + l * 2.1) * 52 + rnd() * 24);
    g0.lineTo(1440, 720); g0.closePath(); g0.fill();
  }

  const mid = document.createElement('canvas');
  mid.width = 1560; mid.height = 720;
  const g1 = mid.getContext('2d');
  if (idx === 0) {
    for (let i = 0; i < 42; i++) {
      const bx = i * 38 + rnd() * 8, bh = 110 + rnd() * 230, bw = 26 + rnd() * 20, by = 640 - bh;
      g1.fillStyle = i % 2 ? '#162038' : '#1B1D3B';
      g1.fillRect(bx, by, bw, bh);
      g1.fillStyle = rnd() > 0.5 ? '#57E6FF99' : '#FF6EC799';
      g1.fillRect(bx + 2, by + 2, bw - 4, 3);
      for (let yy = by + 12; yy < 620; yy += 14) {
        for (let xx = bx + 5; xx < bx + bw - 6; xx += 8) {
          if (rnd() > 0.38) {
            g1.fillStyle = rnd() > 0.72 ? '#FF8AD899' : rnd() > 0.4 ? '#7EF3FF88' : '#FFD89A77';
            g1.fillRect(xx, yy, 3, 6);
          }
        }
      }
    }
  } else if (idx === 1) {
    const px = 1120; g1.fillStyle = '#33203B';
    for (let t = 0; t < 4; t++) {
      const w = 130 - t * 22, y = 480 - t * 54;
      g1.fillRect(px - w * 0.34, y, w * 0.68, 48);
      g1.beginPath(); g1.moveTo(px - w * 0.6, y + 6); g1.lineTo(px + w * 0.6, y + 6);
      g1.lineTo(px + w * 0.42, y - 10); g1.lineTo(px - w * 0.42, y - 10); g1.closePath(); g1.fill();
    }
    const tx = 410; g1.fillStyle = '#8B2F4D';
    g1.fillRect(tx - 62, 420, 14, 190); g1.fillRect(tx + 48, 420, 14, 190);
    g1.fillRect(tx - 84, 412, 168, 16); g1.fillRect(tx - 70, 444, 140, 10);
    for (let i = 0; i < 24; i++) {
      const x = i * 68 + rnd() * 20, y = 510 + rnd() * 40;
      g1.fillStyle = '#2D1D34'; g1.fillRect(x, y, 7, 130);
      for (let j = 0; j < 6; j++) {
        g1.fillStyle = j % 2 ? '#E38BB488' : '#FFB8D477';
        g1.beginPath(); g1.ellipse(x + (rnd() - 0.5) * 44, y - 8 + rnd() * 22, 24 + rnd() * 16, 15, 0, 0, Math.PI * 2); g1.fill();
      }
    }
  } else if (idx === 2) {
    for (let i = 0; i < 18; i++) {
      const x = 40 + i * 86 + rnd() * 24, y = 260 + rnd() * 240, w = 22 + rnd() * 26, h = 55 + rnd() * 110;
      g1.fillStyle = '#1B1640';
      g1.beginPath(); g1.moveTo(x + w / 2, y); g1.lineTo(x + w, y + h * 0.25);
      g1.lineTo(x + w * 0.8, y + h); g1.lineTo(x + w * 0.2, y + h);
      g1.lineTo(x, y + h * 0.25); g1.closePath(); g1.fill();
      g1.strokeStyle = '#9C72FF66'; g1.lineWidth = 2; g1.stroke();
    }
  } else {
    g1.fillStyle = '#1D3642'; g1.fillRect(580, 390, 380, 220);
    for (const sx of [610, 770, 930]) {
      g1.beginPath(); g1.moveTo(sx - 34, 395); g1.lineTo(sx, 275); g1.lineTo(sx + 34, 395); g1.closePath(); g1.fill();
    }
    g1.fillStyle = '#FFE29C88';
    for (let wx = 605; wx < 940; wx += 36) g1.fillRect(wx, 435, 12, 24);
    for (let i = 0; i < 30; i++) {
      const x = i * 54 + rnd() * 16, h = 75 + rnd() * 95;
      g1.fillStyle = i % 2 ? '#1A3C42' : '#244E52';
      g1.beginPath(); g1.ellipse(x, 600 - h * 0.5, 16 + rnd() * 10, h * 0.6, 0, 0, Math.PI * 2); g1.fill();
    }
  }
  scenery[idx]={far,mid};sceneryUsage[idx]=++sceneryTick;
  const resident=scenery.map((v,i)=>v?i:-1).filter(i=>i>=0);
  if(resident.length>2){
    const victim=resident.filter(i=>i!==idx).sort((a,b)=>sceneryUsage[a]-sceneryUsage[b])[0];
    if(victim!==undefined)scenery[victim]=null;
  }
  return scenery[idx];
}

// Detailed world structures are baked offscreen, with a two-stage LRU cache.
// A 3.6k map costs ~10 MB per canvas: never keep all four at full size on mobile.
const worldDecorCache=[null,null,null,null];
const worldDecorUsage=[0,0,0,0];
let worldDecorTick=0;
function getWorldDecor(idx){
  if(worldDecorCache[idx]){worldDecorUsage[idx]=++worldDecorTick;return worldDecorCache[idx];}
  const off=document.createElement('canvas');off.width=WORLD_WIDTH;off.height=720;
  const g=off.getContext('2d');const col=stages[idx].trim;
  let seed=49271+idx*9049;
  const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
  for(let i=0;i<Math.ceil(WORLD_WIDTH/141);i++){
    const x=115+i*141+rnd()*34;
    if(idx===0){
      // Tokyo: raised rail supports, suspended street signs, holograms.
      const h=75+rnd()*130,y=565-h;
      g.fillStyle='#121b32';g.fillRect(x,y,18,h);
      g.fillStyle='#2d4564';g.fillRect(x+3,y,3,h);
      g.fillStyle=i%2?'#285375':'#663e78';g.fillRect(x-30,y-18,82,42);
      g.strokeStyle=i%2?'#63e5ff':'#fb9bdf';g.lineWidth=3;g.strokeRect(x-28,y-16,78,38);
      g.fillStyle='#ebeffb';g.font='900 13px monospace';g.fillText(['RIFT','NEO-26','EXIT','TOKYO'][i%4],x-22,y+8);
      g.strokeStyle='#72adcd55';g.lineWidth=2;g.beginPath();g.moveTo(x+52,y);g.lineTo(x+125,y-18);g.stroke();
      g.fillStyle='#83e5ff88';g.fillRect(x+2,y+14,12,5);
    }else if(idx===1){
      // Sakura: torii gates, lantern poles, layered blossom branches.
      g.fillStyle='#5d314e';g.fillRect(x-27,405,13,164);g.fillRect(x+28,405,13,164);
      g.fillStyle='#a6526d';g.fillRect(x-44,403,102,15);g.fillRect(x-38,427,90,9);
      g.fillStyle='#f6b8b3';g.fillRect(x-45,400,104,3);
      for(let k=0;k<5;k++){
        const bx=x-45+rnd()*112,by=335-rnd()*55;
        g.fillStyle=k%2?'#ffaed46b':'#fbd9d188';
        g.beginPath();g.ellipse(bx,by,24+rnd()*14,12+rnd()*10,rnd(),0,Math.PI*2);g.fill();
      }
      g.fillStyle='#ffddad';g.fillRect(x+35,445,10,15);g.fillStyle='#ffa9a8';g.fillRect(x+34,460,12,4);
    }else if(idx===2){
      // Void: fractured basalt pylons, floating rock and rune seams.
      const h=80+rnd()*155,y=570-h;
      g.fillStyle=i%2?'#21183f':'#181b45';
      g.beginPath();g.moveTo(x-25,570);g.lineTo(x-39,y+32);g.lineTo(x,y);g.lineTo(x+31,y+25);g.lineTo(x+23,570);g.closePath();g.fill();
      g.strokeStyle='#9f74ed8c';g.lineWidth=2;g.beginPath();g.moveTo(x,y+19);g.lineTo(x+10,y+48);g.lineTo(x-4,y+84);g.stroke();
      g.fillStyle='#7862bf77';
      for(let k=0;k<4;k++)g.fillRect(x-35+rnd()*75,y-65-rnd()*60,8+rnd()*18,4+rnd()*10);
    }else{
      // Lugunica: manicured hedges, garden arches, lampposts and windows.
      g.fillStyle='#152d35';g.fillRect(x-8,398,16,172);
      g.strokeStyle='#88b8ac';g.lineWidth=4;g.beginPath();g.arc(x,392,28,Math.PI,0);g.stroke();
      g.fillStyle='#90d0a65a';
      for(let k=0;k<6;k++){
        g.beginPath();g.ellipse(x-38+k*17,532-rnd()*14,24,36+rnd()*14,0,0,Math.PI*2);g.fill();
      }
      g.fillStyle='#ffeab4';g.fillRect(x+8,423,6,14);g.fillStyle='#f5e5bf88';g.beginPath();g.arc(x+11,416,11,0,Math.PI*2);g.fill();
    }
  }
  // Distinct landmark architecture, not a stretched background image.
  // Everything below is prerendered once and then camera-cropped.
  if(idx===0){
    // Elevated railways, sky bridges and dense windows between urban blocks.
    for(const cx of [490,1460,2360,3150]){
      const y=292+(cx%3)*13;
      g.fillStyle='#151e38';g.fillRect(cx-205,y,410,52);
      g.fillStyle='#293752';g.fillRect(cx-207,y-9,414,12);
      g.fillStyle='#f0b6dfaa';g.fillRect(cx-178,y+6,360,3);
      for(let q=0;q<12;q++){
        g.fillStyle=q%3===0?'#dbe6fe':'#6fdcf4a8';
        g.fillRect(cx-180+q*30,y+16,19,20);
      }
      for(const dx of [-174,174]){
        g.fillStyle='#141c30';g.fillRect(cx+dx-8,y+52,16,565-(y+52));
        g.fillStyle='#6ee1ff55';g.fillRect(cx+dx-4,y+62,3,500-(y+62));
      }
      g.strokeStyle='#ffb4e788';g.lineWidth=2;g.beginPath();
      g.moveTo(cx-230,y-35);g.lineTo(cx+230,y-35);g.stroke();
    }
  }else if(idx===1){
    // Two monumental pagodas and stone stairways imply a larger temple.
    for(const cx of [975,2740]){
      g.fillStyle='#483045';g.fillRect(cx-99,337,198,230);
      g.fillStyle='#efb9ae66';
      for(let floor=0;floor<4;floor++){
        const y=332-floor*45,w=126-floor*17;
        g.fillStyle='#5e3447';g.fillRect(cx-w/2,y-18,w,48);
        g.fillStyle='#ad5d76';g.beginPath();
        g.moveTo(cx-w/2-25,y);g.lineTo(cx,y-36);g.lineTo(cx+w/2+25,y);
        g.lineTo(cx+w/2+23,y+7);g.lineTo(cx-w/2-23,y+7);g.closePath();g.fill();
        g.fillStyle='#ffbeba';g.fillRect(cx-5,y-14,10,19);
      }
      g.fillStyle='#7c4d65';
      for(let yy=530;yy<575;yy+=10)g.fillRect(cx-125+(yy-530)*.5,yy,250-(yy-530),7);
    }
  }else if(idx===2){
    // Dimensional rift portals and split basalt monolith rings.
    for(const cx of [850,1900,3050]){
      const cy=325+(cx%3)*30;
      const glow=g.createRadialGradient(cx,cy,12,cx,cy,195);
      glow.addColorStop(0,'#dbc4ff88');glow.addColorStop(.4,'#8c65e73a');glow.addColorStop(1,'#815fda00');
      g.fillStyle=glow;g.fillRect(cx-200,cy-200,400,400);
      g.strokeStyle='#b6a5f2ad';g.lineWidth=10;
      g.beginPath();g.ellipse(cx,cy,75,150,-.11,0,Math.PI*2);g.stroke();
      g.strokeStyle='#78dfff99';g.lineWidth=3;
      g.beginPath();g.ellipse(cx,cy,58,133,.15,0,Math.PI*2);g.stroke();
      for(let i=0;i<10;i++){
        const a=i*Math.PI*2/10;
        g.fillStyle='#b6a1ef88';g.fillRect(cx+Math.cos(a)*107,cy+Math.sin(a)*176,12,8);
      }
    }
  }else{
    // Mansions, glasshouses and moonlit colonnades in the garden district.
    for(const cx of [780,1830,2940]){
      g.fillStyle='#253b45';g.fillRect(cx-174,318,350,252);
      g.fillStyle='#39515b';
      for(let bx=-165;bx<=165;bx+=110){
        g.beginPath();g.moveTo(cx+bx-45,320);g.lineTo(cx+bx,248);
        g.lineTo(cx+bx+45,320);g.closePath();g.fill();
      }
      for(let xx=cx-145;xx<cx+160;xx+=57){
        for(let yy=355;yy<510;yy+=67){
          g.fillStyle='#111c2c';g.fillRect(xx-3,yy-4,29,44);
          g.fillStyle='#ffdf9c91';g.fillRect(xx,yy,23,36);
          g.fillStyle='#f8f5deaa';g.fillRect(xx+10,yy,3,36);
        }
      }
      g.fillStyle='#4e7b6f';g.fillRect(cx-210,547,420,18);
    }
  }
  // Strong silhouettes beneath each raised traversable platform.
  for(const [x,y,w] of stages[idx].plats.slice(1)){
    const supportX=x+w*.50;
    g.fillStyle=['#14253c','#48304b','#191333','#25484a'][idx];
    g.fillRect(supportX-8,y+20,16,570-y-20);
    g.fillStyle=col+'70';g.fillRect(supportX-3,y+24,6,570-y-28);
    g.strokeStyle=col+'a0';g.lineWidth=2;
    g.beginPath();g.moveTo(supportX-8,y+38);g.lineTo(supportX-27,y+73);g.moveTo(supportX+8,y+38);g.lineTo(supportX+27,y+73);g.stroke();
  }
  // Ground-level rail/seam detail connects the full 2.6k world.
  g.fillStyle='#090e1f';g.fillRect(80,605,WORLD_WIDTH-160,15);
  for(let x=98;x<WORLD_WIDTH-100;x+=64){
    g.fillStyle=col+'65';g.fillRect(x,607,25,2);
    g.fillStyle='#020914';g.fillRect(x+36,604,5,15);
  }
  worldDecorCache[idx]=off;
  worldDecorUsage[idx]=++worldDecorTick;
  const resident=worldDecorCache.map((v,i)=>v?i:-1).filter(i=>i>=0);
  if(resident.length>2){
    const victim=resident.filter(i=>i!==idx).sort((a,b)=>worldDecorUsage[a]-worldDecorUsage[b])[0];
    if(victim!==undefined)worldDecorCache[victim]=null;
  }
  return off;
}

function drawWorldDecor(t){
  const decor=getWorldDecor(stage);
  const cropX=Math.max(0,Math.min(WORLD_WIDTH-1480,Math.round(camX-740)));
  c.drawImage(decor,cropX,0,1480,720,cropX,0,1480,720);
  // Tiny live details, culled to the current camera window.
  const left=camX-800,right=camX+800;
  for(let x=Math.max(0,Math.floor(left/205)*205);x<Math.min(WORLD_WIDTH,right);x+=205){
    const a=.26+.45*(.5+.5*Math.sin(t*2.6+x*.037));
    c.fillStyle=stages[stage].trim;
    c.globalAlpha=a;c.fillRect(x+73,545,4,3);c.globalAlpha=1;
  }
}

function renderStageSnapshot(canvas, idx, panOffset = 0) {
  const ctx = canvas.getContext('2d');
  const cw = canvas.width, ch = canvas.height;
  const sc = getScenery(idx);
  ctx.clearRect(0, 0, cw, ch);
  ctx.drawImage(sc.far, 80 + panOffset * 12, 0, 1280, 720, 0, 0, cw, ch);
  ctx.drawImage(sc.mid, 140 + panOffset * 28, 0, 1280, 720, 0, 0, cw, ch);
  // Tactical panorama: the preview shows the full playable world, including
  // its decorative structures and every platform, rather than the old 1280px slice.
  if(cw>=500)ctx.drawImage(getWorldDecor(idx),0,0,WORLD_WIDTH,720,0,0,cw,ch);
  // Draw miniature platforms
  const sx = cw / WORLD_WIDTH, sy = ch / 720;
  const st = stages[idx];
  for (let i = 0; i < st.plats.length; i++) {
    const [px, py, pw] = st.plats[i];
    const h = i === 0 ? 32 : 20;
    ctx.fillStyle = '#191D36';
    ctx.fillRect(px * sx, py * sy, pw * sx, h * sy);
    ctx.fillStyle = st.trim;
    ctx.fillRect(px * sx, py * sy, pw * sx, Math.max(2, 4 * sy));
  }
}

// ============================================================
// 5. AMBIENT MENU FX CANVAS (STOPS COMPLETELY DURING COMBAT!)
// ============================================================
const $ = id => document.getElementById(id);
const menuFxCv = $('menuFx'), mfCtx = menuFxCv.getContext('2d');
let menuFxRaf = 0, menuFxRunning = false;
const menuMotes = Array.from({ length: 38 }, () => ({
  x: Math.random(), y: Math.random(),
  vx: (Math.random() - 0.5) * 0.035, vy: -0.015 - Math.random() * 0.045,
  sz: 2 + Math.random() * 4.5, ph: Math.random() * 6.28
}));

function resizeMenuFx() {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  menuFxCv.width = Math.max(320, Math.floor(window.innerWidth * dpr * 0.65));
  menuFxCv.height = Math.max(200, Math.floor(window.innerHeight * dpr * 0.65));
}
window.addEventListener('resize', resizeMenuFx);
resizeMenuFx();

let curScreen = 'title';
let choice = 1;       // P1 fighter (default Rem so Main Menu showcases Rem with ice!)
let rivalChoice = 0;  // CPU fighter (default Waguri)
let editingSlot = 0;  // 0 = P1, 1 = Rival
let stage = 0;
let difficulty = 1;
let gameMode = 'cpu'; // 'cpu' | 'training'
let previewAnim = 'idle';
let previewAnimTouchedAt=0;
let configReturnTo = 'main';
let showcaseChar = 1; // 1 = Rem, 0 = Waguri
let rosterPage = 0;
const ROSTER_PAGE_SIZE = 12;

function setThemeByChar(charId) {
  document.body.classList.remove('theme-rem', 'theme-waguri');
  document.body.classList.add(charId === 1 ? 'theme-rem' : 'theme-waguri');
  const r=roster[charId] || roster[1];
  document.documentElement.style.setProperty('--theme',r.col);
  document.documentElement.style.setProperty('--theme2',r.accent);
}

// V25 scene renderer. Every major screen uses animated game sprites instead of
// the large static anime pictures shown in V22–V24. All sizes are CSS pixels,
// so a tall phone and a desktop preserve the same fighter proportions.
function prepareSceneCanvas(canvasId) {
  const cvp=$(canvasId);
  if(!cvp)return null;
  const box=cvp.getBoundingClientRect();
  if(box.width<2||box.height<2)return null;
  const dpr=Math.min(1.4,window.devicePixelRatio||1);
  const cw=Math.round(box.width*dpr),ch=Math.round(box.height*dpr);
  if(cvp.width!==cw||cvp.height!==ch){cvp.width=cw;cvp.height=ch;}
  const ctx=cvp.getContext('2d');
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,box.width,box.height);
  ctx.imageSmoothingEnabled=false;
  return {ctx,w:box.width,h:box.height};
}

function paintAura(ctx,x,y,size,col,t,variant='idle') {
  const radius=size*.34;
  ctx.save();ctx.translate(x,y);
  ctx.globalAlpha=variant==='ult'?.67:.35;
  ctx.strokeStyle=col;ctx.lineWidth=variant==='ult'?3:1.4;
  for(let i=0;i<3;i++){
    ctx.beginPath();ctx.ellipse(0,0,radius+i*12,(radius+i*12)*.58,t*.35+i*1.04,0,Math.PI*2);ctx.stroke();
  }
  for(let i=0;i<8;i++){
    const a=t*(variant==='ult'?2:.6)+i*Math.PI/4;
    const px=Math.cos(a)*(radius+i%3*9),py=Math.sin(a)*(radius*.55+i%3*8);
    ctx.fillStyle=i%3?'#ffffff':col;ctx.fillRect(px-2,py-2,3+(i%2),3+(i%2));
  }
  ctx.restore();
}

function selectPreviewPose(id,t,forcedState='auto') {
  const set=frames[id]||frames[1];
  const phase=(t+id*.13)%7.1;
  let state=forcedState;
  if(state==='auto'){
    state=phase<2.1?'idle':phase<3.4?'walk':phase<4.18?'attack':
      phase<5.15?'one':phase<5.9?'guard':phase<6.6?'combat_idle':'idle';
  }
  const seq=set[state]||set.idle;
  const fps=(state==='idle'||state==='combat_idle')?4.8:
    state==='walk'?9.5:state==='attack'?12:state==='ult'?8:7;
  const idx=Math.floor(t*fps)%Math.max(1,seq.length);
  return {fr:seq[idx]||set.idle[0],state,phase};
}

function paintPixelFighter(ctx,id,x,ground,size,t,opts={}) {
  const r=roster[id]||roster[1];
  const {fr,state,phase}=selectPreviewPose(id,t,opts.state||'auto');
  const im=fr&&fr[0];
  if(!im||!im.complete||!im.naturalWidth)return false;
  const attacking=['attack','one','two','ult'].includes(state);
  const moving=state==='walk';
  const bob=moving?Math.sin(t*18)*Math.min(5,size*.022):Math.sin(t*4+id)*Math.min(3,size*.015);
  const takeoff=state==='jump'?size*.17:0;
  const lean=state==='attack'?.13*Math.sin(phase*16):moving?.045*Math.sin(t*15):0;
  const zoom=1+(state==='ult'?.06:0)+Math.sin(t*4+id)*.008;
  const alphaY=ground-bob-takeoff;
  // Ground contact, reflections and small light trails.
  ctx.save();ctx.globalAlpha=.45;ctx.fillStyle=r.col;
  ctx.beginPath();ctx.ellipse(x,ground+3,size*.27,size*.038,0,0,Math.PI*2);ctx.fill();ctx.restore();
  if(attacking||state==='guard')paintAura(ctx,x,alphaY-size*.47,size,r.col,t,state);
  if(attacking&&opts.effects!==false){
    ctx.save();ctx.translate(x,alphaY-size*.48);
    ctx.rotate(Math.sin(t*12)*.23);
    ctx.strokeStyle=r.accent||'#ffe1b0';ctx.lineWidth=Math.max(3,size*.022);
    ctx.globalAlpha=.62;
    ctx.beginPath();ctx.arc(0,0,size*.43,-1.1,.72);ctx.stroke();
    ctx.strokeStyle=r.col;ctx.lineWidth=Math.max(2,size*.012);
    ctx.beginPath();ctx.arc(0,0,size*.54,-1.1,.72);ctx.stroke();
    ctx.restore();
  }
  const width=fr[2]*size/fr[3],height=size;
  const side=opts.flip?-1:1;
  ctx.save();ctx.translate(x,alphaY);ctx.scale(side*zoom,zoom);ctx.rotate(lean);
  if(moving){
    ctx.globalAlpha=.24;
    blitFrame(ctx,fr,-width*.5-14,-height+1,width,height);
    ctx.globalAlpha=1;
  }
  blitFrame(ctx,fr,-width*(fr[1]??.5),-height,width,height);
  ctx.restore();
  return true;
}

function paintPixelBackdrop(ctx,w,h,t,theme='#a371ef') {
  const sky=ctx.createLinearGradient(0,0,w,h);
  sky.addColorStop(0,'#090e25');sky.addColorStop(.58,'#24224e');sky.addColorStop(1,'#261331');
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
  ctx.save();ctx.translate(w*.54,h*.41);ctx.strokeStyle=theme;ctx.globalAlpha=.24;
  for(let i=0;i<8;i++){
    ctx.save();ctx.rotate(t*.04+i*.16);ctx.lineWidth=i%2?1.8:3.5;
    ctx.beginPath();ctx.ellipse(0,0,h*(.34+i*.035),h*(.34+i*.035),0,0,Math.PI*1.85);ctx.stroke();ctx.restore();
  }
  ctx.restore();
  for(let i=0;i<27;i++){
    const x=i*w/26+(Math.sin(i*7.1+t*.15)*8),y=h*(.48+.18*(.5+.5*Math.sin(i*11)));
    const bh=h-y;
    ctx.fillStyle=i%3?'#11152d':'#171c37';
    ctx.fillRect(x,y,w/26+4,bh);
    ctx.fillStyle=i%4?'#ec92e548':'#90d2ff55';
    for(let iy=y+9;iy<h*.88;iy+=14){
      if((i+Math.floor(iy/14))%4!==0)ctx.fillRect(x+4,iy,3,5);
    }
  }
  const floorY=h*.86;
  ctx.fillStyle='#10142b';ctx.fillRect(0,floorY,w,h-floorY);
  ctx.fillStyle=theme;ctx.globalAlpha=.74;ctx.fillRect(0,floorY,w,3);ctx.globalAlpha=1;
  ctx.strokeStyle='#7d8ab52f';ctx.lineWidth=1;
  for(let i=-w;i<w*2;i+=w*.08){
    ctx.beginPath();ctx.moveTo(i,floorY);ctx.lineTo(w*.5+(i-w*.5)*1.8,h);ctx.stroke();
  }
  for(let i=0;i<33;i++){
    const x=((i*117.13+t*(i%3+1)*8)%w+w)%w;
    const y=((i*48.17-t*(i%4+1)*11)%h+h)%h;
    const a=.12+.35*Math.abs(Math.sin(t*1.3+i));
    ctx.fillStyle=i%3?'#e6c6ff':'#ffe9ad';ctx.globalAlpha=a;ctx.fillRect(x,y,2,2);
  }
  ctx.globalAlpha=1;
  return floorY;
}

function drawDuelCanvas(target,t,title=false){
  const s=prepareSceneCanvas(target);if(!s)return;
  const {ctx,w,h}=s;
  const floor=paintPixelBackdrop(ctx,w,h,t,'#c78fff');
  const size=Math.min(h*.84,w*.37);
  const leftId=title?1:showcaseChar;
  const rightId=title?0:(showcaseChar+1)%roster.length;
  const offset=Math.min(w*.009,8)*Math.sin(t*.85);
  const leftX=title?w*.67:w*.69;
  const rightX=title?w*.86:w*.87;
  // Showcase = character introduction, not an automatic fight. Repeating
  // attack/ultimate poses here looked like glitched combat behind the menu.
  paintPixelFighter(ctx,leftId,leftX+offset,floor,size,t,{flip:false,state:'idle',effects:false});
  paintPixelFighter(ctx,rightId,rightX-offset,floor,size,t+1.9,{flip:true,state:'combat_idle',effects:false});
}

function drawPortraitCanvas(target,id,t,win=false,state='idle'){
  const s=prepareSceneCanvas(target);if(!s)return;
  const {ctx,w,h}=s,r=roster[id]||roster[1];
  const floor=paintPixelBackdrop(ctx,w,h,t,r.col);
  const size=Math.min(h*.82,w*1.30);
  paintPixelFighter(ctx,id,w*.5,floor,size,t,{flip:target.endsWith('P2'),state:win?'combat_idle':state});
  // Distinctive fighter registration number, a visual anchor when art is small.
  ctx.font=`900 ${Math.max(12,w*.07)}px monospace`;
  ctx.textAlign='right';ctx.fillStyle=r.col;ctx.globalAlpha=.75;
  ctx.fillText(String(id+1).padStart(2,'0'),w-10,Math.max(18,h*.10));ctx.globalAlpha=1;
}

let lastV25PreviewTime=0;
let lastV25TileFrame=-1;
function drawV25RosterTiles(t) {
  const step=Math.floor(t*12);
  if(lastV25TileFrame===step)return;
  lastV25TileFrame=step;
  for(const cvp of document.querySelectorAll('#rosterTiles canvas.tileSpriteCv')){
    const id=Number(cvp.dataset.fighter),r=roster[id];
    const seq=frames[id]?.idle;
    if(!seq)continue;
    const fr=seq[Math.floor(t*5+id*.4)%seq.length];
    if(!fr?.[0]?.complete||!fr[0].naturalWidth)continue;
    const cx=cvp.getContext('2d'),w=cvp.width,h=cvp.height;
    cx.clearRect(0,0,w,h);
    cx.imageSmoothingEnabled=false;
    cx.fillStyle=r.col+'25';
    cx.beginPath();cx.arc(w/2,h/2,39,0,Math.PI*2);cx.fill();
    const dw=fr[2]*.68,dh=fr[3]*.68;
    blitFrame(cx,fr,(w-dw)/2,h-dh-1,dw,dh);
  }
}
function drawV25MenuScenes(t,now){
  // Desktop menus receive smoothly interpolated 60 FPS motion; battery/low
  // quality settings use 30 FPS on phones. Actual sprite keys remain pixel-sharp.
  const previewInterval=(cfg.fpsCap===30||cfg.quality==='low'||
    window.matchMedia('(pointer:coarse)').matches)?32:16;
  if(now-lastV25PreviewTime<previewInterval)return;
  lastV25PreviewTime=now;
  if(curScreen==='title')drawDuelCanvas('titleSceneCv',t,true);
  else if(curScreen==='main')drawDuelCanvas('mainDuelCv',t,false);
  else if(curScreen==='char'){
    // Show living characters, never random attacks behind the interface.
    const activePreview=previewAnimTouchedAt&&now-previewAnimTouchedAt<5000;
    const liveIdle=Math.floor(t/3.5)%3===1?'walk':'combat_idle';
    drawPortraitCanvas('charPoseP1',choice,t,false,
      editingSlot===0&&activePreview?previewAnim:liveIdle);
    drawPortraitCanvas('charPoseP2',rivalChoice,t+1.3,false,
      editingSlot===1&&activePreview?previewAnim:liveIdle);
    drawV25RosterTiles(t);
  } else if(curScreen==='vs'){
    drawPortraitCanvas('vsPoseP1',choice,t,false,'combat_idle');
    drawPortraitCanvas('vsPoseP2',rivalChoice,t+1.1,false,'combat_idle');
  }
}

function menuFxLoop(now) {
  if (!menuFxRunning) return;
  const t = now / 1000;
  const w = menuFxCv.width, h = menuFxCv.height;
  mfCtx.clearRect(0, 0, w, h);

  // Subtle diagonal dimensional energy bands
  mfCtx.save();
  mfCtx.strokeStyle = 'rgba(135,85,232,0.16)';
  mfCtx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const off = ((t * 28 + i * 190) % (w + h)) - h;
    mfCtx.beginPath(); mfCtx.moveTo(off, h); mfCtx.lineTo(off + h * 0.72, 0); mfCtx.stroke();
  }
  mfCtx.restore();

  if (cfg.particles) {
    const isRemTheme = document.body.classList.contains('theme-rem');
    const isWagTheme = document.body.classList.contains('theme-waguri');
    for (const m of menuMotes) {
      m.x = (m.x + m.vx * 0.016 + 1) % 1;
      m.y = (m.y + m.vy * 0.016 + 1) % 1;
      const px = m.x * w, py = m.y * h;
      const alpha = 0.22 + 0.35 * Math.abs(Math.sin(t * 2 + m.ph));
      mfCtx.save();
      mfCtx.translate(px, py);
      mfCtx.globalAlpha = alpha;
      if (isRemTheme) {
        // Ice diamond crystals
        mfCtx.rotate(t * 0.8 + m.ph);
        mfCtx.fillStyle = '#83CAFF';
        mfCtx.beginPath();
        mfCtx.moveTo(0, -m.sz * 1.4); mfCtx.lineTo(m.sz * 0.8, 0);
        mfCtx.lineTo(0, m.sz * 1.4); mfCtx.lineTo(-m.sz * 0.8, 0);
        mfCtx.closePath(); mfCtx.fill();
      } else if (isWagTheme) {
        // Pink energy stars
        mfCtx.rotate(t * 1.4 + m.ph);
        mfCtx.fillStyle = m.ph > 3.1 ? '#F4A4C6' : '#FFE28A';
        mfCtx.fillRect(-m.sz * 0.5, -m.sz * 0.5, m.sz, m.sz);
        mfCtx.rotate(Math.PI / 4);
        mfCtx.fillRect(-m.sz * 0.5, -m.sz * 0.5, m.sz, m.sz);
      } else {
        mfCtx.fillStyle = m.ph > 3.1 ? '#8755E8' : '#83CAFF';
        mfCtx.fillRect(-m.sz * 0.4, -m.sz * 0.4, m.sz * 0.8, m.sz * 0.8);
      }
      mfCtx.restore();
    }
  }

  // Live pixel-art sprite preview when on Character Select screen
  if (curScreen === 'char') {
    drawCharSpritePreview(t);
  }
  // Gentle parallax pan on Stage Select preview
  if (curScreen === 'stage') {
    renderStageSnapshot($('stagePreviewCv'), stage, Math.sin(t * 0.7));
  }

  drawV25MenuScenes(t,now);

  menuFxRaf = requestAnimationFrame(menuFxLoop);
}
function startMenuFx() {
  if (menuFxRunning) return;
  menuFxRunning = true;
  menuFxCv.style.display = 'block';
  menuFxRaf = requestAnimationFrame(menuFxLoop);
}
function stopMenuFx() {
  menuFxRunning = false;
  cancelAnimationFrame(menuFxRaf);
  menuFxCv.style.display = 'none';
}

// ============================================================
// 6. SCREEN ROUTER WITH DIAGONAL RIFT SLASH TRANSITION
// ============================================================
const curtain = $('riftCurtain');
function goScreen(target, opts = {}) {
  const prev = curScreen;
  if (prev === target && !opts.force) return;
  if (!opts.silent) playSfx(opts.back ? 'uiBack' : 'uiSlash');

  if (!cfg.reduceFlash && !opts.instant) {
    curtain.classList.remove('active');
    void curtain.offsetWidth;
    curtain.classList.add('active');
  }

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'entering'));
  curScreen = target;
  const el = $('screen-' + target);
  if (el) {
    el.classList.add('entering');
    requestAnimationFrame(() => {
      el.classList.remove('entering');
      el.classList.add('active');
    });
  }

  if (target === 'main') {
    setThemeByChar(showcaseChar);
    refreshMainShowcase();
    refreshProfileHeader();
    setBgm('menu');
  } else if (target === 'char') {
    previewAnim = 'idle';
    previewAnimTouchedAt=0;
    rosterPage = 0;
    $('animPills').querySelectorAll('.animPill').forEach(b =>
      b.classList.toggle('sel',b.dataset.anim==='idle'));
    setThemeByChar(editingSlot === 0 ? choice : rivalChoice);
    renderCharScreen();
  } else if (target === 'stage') {
    setThemeByChar(choice);
    renderStageScreen();
  } else if (target === 'config') {
    renderConfigTab();
  } else if (target === 'profile') {
    renderProfileScreen();
  } else if (target === 'collection') {
    renderCollectionTab();
  }
  startMenuFx();
}

// ============================================================
// 7. TITLE, MAIN MENU & MODE SELECT CONTROLLERS
// ============================================================
$('titleArtRem').src = ANIME_FULL_SRC[1];
$('titleArtWag').src = ANIME_FULL_SRC[0];

function enterFromTitle() {
  if (curScreen !== 'title') return;
  ensureAudio();
  playSfx('uiOk');
  goScreen('main');
}
$('titleTapZone').onclick = enterFromTitle;

function refreshProfileHeader() {
  const lv = getLevelInfo();
  $('mainProfImg').src = getPortraitUrl(prof.equippedPortrait);
  $('mainProfName').textContent = prof.name;
  $('mainProfLvl').textContent = `NV. ${lv.lvl} · ${getTitleName(prof.equippedTitle).toUpperCase()}`;
}

function refreshMainShowcase() {
  const r = roster[showcaseChar];
  $('mainWatermark').textContent = r.name.toUpperCase();
  $('showcasePairLabel').innerHTML=`${r.name.toUpperCase()} <em>×</em> ${roster[(showcaseChar+1)%roster.length].name.toUpperCase()}`;
  const img = $('mainHeroArt');
  img.style.opacity = '0';
  setTimeout(() => {
    img.src = ANIME_FULL_SRC[showcaseChar];
    img.style.opacity = '1';
    img.classList.toggle('pixelHero',showcaseChar>1);
    const other = $('mainRivalArt');
    other.src = ANIME_FULL_SRC[(showcaseChar + 1) % roster.length];
    other.classList.toggle('pixelHero',((showcaseChar+1)%roster.length)>1);
  }, 90);
  $('mainHeroQuote').textContent = r.quote;
  setThemeByChar(showcaseChar);
}

$('swapShowcaseBtn').onclick = () => {
  showcaseChar = (showcaseChar + 1) % roster.length;
  playSfx('uiMove');
  refreshMainShowcase();
};
$('mainProfChip').onclick = () => goScreen('profile');

let mainFocusIdx = 0;
const cmdButtons = [...$('mainCmdRail').querySelectorAll('.cmdItem')];
function focusMainCmd(idx) {
  mainFocusIdx = (idx + cmdButtons.length) % cmdButtons.length;
  cmdButtons.forEach((b, i) => b.classList.toggle('focus', i === mainFocusIdx));
  const ticker=$('mainTickerDesc'); if(ticker) ticker.textContent = cmdButtons[mainFocusIdx].dataset.desc || '';
}
cmdButtons.forEach((btn, idx) => {
  btn.onpointerenter = () => { if (mainFocusIdx !== idx) { focusMainCmd(idx); playSfx('uiMove'); } };
  btn.onclick = () => {
    focusMainCmd(idx);
    const nav = btn.dataset.nav;
    if (nav === 'training') {
      gameMode = 'training';
      editingSlot = 0;
      $('charModeLabel').textContent = 'MODO ENTRENAMIENTO';
      goScreen('char');
    } else if (nav === 'char') {
      gameMode = 'cpu';
      editingSlot = 0;
      $('charModeLabel').textContent = 'COMBATE VS CPU';
      goScreen('char');
    } else if (nav === 'config') {
      configReturnTo = 'main';
      goScreen('config');
    } else {
      goScreen(nav);
    }
  };
});

document.querySelectorAll('[data-back]').forEach(b => {
  b.onclick = () => goScreen(b.dataset.back, { back: true });
});

// Mode Select difficulty & buttons
document.querySelectorAll('#modeCpuCard [data-diff]').forEach(b => {
  b.onclick = ev => {
    ev.stopPropagation();
    difficulty = Number(b.dataset.diff);
    document.querySelectorAll('#modeCpuCard [data-diff]').forEach(x => x.classList.toggle('sel', Number(x.dataset.diff) === difficulty));
    playSfx('uiMove');
  };
});
$('goCpuBtn').onclick = () => {
  gameMode = 'cpu';
  editingSlot = 0;
  $('charModeLabel').textContent = 'COMBATE VS CPU · ' + ['FÁCIL', 'NORMAL', 'DIFÍCIL'][difficulty];
  goScreen('char');
};
$('goTrainBtn').onclick = () => {
  gameMode = 'training';
  editingSlot = 0;
  $('charModeLabel').textContent = 'MODO ENTRENAMIENTO';
  goScreen('char');
};

// ============================================================
// 8. CHARACTER SELECT (ANIME ART + LIVE PIXEL SPRITE + STATS + RIVAL)
// ============================================================
$('charBackBtn').onclick = () => goScreen(gameMode === 'training' ? 'main' : 'mode', { back: true });
$('slotP1Btn').onclick = () => { editingSlot = 0; playSfx('uiMove'); renderCharScreen(); };
$('slotP2Btn').onclick = () => { editingSlot = 1; playSfx('uiMove'); renderCharScreen(); };
$('rosterPagePrev').onclick=()=>{if(rosterPage>0){rosterPage--;playSfx('uiMove');renderCharScreen();}};
$('rosterPageNext').onclick=()=>{const count=Math.ceil(roster.length/ROSTER_PAGE_SIZE);if(rosterPage<count-1){rosterPage++;playSfx('uiMove');renderCharScreen();}};
$('charRandomBtn').onclick=()=>{
  const idx=Math.floor(Math.random()*roster.length);
  if(editingSlot===0)choice=idx;else rivalChoice=idx;
  rosterPage=Math.floor(idx/ROSTER_PAGE_SIZE);
  previewAnim='combat_idle';previewAnimTouchedAt=performance.now();
  showcaseChar=choice;playSfx('uiOk');renderCharScreen();
};

$('animPills').querySelectorAll('.animPill').forEach(b => {
  b.onclick = () => {
    previewAnim = b.dataset.anim;
    previewAnimTouchedAt=performance.now();
    $('animPills').querySelectorAll('.animPill').forEach(x => x.classList.toggle('sel', x === b));
    playSfx('uiMove');
  };
});

function renderCharScreen() {
  const focusId = editingSlot === 0 ? choice : rivalChoice;
  const p1r = roster[choice], p2r = roster[rivalChoice], fr = roster[focusId];
  const mastery=getMasteryInfo(focusId);
  $('rosterCount').textContent=roster.length+' DISPONIBLES · RANGO ≠ VICTORIA';
  const pageCount=Math.ceil(roster.length/ROSTER_PAGE_SIZE);
  rosterPage=Math.max(0,Math.min(pageCount-1,rosterPage));
  $('rosterPageLabel').textContent=`PÁGINA ${rosterPage+1} / ${pageCount}`;
  $('rosterPagePrev').disabled=rosterPage===0;
  $('rosterPageNext').disabled=rosterPage===pageCount-1;
  setThemeByChar(focusId);

  $('slotP1Btn').classList.toggle('sel', editingSlot === 0);
  $('slotP2Btn').classList.toggle('sel', editingSlot === 1);

  $('charArtP1').src = ANIME_FULL_SRC[choice];
  $('charArtP1').classList.toggle('pixelHero',choice>1);
  $('charNameP1').textContent = p1r.name.toUpperCase();
  $('charStyleP1').textContent = p1r.style;
  $('charRareP1').textContent = 'RAREZA: ' + p1r.rarityLabel;
  $('charDiffP1').textContent = 'DIFICULTAD: ' + p1r.difficulty;
  $('charPlateP1').style.borderLeftColor = p1r.col;
  $('charSideP1').style.borderBottomColor = p1r.col;

  $('charArtP2').src = ANIME_FULL_SRC[rivalChoice];
  $('charArtP2').classList.toggle('pixelHero',rivalChoice>1);
  $('charNameP2').textContent = p2r.name.toUpperCase();
  $('charStyleP2').textContent = p2r.style;
  $('charRareP2').textContent = 'RAREZA: ' + p2r.rarityLabel;
  $('charDiffP2').textContent = 'DIFICULTAD: ' + p2r.difficulty;
  $('charPlateP2').style.borderLeftColor = p2r.col;
  $('charSideP2').style.borderBottomColor = p2r.col;

  $('charMasteryLevel').textContent=`NV. ${mastery.level}`;
  $('charMasteryFill').style.width=`${mastery.percent.toFixed(1)}%`;
  $('charMasteryXp').textContent=`${Math.floor(mastery.cur)} / ${mastery.next} XP · ${mastery.matches} DUELOS`;
  $('charMasteryTitle').textContent=mastery.title;
  $('charMasteryCard').style.borderColor=fr.col+'99';

  // Full 25-character roster; all characters are selectable on desktop and mobile.
  const tiles = $('rosterTiles');
  tiles.innerHTML = '';
  roster.slice(rosterPage*ROSTER_PAGE_SIZE,(rosterPage+1)*ROSTER_PAGE_SIZE).forEach((r, slotIdx) => {
    const idx=rosterPage*ROSTER_PAGE_SIZE+slotIdx;
    const b = document.createElement('button');
    b.className = 'rosterTile' + (idx === choice ? ' p1Sel' : '') + (idx === rivalChoice ? ' cpuSel' : '');
    b.style.setProperty('--tile-order',slotIdx);
    b.title = `${r.name} · RANGO ${r.rank}`;
    const tileMastery=getMasteryInfo(idx);
    b.innerHTML = `
      <canvas class="tileSpriteCv" width="96" height="96" data-fighter="${idx}" aria-label="Sprite de ${r.name}"></canvas>
      <div><b>${r.name}</b><small>${r.rarityLabel}</small><em class="tileMastery">✦ M${tileMastery.level}</em></div>
      ${idx === choice ? '<span class="tileMark">P1</span>' : ''}
      ${idx === rivalChoice ? '<span class="tileMark cpu">CPU</span>' : ''}`;
    b.onclick = () => {
      if (editingSlot === 0) choice = idx;
      else rivalChoice = idx;
      showcaseChar = choice;
      previewAnim='combat_idle';previewAnimTouchedAt=performance.now();
      playSfx('uiOk');
      renderCharScreen();
    };
    tiles.append(b);
  });

  // Animated stats bars for focused fighter
  $('charStats').innerHTML = fr.stats.map(([lbl, val]) => `
    <div class="statRow">
      <div class="statHead"><span>${lbl}</span><span style="color:${fr.col}">${val}</span></div>
      <div class="statBarBg"><div class="statBarVal" style="width:${val}%;background:linear-gradient(90deg,#8755E8,${fr.col})"></div></div>
    </div>`).join('');

  // Skills list
  $('charMoves').innerHTML = fr.moveDescs.map(([title, desc]) => `
    <div class="moveItem" style="border-left-color:${fr.col}">
      <b>${title}</b><span>${desc}</span>
    </div>`).join('');
}

function drawCharSpritePreview(t) {
  const cvp = $('charSpriteCv'), ctx = cvp.getContext('2d');
  const w = cvp.width, h = cvp.height;
  ctx.clearRect(0, 0, w, h);
  const fid = editingSlot === 0 ? choice : rivalChoice;
  const set = frames[fid];
  const seq = set[previewAnim] || set.idle;
  const speed = previewAnim === 'idle' ? 0.9 : (previewAnim === 'combat_idle' ? 1.5 : 1.7);
  const idx = Math.floor(((t * speed) % 1) * seq.length);
  const fr = seq[Math.min(seq.length - 1, idx)];
  const im = fr && fr[0];
  // Ground line + glow
  ctx.fillStyle = roster[fid].col + '33';
  ctx.beginPath(); ctx.ellipse(w * 0.5, h - 14, 42, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (im && im.complete && im.naturalWidth) {
    ctx.imageSmoothingEnabled = false;
    const sc = Math.min(0.76, (h - 22) / fr[3]);
    const dw = fr[2] * sc, dh = fr[3] * sc;
    blitFrame(ctx,fr,w * 0.5 - dw * fr[1],h - 14 - dh,dw,dh);
  }
}

$('confirmCharBtn').onclick = () => {
  playSfx('uiOk');
  goScreen('stage');
};

// ============================================================
// 9. STAGE SELECT (PANORAMIC THUMBNAILS + PLATFORM DIAGRAM)
// ============================================================
function buildStageThumbs() {
  const wrap = $('stageThumbs');
  wrap.innerHTML = '';
  stages.forEach((st, idx) => {
    const b = document.createElement('button');
    b.className = 'stageThumb' + (idx === stage ? ' sel' : '');
    const tc = document.createElement('canvas');
    tc.width = 320; tc.height = 180;
    renderStageSnapshot(tc, idx, 0);
    const sp = document.createElement('span');
    sp.textContent = st.name;
    b.append(tc, sp);
    b.onclick = () => {
      stage = idx;
      playSfx('uiMove');
      renderStageScreen();
    };
    wrap.append(b);
  });
}

function renderStageScreen() {
  if (!$('stageThumbs').children.length) buildStageThumbs();
  [...$('stageThumbs').children].forEach((b, i) => b.classList.toggle('sel', i === stage));
  const st = stages[stage];
  $('stageInfoName').textContent = st.name.toUpperCase();
  $('stageInfoDesc').textContent = st.desc;
  $('stageInfoTags').innerHTML = st.tags.map(t => `<span class="stageTag">${t}</span>`).join('');
  $('stageInfoPanel').style.borderLeftColor = st.trim;
  renderStageSnapshot($('stagePreviewCv'), stage, 0);

  // Visual platform layout diagram
  const diag = $('platDiagram');
  diag.innerHTML = st.plats.map(([px, py, pw], i) => {
    const l = (px / 1280 * 100).toFixed(1), wd = (pw / 1280 * 100).toFixed(1), tp = ((py - 180) / 480 * 100).toFixed(1);
    return `<div style="position:absolute;left:${l}%;width:${wd}%;top:${tp}%;height:${i === 0 ? 7 : 5}px;background:${i === 0 ? st.trim : '#8755E8'};border-radius:1px"></div>`;
  }).join('');
}

$('confirmStageBtn').onclick = () => {
  playSfx('uiOk');
  launchVsThenCombat();
};

// ============================================================
// 10. VS SCREEN (CINEMATIC ~2.2s, REAL DECODE BAR, SKIPPABLE)
// ============================================================
let vsTimer = 0, vsSkipped = false;
async function launchVsThenCombat() {
  if (cfg.skipIntro) {
    startCombat();
    return;
  }
  vsSkipped = false;
  const p1r = roster[choice], p2r = roster[rivalChoice];
  $('vsHalfL').style.background = p1r.bgGrad;
  $('vsHalfR').style.background = p2r.bgGrad;
  $('vsArtP1').src = ANIME_FULL_SRC[choice];
  $('vsArtP2').src = ANIME_FULL_SRC[rivalChoice];
  $('vsArtP1').classList.toggle('pixelHero',choice>1);
  $('vsArtP2').classList.toggle('pixelHero',rivalChoice>1);
  $('vsNameP1').textContent = p1r.name.toUpperCase();
  $('vsNameP2').textContent = p2r.name.toUpperCase();
  $('vsBannerL').style.borderBottomColor = p1r.col;
  $('vsBannerR').style.borderBottomColor = p2r.col;
  $('vsTagP2').textContent = gameMode === 'training' ? 'DOJO · RIVAL' : ('CPU · ' + ['FÁCIL', 'NORMAL', 'DIFÍCIL'][difficulty]);
  $('vsStageName').textContent = 'ARENA: ' + stages[stage].name.toUpperCase();
  $('vsLoadFill').style.width = '8%';

  goScreen('vs', { silent: true });
  playSfx('vs');

  // Real sprite decode progress
  let loaded = 0;
  const total = imgPool.length + bustImgs.length;
  const tickLoad = () => {
    loaded++;
    $('vsLoadFill').style.width = Math.min(100, Math.round((loaded / total) * 100)) + '%';
  };
  await Promise.all([...imgPool, ...bustImgs].map(im =>
    (im.decode ? im.decode().catch(() => {}) : Promise.resolve()).then(tickLoad)
  ));
  $('vsLoadFill').style.width = '100%';

  if (vsSkipped || curScreen !== 'vs') return;
  clearTimeout(vsTimer);
  vsTimer = setTimeout(() => {
    if (curScreen === 'vs' && !vsSkipped) startCombat();
  }, 1900);
}
function skipVs() {
  if (curScreen !== 'vs') return;
  vsSkipped = true;
  clearTimeout(vsTimer);
  startCombat();
}
$('vsSkipBtn').onclick = $('vsSkipZone').onclick = ev => { ev.stopPropagation(); skipVs(); };

// ============================================================
// 11. CONFIGURATION SCREEN (4 TABS, localStorage)
// ============================================================
let curCfgTab = 'graphics', listeningBind = null;
$('cfgBackBtn').onclick = () => {
  listeningBind = null;
  if (configReturnTo === 'pause') {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    curScreen = 'game';
    stopMenuFx();
    $('game').style.display = 'flex';
    $('pauseModal').style.display = 'flex';
  } else {
    goScreen('main', { back: true });
  }
};
$('cfgTabs').querySelectorAll('.tabBtn').forEach(b => {
  b.onclick = () => {
    curCfgTab = b.dataset.ctab;
    listeningBind = null;
    $('cfgTabs').querySelectorAll('.tabBtn').forEach(x => x.classList.toggle('sel', x === b));
    playSfx('uiMove');
    renderConfigTab();
  };
});

function segHtml(key, options, current) {
  return `<div class="segGroup">${options.map(([val, lbl]) =>
    `<button class="segBtn${String(current) === String(val) ? ' sel' : ''}" data-ck="${key}" data-cv="${val}">${lbl}</button>`
  ).join('')}</div>`;
}
function boolSeg(key, current) {
  return segHtml(key, [['true', 'ON'], ['false', 'OFF']], String(current));
}

function renderConfigTab() {
  const body = $('cfgBody');
  if (curCfgTab === 'graphics') {
    body.innerHTML = `<div class="cfgGrid">
      <div class="cfgRow"><div><label>Perfil gráfico</label><small>Rendimiento: menos efectos; Calidad: iluminación y ambiente ampliados</small></div>${segHtml('quality', [['low','🚀 RENDIMIENTO'],['high','💎 CALIDAD'],['auto','⚡ AUTOMÁTICO']], cfg.quality)}</div>
      <div class="cfgRow"><div><label>Límite de FPS</label><small>60 FPS recomendado · 30 ahorro batería</small></div>${segHtml('fpsCap', [[30,'30 FPS'],[60,'60 FPS']], cfg.fpsCap)}</div>
      <div class="cfgRow"><div><label>Partículas</label><small>Chispas, estrellas, escarcha y pétalos</small></div>${boolSeg('particles', cfg.particles)}</div>
      <div class="cfgRow"><div><label>Sombras de contacto</label><small>Sombra dinámica bajo luchadoras</small></div>${boolSeg('shadows', cfg.shadows)}</div>
      <div class="cfgRow"><div><label>Vibración de cámara</label><small>Impacto visual en golpes fuertes y Rift Break</small></div>${boolSeg('shake', cfg.shake)}</div>
      <div class="cfgRow"><div><label>Mostrar FPS</label><small>Contador de rendimiento en vivo</small></div>${boolSeg('showFps', cfg.showFps)}</div>
      <div class="cfgRow"><div><label>Temporizador de combate</label><small>Reloj de 99 s en el HUD</small></div>${boolSeg('timerOn', cfg.timerOn)}</div>
    </div>`;
  } else if (curCfgTab === 'audio') {
    body.innerHTML = `<div class="cfgGrid">
      <div class="cfgRow"><div><label>Volumen general</label><small id="lblMaster">${Math.round(cfg.masterVol*100)}%</small></div><input class="cfgSlider" type="range" min="0" max="1" step="0.05" data-sk="masterVol" value="${cfg.masterVol}"></div>
      <div class="cfgRow"><div><label>Música (BGM)</label><small id="lblMusic">${Math.round(cfg.musicVol*100)}%</small></div><input class="cfgSlider" type="range" min="0" max="1" step="0.05" data-sk="musicVol" value="${cfg.musicVol}"></div>
      <div class="cfgRow"><div><label>Efectos (SFX)</label><small id="lblSfx">${Math.round(cfg.sfxVol*100)}%</small></div><input class="cfgSlider" type="range" min="0" max="1" step="0.05" data-sk="sfxVol" value="${cfg.sfxVol}"></div>
      <div class="cfgRow"><div><label>Probar audio</label><small>Verifica efectos de combate offline</small></div><button class="fgBtn small" id="testSfxBtn">▶ PROBAR SFX</button></div>
    </div>`;
  } else if (curCfgTab === 'controls') {
    const bindLabels = [
      ['left','Mover Izquierda'], ['right','Mover Derecha'], ['jump','Salto / Doble Salto'],
      ['crouch','Agachar / Bajar'], ['attack','Ataque Básico'], ['one','Poder 1'],
      ['two','Poder 2'], ['ult','Definitiva'], ['block','Bloqueo / Parry'], ['dash','Dash Direccional']
    ];
    body.innerHTML = `
      <div style="font-size:11px;font-weight:900;letter-spacing:.14em;color:var(--gold);margin-bottom:8px">CONTROLES TÁCTILES (MÓVIL HORIZONTAL · JOYSTICK ARRIBA = SALTO)</div>
      <div class="cfgGrid" style="margin-bottom:14px">
        <div class="cfgRow"><div><label>Visibilidad táctil</label><small>Auto en celular o forzar vista</small></div>${segHtml('touchMode', [['auto','Auto'],['on','Mostrar'],['off','Ocultar']], cfg.touchMode)}</div>
        <div class="cfgRow"><div><label>Tamaño botones</label><small>${Math.round(cfg.touchScale*100)}%</small></div><input class="cfgSlider" type="range" min="0.75" max="1.30" step="0.05" data-sk="touchScale" value="${cfg.touchScale}"></div>
        <div class="cfgRow"><div><label>Transparencia</label><small>${Math.round(cfg.touchAlpha*100)}%</small></div><input class="cfgSlider" type="range" min="0.35" max="1.0" step="0.05" data-sk="touchAlpha" value="${cfg.touchAlpha}"></div>
        <div class="cfgRow"><div><label>Posición horizontal</label><small>${cfg.touchPadX}px</small></div><input class="cfgSlider" type="range" min="-12" max="42" step="2" data-sk="touchPadX" value="${cfg.touchPadX}"></div>
        <div class="cfgRow"><div><label>Posición vertical</label><small>${cfg.touchPadY}px</small></div><input class="cfgSlider" type="range" min="-10" max="44" step="2" data-sk="touchPadY" value="${cfg.touchPadY}"></div>
        <div class="cfgRow"><div><label>Sensibilidad joystick</label><small>${cfg.stickSens.toFixed(2)}x</small></div><input class="cfgSlider" type="range" min="0.7" max="1.5" step="0.05" data-sk="stickSens" value="${cfg.stickSens}"></div>
        <div class="cfgRow"><div><label>Zona muerta joystick</label><small>${Math.round(cfg.stickDeadzone*100)}%</small></div><input class="cfgSlider" type="range" min="0.06" max="0.32" step="0.02" data-sk="stickDeadzone" value="${cfg.stickDeadzone}"></div>
        <div class="cfgRow"><div><label>Vibración háptica</label><small>Respuesta táctil en impactos</small></div>${boolSeg('vibrate', cfg.vibrate)}</div>
      </div>
      <div style="font-size:11px;font-weight:900;letter-spacing:.14em;color:var(--gold);margin-bottom:8px">CONFIGURACIÓN DE TECLADO (PC · CLIC EN UNA TECLA PARA REASIGNAR)</div>
      <div class="cfgGrid">
        ${bindLabels.map(([act, lbl]) => `
          <div class="cfgRow"><label>${lbl}</label>
            <button class="keyBindBtn${listeningBind === act ? ' listening' : ''}" data-bind="${act}">${listeningBind === act ? 'PULSA TECLA...' : cfg.binds[act].toUpperCase()}</button>
          </div>`).join('')}
      </div>`;
  } else {
    body.innerHTML = `<div class="cfgGrid">
      <div class="cfgRow"><div><label>Idioma / Language</label><small>Textos de menús e interfaz</small></div>${segHtml('lang', [['es','Español'],['en','English']], cfg.lang)}</div>
      <div class="cfgRow"><div><label>Reducir destellos</label><small>Suaviza flashes de Ulti y transiciones</small></div>${boolSeg('reduceFlash', cfg.reduceFlash)}</div>
      <div class="cfgRow"><div><label>Omitir cinemáticas</label><small>Salta la pantalla VS automáticamente</small></div>${boolSeg('skipIntro', cfg.skipIntro)}</div>
      <div class="cfgRow"><div><label>Nombre del jugador</label><small>Visible en tu perfil y HUD</small></div><input id="profNameInput" value="${prof.name}" maxlength="14" style="background:#0D1020;border:1px solid var(--primary);padding:5px 8px;width:130px;font-weight:800"></div>
      <div class="cfgRow"><div><label>Restaurar configuración</label><small>Vuelve a los valores recomendados</small></div><button class="fgBtn small" id="resetCfgBtn">RESTAURAR</button></div>
    </div>`;
  }

  // Bind segmented buttons
  body.querySelectorAll('[data-ck]').forEach(b => {
    b.onclick = () => {
      const k = b.dataset.ck;
      let v = b.dataset.cv;
      if (v === 'true') v = true;
      else if (v === 'false') v = false;
      else if (k === 'fpsCap') v = Number(v);
      cfg[k] = v;
      saveCfg();
      playSfx('uiMove');
      renderConfigTab();
    };
  });
  // Bind sliders
  body.querySelectorAll('[data-sk]').forEach(sl => {
    sl.oninput = () => {
      cfg[sl.dataset.sk] = Number(sl.value);
      saveCfg();
      const sm = sl.parentElement.querySelector('small');
      if (sm) {
        if (sl.dataset.sk === 'stickSens') sm.textContent = cfg.stickSens.toFixed(2) + 'x';
        else if (sl.dataset.sk.startsWith('touchPad')) sm.textContent = cfg[sl.dataset.sk] + 'px';
        else sm.textContent = Math.round(cfg[sl.dataset.sk] * 100) + '%';
      }
    };
  });
  // Key remapping
  body.querySelectorAll('[data-bind]').forEach(b => {
    b.onclick = () => {
      listeningBind = b.dataset.bind;
      playSfx('uiMove');
      renderConfigTab();
    };
  });
  if ($('testSfxBtn')) $('testSfxBtn').onclick = () => playSfx('parry');
  if ($('resetCfgBtn')) $('resetCfgBtn').onclick = () => {
    cfg = JSON.parse(JSON.stringify(DEFAULT_CFG));
    saveCfg();
    playSfx('uiOk');
    renderConfigTab();
  };
  if ($('profNameInput')) $('profNameInput').onchange = ev => {
    const val = ev.target.value.trim().toUpperCase() || 'LUCHADOR';
    prof.name = val;
    saveProf();
  };
}

function applyCfgLive() {
  document.body.classList.remove('touch-auto', 'touch-on', 'touch-off');
  document.body.classList.add('touch-' + cfg.touchMode);
  const root = document.documentElement.style;
  root.setProperty('--t-scale', String(cfg.touchScale));
  root.setProperty('--t-alpha', String(cfg.touchAlpha));
  root.setProperty('--t-pad-x', cfg.touchPadX + 'px');
  root.setProperty('--t-pad-y', cfg.touchPadY + 'px');
  $('muteBtn').textContent = cfg.masterVol > 0.01 ? '🔊' : '🔇';
  document.body.dataset.graphics=cfg.quality;
  rebuildKeyMap();
  applyLang();
}

// ============================================================
// 12. PROFILE & COLLECTION SCREENS (localStorage, ZERO MONETIZATION)
// ============================================================
function renderProfileScreen() {
  const lv = getLevelInfo();
  const favIdx = roster.reduce((best,r,i)=>((prof.picks[i]||0)>(prof.picks[best]||0)?i:best),0);
  const favName = prof.picks.every(n=>!n) ? 'Sin definir' : roster[favIdx].name;
  const wr = prof.matches > 0 ? Math.round((prof.wins / prof.matches) * 100) : 0;
  const unlockedAch = TITLES_CATALOG.filter(t => t.check()).length;
  const masteryLeaders=roster.map(r=>({r,info:getMasteryInfo(r.id)}))
    .filter(x=>x.info.xp>0).sort((a,b)=>b.info.xp-a.info.xp).slice(0,6);

  $('profBody').innerHTML = `
    <div class="profBanner">
      <img src="${getPortraitUrl(prof.equippedPortrait)}" alt="Avatar">
      <div>
        <div style="font-size:11px;font-weight:900;letter-spacing:.16em;color:var(--gold)">${getTitleName(prof.equippedTitle).toUpperCase()}</div>
        <div style="font-size:26px;font-weight:900;font-style:italic;letter-spacing:.08em">${prof.name} · NV. ${lv.lvl}</div>
        <div class="xpTrack"><div class="xpFill" style="width:${(lv.cur/lv.next*100).toFixed(1)}%"></div></div>
        <small style="color:var(--muted)">XP: ${lv.cur} / ${lv.next} (Total: ${prof.xp} XP)</small>
      </div>
    </div>
    <div class="careerGrid">
      <div class="careerBox"><small>PARTIDAS JUGADAS</small><b>${prof.matches}</b></div>
      <div class="careerBox"><small>VICTORIAS / DERROTAS</small><b>${prof.wins} / ${prof.losses}</b></div>
      <div class="careerBox"><small>PORCENTAJE VICTORIA</small><b>${wr}%</b></div>
      <div class="careerBox"><small>PERSONAJE FAVORITO</small><b>${favName.toUpperCase()}</b></div>
      <div class="careerBox"><small>COMBO MÁXIMO</small><b>${prof.bestCombo} HIT</b></div>
      <div class="careerBox"><small>BLOQUEOS PERFECTOS</small><b>${prof.totalParries}</b></div>
      <div class="careerBox"><small>RIFT BREAKS</small><b>${prof.totalRifts}</b></div>
      <div class="careerBox"><small>LOGROS</small><b>${unlockedAch} / ${TITLES_CATALOG.length}</b></div>
    </div>
    <section class="profileMasteryBoard">
      <h3>✦ MAESTRÍA DE PERSONAJES</h3>
      <p>El nivel de maestría es individual y solo se gana jugando. No aumenta el daño: demuestra experiencia y desbloquea títulos.</p>
      <div class="profileMasteryGrid">${masteryLeaders.length?masteryLeaders.map(({r,info})=>`
        <div class="profileMasteryEntry"><b style="color:${r.col}">${r.name.toUpperCase()}</b><span>NV. ${info.level} · ${info.title}</span>
        <div class="masteryTrack"><div class="masteryFill" style="width:${info.percent.toFixed(1)}%;background:${r.col}"></div></div>
        <small>${info.wins} VICTORIAS · ${info.matches} COMBATES · ${info.xp} XP</small></div>`).join(''):
        '<span class="screenSub">Juega tu primer duelo para empezar a dominar a tus personajes.</span>'}</div>
    </section>`;
}

let curCollTab = 'skins';
$('collTabs').querySelectorAll('.tabBtn').forEach(b => {
  b.onclick = () => {
    curCollTab = b.dataset.ltab;
    $('collTabs').querySelectorAll('.tabBtn').forEach(x => x.classList.toggle('sel', x === b));
    playSfx('uiMove');
    renderCollectionTab();
  };
});

function renderCollectionTab() {
  const body = $('collBody');
  if(curCollTab==='mastery'){
    body.innerHTML='<div class="masteryCollection">'+roster.map(r=>{
      const m=getMasteryInfo(r.id);
      return `<div class="masteryCollectTile" style="border-left-color:${r.col}">
        <b>${r.name.toUpperCase()}</b><span>MAESTRÍA ${m.level} / 30</span>
        <div class="masteryTrack"><div class="masteryFill" style="width:${m.percent.toFixed(1)}%;background:${r.col}"></div></div>
        <small>${Math.floor(m.cur)} / ${m.next} XP · ${m.title}</small></div>`;
    }).join('')+'</div>';
  } else if (curCollTab === 'skins') {
    body.innerHTML = `<div class="collGrid">${SKINS_CATALOG.map(sk => {
      const eq = prof.equippedSkin[sk.charId] === sk.id;
      return `<div class="collCard${sk.unlocked ? (eq ? ' equipped' : '') : ' locked'}">
        <div>
          <span class="screenSub">${roster[sk.charId].name.toUpperCase()}</span>
          <h4 style="margin:4px 0;font-style:italic">${sk.name}</h4>
          <small style="color:${sk.unlocked ? 'var(--rem)' : 'var(--gold)'}">${sk.status}</small>
        </div>
        ${sk.unlocked ? `<button class="fgBtn small${eq ? ' sel' : ''}" data-skin="${sk.id}" data-cid="${sk.charId}">${eq ? 'EQUIPADA' : 'EQUIPAR'}</button>` : `<small style="color:var(--muted)">Sin compras · Futura actualización</small>`}
      </div>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-skin]').forEach(b => {
      b.onclick = () => {
        prof.equippedSkin[b.dataset.cid] = b.dataset.skin;
        saveProf(); playSfx('uiOk'); renderCollectionTab();
      };
    });
  } else if (curCollTab === 'portraits') {
    body.innerHTML = `<div class="collGrid">${PORTRAITS_CATALOG.map(pt => {
      const un = pt.unlocked(), eq = prof.equippedPortrait === pt.id;
      return `<div class="collCard${un ? (eq ? ' equipped' : '') : ' locked'}">
        <div style="display:flex;align-items:center;gap:10px">
          <img src="${pt.src()}" style="width:54px;height:54px;object-fit:cover;background:#0D1020;border:1px solid var(--theme)">
          <div><b>${pt.name}</b><br><small style="color:var(--muted)">${un ? 'Desbloqueado' : pt.req}</small></div>
        </div>
        ${un ? `<button class="fgBtn small${eq ? ' sel' : ''}" data-pt="${pt.id}">${eq ? 'EQUIPADO' : 'EQUIPAR'}</button>` : ''}
      </div>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-pt]').forEach(b => {
      b.onclick = () => { prof.equippedPortrait = b.dataset.pt; saveProf(); playSfx('uiOk'); renderCollectionTab(); };
    });
  } else if (curCollTab === 'titles') {
    body.innerHTML = `<div class="collGrid">${TITLES_CATALOG.map(tt => {
      const un = tt.check(), eq = prof.equippedTitle === tt.id;
      return `<div class="collCard${un ? (eq ? ' equipped' : '') : ' locked'}">
        <div>
          <span class="screenSub">${un ? 'DESBLOQUEADO' : 'BLOQUEADO'}</span>
          <h4 style="margin:4px 0;font-style:italic;color:var(--gold)">${tt.name}</h4>
          <small style="color:var(--muted)">${tt.desc}</small>
        </div>
        ${un ? `<button class="fgBtn small${eq ? ' sel' : ''}" data-tt="${tt.id}">${eq ? 'EQUIPADO' : 'EQUIPAR'}</button>` : ''}
      </div>`;
    }).join('')}</div>`;
    body.querySelectorAll('[data-tt]').forEach(b => {
      b.onclick = () => { prof.equippedTitle = b.dataset.tt; saveProf(); playSfx('uiOk'); renderCollectionTab(); };
    });
  } else {
    body.innerHTML = `<div class="collGrid">${TITLES_CATALOG.map(tt => {
      const done = tt.check();
      return `<div class="collCard${done ? ' equipped' : ' locked'}">
        <div>
          <span class="screenSub" style="color:${done ? '#7FF5BE' : 'var(--muted)'}">${done ? '★ COMPLETADO' : 'PENDIENTE'}</span>
          <h4 style="margin:4px 0;font-style:italic">${tt.name}</h4>
          <small style="color:var(--muted)">${tt.desc}</small>
        </div>
      </div>`;
    }).join('')}</div>`;
  }
}


// ============================================================
// 13. COMBAT ENGINE (V21 86-FRAME ENGINE + TRAINING + SKULLGIRLS x SMASH HUD)
// ============================================================
const cv = $('cv'), c = cv.getContext('2d');
let active = false, paused = false, raf = 0, last = 0, lastRender = 0, clock = 99, matchStartMs = 0;
let ko = null, fightBanner = 0;
let p, e, particles = [], shots = [], rings = [], popups = [], pillars = [];
let shake = 0, freeze = 0, ai = 0, screenFlash = 0, parryBanner = null;
let camX = 640, camY = 390, camZoom = 1;
let matchStats = { dmg: 0, maxCombo: 0, hitsLanded: 0, parries: 0, rifts: 0, duration: 0 };
let lastMasteryAward={gain:0,level:1};
let trainingDummyMode = 0; // 0 = Quieto, 1 = Guardia, 2 = CPU
let fpsFrames = 0, fpsTimer = 0, fpsDisplay = 60;
const keys = {}, pulse = new Set();
let km = {};

function rebuildKeyMap() {
  km = {
    arrowleft: 'left', arrowright: 'right', arrowup: 'jump', arrowdown: 'crouch', shift: 'dash'
  };
  for (const [act, keyName] of Object.entries(cfg.binds)) {
    if (keyName) km[keyName.toLowerCase()] = act;
  }
}

function makeFighter(i, x) {
  const r = roster[i];
  return {
    r, id: i,
    hp: MAX_HP, hpTrail: MAX_HP, pct: 0, pctPop: 0,
    x, y: 570, vx: 0, vy: 0, speed: 0,
    face: x < 640 ? 1 : -1,
    jumps: 0, grounded: true, standingPlat:0, coyote: 0, jumpBuf: 0, dropTimer: 0, dropHeld: false,
    move: 0, crouch: false,
    anim: 0, kind: 0, chainStep: 0, chainReset: 0,
    guard: false, guardHp: 100, guardLock: 0, guardStart: 0, guardGlow: 0,
    shield: 0, flash: 0, stun: 0, slow: 0, exprTimer: 0, exprType: 'normal',
    dash: 0, dashDir: 1, dashCd: 0, invuln: 0, airDash: false,
    energy: 0, cd: [0, 0, 0],
    combo: 0, comboTime: 0, launch: 0,
    attack: null, buffer: null, aim:{ x:x<640?1:-1,y:0 },
    sqX: 1, sqY: 1, landFx: 0, afterimages: []
  };
}

function syncTouchSkillIcons() {
  const r = roster[choice];
  $('iconOne').innerHTML = r.icons.one;
  $('iconTwo').innerHTML = r.icons.two;
  $('iconUlt').innerHTML = r.icons.ult;
  const themeCol = r.col;
  document.querySelector('#touch [data-k=one]').style.setProperty('--btnCol', themeCol + 'cc');
  document.querySelector('#touch [data-k=two]').style.setProperty('--btnCol',r.accent+'dd');
}

function clearInputs() {
  resetStick();
  for (const k in keys) keys[k] = false;
  pulse.clear();
  document.querySelectorAll('#touch button.held').forEach(b => b.classList.remove('held'));
}

function startCombat() {
  ensureAudio();
  clearInputs();
  stopMenuFx(); // Strictly stop menu ambient animation during combat!
  cancelAnimationFrame(raf);

  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active', 'entering'));
  curScreen = 'game';
  ko = null;
  paused = false;
  fightBanner = 1.05;
  parryBanner = null;

  p = makeFighter(choice, 420);
  e = makeFighter(rivalChoice, 860);
  p.face = 1; e.face = -1;
  clock = 180;
  matchStartMs = performance.now();
  particles = []; shots = []; rings = []; popups = []; pillars = [];
  shake = 0; freeze = 0; ai = 0.45; screenFlash = 0;
  camX = 640; camY = 390; camZoom = 1.03;
  matchStats = { dmg: 0, maxCombo: 0, hitsLanded: 0, parries: 0, rifts: 0, duration: 0 };
  lastMasteryAward={gain:0,level:getMasteryInfo(choice).level};

  if (gameMode === 'training') {
    p.energy = 100;
    $('trainBar').style.display = 'flex';
    $('trDummyBtn').textContent = 'RIVAL: ' + ['QUIETO', 'GUARDIA', 'CPU'][trainingDummyMode];
  } else {
    $('trainBar').style.display = 'none';
  }

  syncTouchSkillIcons();
  active = true;
  document.body.classList.add('playing');
  $('game').style.display = 'flex';
  $('result').style.display = 'none';
  $('pauseModal').style.display = 'none';
  setBgm('battle');
  playSfx('go');
  last = performance.now();
  lastRender = last;
  fpsTimer = last;
  fpsFrames = 0;
  raf = requestAnimationFrame(loop);
}

// Training bar buttons
$('trDummyBtn').onclick = () => {
  trainingDummyMode = (trainingDummyMode + 1) % 3;
  $('trDummyBtn').textContent = 'RIVAL: ' + ['QUIETO', 'GUARDIA', 'CPU'][trainingDummyMode];
  playSfx('uiMove');
};
$('trFillBtn').onclick = () => {
  if (!p) return;
  p.energy = 100; p.cd = [0, 0, 0]; p.hp = MAX_HP; e.hp = MAX_HP; e.pct = 0;
  playSfx('uiOk');
};
$('trResetBtn').onclick = () => {
  if (!p || !e) return;
  p.x = 420; p.y = 570; p.vx = 0; p.vy = 0; p.hp = MAX_HP; p.pct = 0; p.stun = 0;
  e.x = 860; e.y = 570; e.vx = 0; e.vy = 0; e.hp = MAX_HP; e.pct = 0; e.stun = 0;
  playSfx('uiMove');
};

function togglePause(forceState) {
  if (!active || ko) return;
  paused = typeof forceState === 'boolean' ? forceState : !paused;
  $('pauseModal').style.display = paused ? 'flex' : 'none';
  if (!paused) { last = performance.now(); }
  else { clearInputs(); }
}

function exitToMenu(targetScreen = 'main') {
  clearInputs();
  active = false; paused = false;
  cancelAnimationFrame(raf);
  document.body.classList.remove('playing');
  $('game').style.display = 'none';
  $('pauseModal').style.display = 'none';
  $('result').style.display = 'none';
  goScreen(targetScreen, { force: true, back: true });
}

$('again').onclick = () => { $('result').style.display = 'none'; launchVsThenCombat(); };
$('resChangeChar').onclick = () => exitToMenu('char');
$('restartBtn').onclick = () => { $('pauseModal').style.display = 'none'; startCombat(); };
$('resumeBtn').onclick = () => togglePause(false);
$('pauseBtn').onclick = () => togglePause();
$('pauseCfgBtn').onclick = () => {
  configReturnTo = 'pause';
  $('pauseModal').style.display = 'none';
  $('game').style.display = 'none';
  goScreen('config');
};
$('back').onclick = $('exit').onclick = $('pauseExitBtn').onclick = () => exitToMenu('main');
$('muteBtn').onclick = () => {
  cfg.masterVol = cfg.masterVol > 0.01 ? 0 : 0.85;
  saveCfg();
};

// ============================================================
// 14. INPUTS: KEYBOARD (REMAPPABLE + MENU NAV), MOUSE & PRO MULTITOUCH
// ============================================================
function input(k, v) {
  if (v && !keys[k]) pulse.add(k);
  keys[k] = v;
}

window.addEventListener('keydown', ev => {
  const kl = ev.key.toLowerCase();

  // Key rebinding capture in Settings
  if (curScreen === 'config' && listeningBind) {
    ev.preventDefault();
    if (kl !== 'escape') {
      cfg.binds[listeningBind] = kl;
      saveCfg();
      playSfx('uiOk');
    }
    listeningBind = null;
    renderConfigTab();
    return;
  }

  // Title & VS screen skip
  if (curScreen === 'title') { enterFromTitle(); return; }
  if (curScreen === 'vs') { skipVs(); return; }

  // Menu keyboard navigation
  if (curScreen === 'main') {
    if (kl === 'arrowdown' || kl === 'arrowright' || kl === 's' || kl === 'd') { ev.preventDefault(); focusMainCmd(mainFocusIdx + 1); playSfx('uiMove'); }
    else if (kl === 'arrowup' || kl === 'arrowleft' || kl === 'w' || kl === 'a') { ev.preventDefault(); focusMainCmd(mainFocusIdx - 1); playSfx('uiMove'); }
    else if (kl === 'enter' || kl === ' ') { ev.preventDefault(); cmdButtons[mainFocusIdx].click(); }
    return;
  }
  if (curScreen !== 'game' && kl === 'escape') {
    if (curScreen === 'mode' || curScreen === 'profile' || curScreen === 'collection' || curScreen === 'credits') goScreen('main', { back: true });
    else if (curScreen === 'char') $('charBackBtn').click();
    else if (curScreen === 'stage') goScreen('char', { back: true });
    else if (curScreen === 'config') $('cfgBackBtn').click();
    return;
  }

  // Gameplay pause & controls
  if (kl === 'escape' || kl === 'p') {
    if (active) { ev.preventDefault(); togglePause(); }
    return;
  }
  const k = km[kl];
  if (k && active && !paused) {
    ev.preventDefault();
    ensureAudio();
    input(k, true);
  }
});
window.addEventListener('keyup', ev => {
  const k = km[ev.key.toLowerCase()];
  if (k) input(k, false);
});

cv.onpointerdown = ev => {
  if (ev.pointerType === 'mouse' && ev.button === 0 && active && !paused) {
    ensureAudio();
    cv.setPointerCapture(ev.pointerId);
    input('attack', true);
  }
};
window.addEventListener('pointerup', ev => {
  if (ev.pointerType === 'mouse') input('attack', false);
});

// Multi-touch combat buttons (6 buttons, NO separate jump button!)
document.querySelectorAll('#touch [data-k]').forEach(b => {
  const k = b.dataset.k;
  const activePtrs = new Set();
  b.onpointerdown = ev => {
    ev.preventDefault();
    ensureAudio();
    activePtrs.add(ev.pointerId);
    try { b.setPointerCapture(ev.pointerId); } catch (_) {}
    b.classList.add('held');
    triggerHaptic(10);
    input(k, true);
  };
  const rel = ev => {
    activePtrs.delete(ev.pointerId);
    if (activePtrs.size === 0) {
      b.classList.remove('held');
      input(k, false);
    }
  };
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = rel;
});

// Virtual joystick: UP = jump, recenter + UP = double jump, DOWN = crouch/drop
let stickX = 0, stickY = 0, stickId = null, upLatch = false, downLatch = false;
const stick = $('stick'), knob = $('knob');

function stickMove(ev) {
  const r = stick.getBoundingClientRect();
  const radius = r.width * 0.33;
  let x = ((ev.clientX - r.left - r.width / 2) / radius) * cfg.stickSens;
  let y = ((ev.clientY - r.top - r.height / 2) / radius) * cfg.stickSens;
  const m = Math.hypot(x, y);
  if (m > 1) { x /= m; y /= m; }
  stickX = Math.abs(x) < cfg.stickDeadzone ? 0 : x;
  stickY = y;
  if (y < -0.56 && !upLatch) { pulse.add('jump'); upLatch = true; triggerHaptic(8); }
  if (y > -0.28) upLatch = false;
  if (y > 0.72 && !downLatch) { pulse.add('crouch'); downLatch = true; }
  if (y < 0.40) downLatch = false;
  const vx = Math.max(-1, Math.min(1, x)), vy = Math.max(-1, Math.min(1, y));
  knob.style.transform = `translate(calc(-50% + ${vx * radius}px),calc(-50% + ${vy * radius}px))`;
}
function resetStick() {
  stickId = null; upLatch = false; downLatch = false; stickX = 0; stickY = 0;
  knob.style.transform = 'translate(-50%,-50%)';
}
stick.onpointerdown = ev => {
  if (stickId !== null) return;
  ev.preventDefault();
  ensureAudio();
  stickId = ev.pointerId;
  try { stick.setPointerCapture(stickId); } catch (_) {}
  stickMove(ev);
};
stick.onpointermove = ev => { if (ev.pointerId === stickId) stickMove(ev); };
stick.onpointerup = stick.onpointercancel = stick.onlostpointercapture = ev => {
  if (ev.pointerId === stickId) resetStick();
};

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearInputs();
    if (active && !ko) togglePause(true);
  }
});
window.addEventListener('blur', clearInputs);

// ============================================================
// 15. PARTICLES, POPUPS, RINGS & COMBAT LOGIC (100% PRESERVED)
// ============================================================
function qScale() {
  if(cfg.quality==='low')return .32;
  if(cfg.quality==='med')return .7;
  if(cfg.quality==='auto')return fpsDisplay<39?.38:fpsDisplay<51?.68:.94;
  return 1.2;
}
function burst(x, y, col, n = 16, speed = 280, shape = 'sq') {
  if (!cfg.particles) return;
  const count = Math.max(2, Math.round(n * qScale()));
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const s = 60 + Math.random() * speed;
    particles.push({
      x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 35,
      t: 0.22 + Math.random() * 0.36, maxT: 0.58,
      col, sz: 3 + Math.random() * 4, shape
    });
  }
  if(particles.length>235)particles.splice(0,particles.length-235);
}
function addRing(x, y, col, r0 = 14, r1 = 85, dur = 0.28) {
  rings.push({ x, y, col, r0, r1, t: dur, maxT: dur });
}
function addPopup(x, y, text, col = '#F7F3FF', size = 20) {
  popups.push({ x, y, text, col, size, t: 0.72, maxT: 0.72 });
}
function addShake(val) {
  if (cfg.shake) shake = Math.max(shake, val);
}
function addFlash(val) {
  if (!cfg.reduceFlash) screenFlash = Math.max(screenFlash, val);
}

function hit(a, b, d, fin = false, opts = {}) {
  if (b.invuln > 0) {
    addPopup(b.x, b.y - 110, 'ESQUIVE', '#83CAFF', 15);
    return;
  }
  const now = performance.now();
  // Perfect Parry window (145ms)
  if (b.guard && !b.guardLock && (now - b.guardStart) < 145) {
    b.energy = Math.min(100, b.energy + 14);
    b.guardHp = Math.min(100, b.guardHp + 15);
    b.exprType = 'ult'; b.exprTimer = 0.65;
    a.vx = -a.face * 240;
    a.stun = Math.max(a.stun, 0.22);
    freeze = 0.085;
    addShake(9);
    if (b === p) matchStats.parries++;
    parryBanner = { text: '¡BLOQUEO PERFECTO!', col: '#FFE28A', side: b === p ? 0 : 1, t: 1.0, maxT: 1.0 };
    addRing(b.x, b.y - 62, '#FFE28A', 18, 120, 0.32);
    burst(b.x, b.y - 62, '#FFF0A8', 24, 340, 'star');
    addPopup(b.x, b.y - 118, '¡PARRY!', '#FFE28A', 22);
    triggerHaptic(22);
    playSfx('parry');
    return;
  }

  const block = b.guard || b.shield > 0;
  let dmg = d * (block ? 0.22 : 1);

  if (b.guard && b.shield <= 0) {
    b.guardHp = Math.max(0, b.guardHp - d * 1.45);
    if (b.guardHp <= 0) {
      b.guard = false;
      b.guardLock = 2.0;
      b.stun = 0.92;
      b.flash = 0.25;
      b.exprType = 'broken'; b.exprTimer = 1.2;
      b.vy = -180;
      b.vx = a.face * 180;
      addShake(14);
      freeze = 0.09;
      addRing(b.x, b.y - 62, '#FF4D79', 20, 140, 0.38);
      burst(b.x, b.y - 62, '#FF9AA8', 35, 360, 'sq');
      addPopup(b.x, b.y - 120, '¡GUARDIA ROTA!', '#FF4D79', 23);
      triggerHaptic(32);
      playSfx('break');
      return;
    }
  }

  const hpLoss = dmg * 0.56;
  b.hp = Math.max(0, b.hp - hpLoss);
  b.pct += dmg * 1.5;
  b.pctPop = 1.0;

  if (a === p) {
    matchStats.dmg += Math.round(hpLoss);
    if (!block) matchStats.hitsLanded++;
  }

  if (!block) {
    a.combo = a.comboTime > 0 ? a.combo + 1 : 1;
    a.comboTime = 2.0;
    if (a === p && a.combo > matchStats.maxCombo) matchStats.maxCombo = a.combo;
    b.exprType = 'hurt'; b.exprTimer = 0.45;
  }

  a.energy = Math.min(100, a.energy + (block ? 6 : 13));
  b.energy = Math.min(100, b.energy + 7);
  b.flash = 0.16;
  b.stun = block ? 0.08 : (fin ? 0.28 : 0.21);
  b.sqX = 0.85; b.sqY = 1.15;

  const kbScale = 1 / b.r.weight;
  b.vx = a.face * (block ? 52 : (95 + b.pct * 1.55) * kbScale);
  b.vy = block ? 0 : (-110 - b.pct * 0.48) * kbScale;
  if(!block && opts.aim) {
    const impulse=(170+b.pct*.92)*kbScale;
    b.vx=opts.aim.x*impulse;
    b.vy=opts.aim.y<-.2 ? -Math.max(260,Math.abs(opts.aim.y)*impulse*1.5) :
      opts.aim.y>.2 ? opts.aim.y*impulse*.75 : -125;
  }

  if (!block && opts.frost) {
    b.slow = 1.7;
    addPopup(b.x, b.y - 125, '¡ESCARCHA!', '#83CAFF', 17);
  }

  // Vertical Rift Break launch from >=100% with 3+ combo
  if (!block && b.pct >= 100 && a.combo >= 3 && (fin || a.combo % 3 === 0)) {
    b.launch = 0.42;
    b.vx = a.face * 48;
    b.vy = -(720 + Math.min(340, (b.pct - 100) * 2.1));
    b.stun = 0.22;
    b.jumps = Math.min(b.jumps, 1);
    b.airDash = false;
    if (a === p) matchStats.rifts++;
    addShake(18);
    freeze = 0.085;
    addFlash(0.28);
    addRing(b.x, b.y - 68, '#FFE28A', 22, 185, 0.42);
    burst(b.x, b.y - 70, '#FFF4AE', 48, 420, 'star');
    addPopup(b.x, b.y - 120, 'RIFT BREAK!', '#FFE28A', 26);
    triggerHaptic(40);
    playSfx('rift');
  } else {
    addShake(block ? 2.5 : (fin ? 10 : 6.5));
    freeze = block ? 0.025 : (fin ? 0.068 : 0.048);
    if (!opts.basic) {
      addRing(b.x, b.y - 62, block ? '#D6ECFF' : a.r.col, 10, block ? 58 : 74, 0.22);
      burst(b.x, b.y - 65, block ? '#E0F4FF' : a.r.col, block ? 10 : 20, block ? 190 : 310, a.id === 0 ? 'star' : 'sq');
    }
    addPopup(b.x + (Math.random() - 0.5) * 24, b.y - 100, '-' + Math.max(1, Math.round(dmg)), block ? '#BFE3FF' : a.r.accent, fin ? 21 : 17);
    if (!block) triggerHaptic(fin ? 20 : 12);
    playSfx(block ? 'block' : (fin ? 'heavy' : 'hit'));
  }
}

// 8-way aiming: W/up points up, S/down points down, diagonals combine X+Y.
// A mobile joystick chooses a true analog vector; CPU aims at aerial opponents.
function getAimVector(a,b) {
  let x=0,y=0;
  if (a===p) {
    const mobileStick=stickId!==null && Math.hypot(stickX,stickY)>.22;
    if (mobileStick) {x=stickX;y=stickY;}
    else {
      x=(keys.right?1:0)-(keys.left?1:0);
      y=(keys.crouch?1:0)-(keys.jump?1:0);
    }
  } else if (b) {
    const dx=b.x-a.x,dy=(b.y-65)-(a.y-65);
    if (Math.abs(dy)>95) { x=Math.abs(dx)>110?Math.sign(dx):0; y=Math.sign(dy); }
  }
  if (Math.hypot(x,y)<.18) {x=a.face;y=0;}
  const mag=Math.hypot(x,y)||1;
  return {x:x/mag,y:y/mag};
}

function attack(a, b, k) {
  if(a.stun>0||a.guard)return false;
  if(a.anim>.08){
    const canCancel=k>0&&k<3&&a.kind===0&&a.anim<.16;
    if(!canCancel)return false;
    a.anim=0;a.attack=null;
  }
  if (k === 3 && a.energy < 100) return false;
  if (k < 3 && a.cd[k] > 0) return false;

  a.kind = k;
  if(k>0) a.aim=getAimVector(a,b);
  const durs = [0.30, 0.60, 0.68, 1.02];
  const hitT = [0.09, 0.21, 0.24, 0.44];
  a.anim = durs[k];
  a.attack = { k, t: hitT[k], b };

  if (k === 0) {
    a.chainStep = a.chainReset > 0 ? (a.chainStep + 1) % 3 : 0;
    a.chainReset = 1.12;
    a.cd[0] = a.chainStep === 2 ? 0.28 : 0.17;
    // Slight forward commitment makes melee feel like a connected sequence,
    // without automatically tracking the rival or removing control.
    a.vx+=a.face*(a.chainStep===2?155:90);
    playSfx('swing');
  } else if (k === 3) {
    a.energy = 0;
    a.exprType = 'ult'; a.exprTimer = 1.2;
    addFlash(0.24);
    addPopup(a.x,a.y-142,a.r.moves[2].toUpperCase(),a.r.col,22);
    addRing(a.x,a.y-70,a.r.col,28,250,.55);
    if(a.r.name==='Subaru Natsuki') {
      burst(a.x,a.y-90,'#251048',65,400,'sq');
      addPopup(a.x,a.y-185,'SATELLA HA RESPONDIDO','#dba9ff',23);
    }
    playSfx('ult');
  } else {
    a.cd[k] = k === 1 ? 3.2 : 4.8;
    if(k===2 && a.r.variant==='rush') {
      a.vx=a.aim.x*390;
      if(a.aim.y<-.2) { a.vy=a.aim.y*440; a.grounded=false; }
      else if(a.aim.y>.2 && !a.grounded) a.vy=a.aim.y*410;
    }
    playSfx(k===1 ? (a.r.element==='ice'?'ice':'star') : (a.r.variant==='barrier'?'shield':'swing'));
  }

  if(k>0 && Math.abs(a.aim.x)>.15) a.face=Math.sign(a.aim.x);
  return true;
}

function resolve(a, b, k) {
  const reach = k === 0 && window.AnimeRiftM1 ? window.AnimeRiftM1.reach(a) : (k === 3 ? 390 : (k === 2 ? 210 : a.r.reach));
  const crouchMod = (b.crouch && b.grounded) ? 18 : 0;
  const dx=b.x-a.x,dy=(b.y-60+crouchMod)-(a.y-60);
  const dist=Math.hypot(dx,dy);
  const aim=k>0?(a.aim||{x:a.face,y:0}):{x:a.face,y:0};
  const aimDot=dist<20?1:(dx*aim.x+dy*aim.y)/dist;
  const near=k===0?(Math.abs(dx)<reach && Math.abs(dy)<120):
    (dist<reach && aimDot>(k===3?.20:.25));

  if (k === 1) {
    const sx=a.x+aim.x*44,sy=a.y-64+aim.y*40;
    if (a.id === 1) {
      shots.push({ a,b,kind:'ice',x:sx,y:sy,vx:aim.x*660,vy:aim.y*660,t:1.45,r:16 });
      burst(sx,sy,'#83CAFF',14,220,'sq');
    } else {
      const baseKind=a.id===0?'star':(a.r.element==='ice'?'ice':'aura');
      shots.push({ a,b,kind:baseKind,col:a.r.col,x:sx,y:sy,vx:aim.x*650,vy:aim.y*650,t:1.48,r:17 });
      if(a.id===0)shots.push({ a,b,kind:'heart',col:a.r.col,x:sx-aim.y*17,y:sy+aim.x*17,
        vx:aim.x*570-aim.y*38,vy:aim.y*570+aim.x*38,t:1.30,r:13 });
      burst(sx,sy,a.r.col,16,220,'star');
    }
    return;
  }

  if (k === 2 && a.r.variant === 'barrier') {
    a.shield = 1.5;
    a.guardHp = Math.min(100, a.guardHp + 20);
    a.hp = Math.min(MAX_HP, a.hp + 3);
    addRing(a.x,a.y-62,a.r.col,20,145,.34);
    addPopup(a.x,a.y-115,'¡ESCUDO +3!',a.r.col,16);
    if(near)hit(a,b,12,true,{aim});
    return;
  }

  if (k === 3) {
    addShake(15);
    addRing(a.x, a.y - 65, a.r.col, 30, 275, 0.45);
    burst(a.x, a.y - 70, a.r.col, 55, 420, a.r.element==='star'?'star':'sq');
    if (a.id === 1) {
      for (let i = -3; i <= 3; i++) {
        if (i === 0) continue;
        pillars.push({ x: a.x + i * 48, y: a.y, scale: 0.72 + Math.abs(i) * 0.08, t: 0.62, maxT: 0.62 });
      }
    }
    if(near)hit(a,b,a.id===1?31:29,true,{frost:a.r.element==='ice',aim});
    return;
  }

  if (near) {
    const baseD = k === 0 && window.AnimeRiftM1 ? window.AnimeRiftM1.damage(a) : k === 0 ? (a.r.dmg + (a.chainStep === 2 ? 3 : 0)) : 17;
    hit(a,b,baseD,k!==0||a.chainStep===2,{aim:k===0?null:aim,basic:k===0});
    if(k===0&&window.AnimeRiftM1)window.AnimeRiftM1.impact(a,b);
  }
}

function jump(f) {
  if (f.stun > 0 || f.guard) return false;
  if (f.grounded || f.coyote > 0) {
    f.vy = f.r.jumpV; f.jumps = 1; f.grounded = false; f.coyote = 0;
    f.sqX = 0.84; f.sqY = 1.18;
    burst(f.x, f.y, '#D6CEF0', 8, 160);
    playSfx('jump');
    return true;
  } else if (f.jumps < 2) {
    f.vy = f.r.jumpV * 0.94; f.jumps = 2;
    f.sqX = 0.86; f.sqY = 1.16;
    addRing(f.x, f.y - 6, f.r.col, 8, 52, 0.24);
    burst(f.x, f.y, f.r.col, 10, 180);
    playSfx('djump');
    return true;
  }
  return false;
}

function dash(f, forcedDir = 0) {
  if (f.dash > 0 || f.dashCd > 0 || f.stun > 0 || f.guard) return false;
  if (!f.grounded && f.airDash) return false;
  const dir = forcedDir || (Math.abs(f.move) > 0.12 ? Math.sign(f.move) : f.face);
  f.dash = 0.23; f.dashCd = 0.55; f.dashDir = dir; f.invuln = 0.12;
  f.vx = dir * 760; f.sqX = 1.18; f.sqY = 0.86;
  if (!f.grounded) { f.airDash = true; f.vy = -75; }
  burst(f.x - dir * 16, f.y - 40, f.r.col, 10, 200);
  playSfx('dash');
  return true;
}

// One-way platform landing uses a swept feet check. Without the sweep, quick
// fall / air dash frames could pass completely through a thin platform.
// Returning the HIGHEST platform crossed prevents a fighter snapping through
// an upper floor to a lower one when the frame rate drops.
function findLandingPlatform(f, prevX, prevY, nextX, nextY) {
  if(f.vy<0)return null;
  let best=null;
  for(let i=0;i<stages[stage].plats.length;i++){
    if(i>0&&f.dropTimer>0)continue;
    const [px,py,pw]=stages[stage].plats[i];
    if(!v28PlatformOn(i))continue;
    if(prevY>py+9||nextY<py)continue;
    const sweepLeft=Math.min(prevX,nextX)-14;
    const sweepRight=Math.max(prevX,nextX)+14;
    if(sweepRight<px||sweepLeft>px+pw)continue;
    if(!best||py<best.y)best={x:px,y:py,width:pw,index:i};
  }
  return best;
}

function tryDropPlatform(f) {
  if(!f.grounded||f.y>=562||f.stun>0)return false;
  const elevated=stages[stage].plats.slice(1).some(([x,y,w])=>
    Math.abs(f.y-y)<6&&f.x>=x-14&&f.x<=x+w+14);
  if(!elevated)return false;
  f.dropTimer=.29;f.grounded=false;f.coyote=0;
  f.y+=13;f.vy=Math.max(90,f.vy);f.jumps=Math.min(f.jumps,1);
  return true;
}

function stepFighter(f, dt) {
  const prevLock = f.guardLock;
  const timers = ['anim','flash','stun','dash','dashCd','invuln','shield','comboTime','launch','slow','coyote','jumpBuf','dropTimer','chainReset','guardLock','exprTimer','pctPop','landFx'];
  for (const k of timers) f[k] = Math.max(0, f[k] - dt * (k === 'pctPop' ? 4.2 : 1));
  if (f.exprTimer <= 0) f.exprType = 'normal';
  for (let i = 0; i < 3; i++) f.cd[i] = Math.max(0, f.cd[i] - dt);

  if (prevLock > 0 && f.guardLock === 0) f.guardHp = Math.max(f.guardHp, 45);
  if (f.guard && f.shield <= 0) {
    f.guardHp = Math.max(0, f.guardHp - 13 * dt);
    if (f.guardHp <= 0) { f.guard = false; f.guardLock = 1.6; }
  } else if (f.guardLock <= 0) {
    f.guardHp = Math.min(100, f.guardHp + 28 * dt);
  }

  f.hpTrail += (f.hp - f.hpTrail) * Math.min(1, dt * 6);
  const tgtSqX = (f.crouch && f.grounded && !f.anim) ? 1.09 : 1;
  const tgtSqY = (f.crouch && f.grounded && !f.anim) ? 0.84 : 1;
  f.sqX += (tgtSqX - f.sqX) * Math.min(1, dt * 16);
  f.sqY += (tgtSqY - f.sqY) * Math.min(1, dt * 16);

  if (f.attack) {
    f.attack.t -= dt;
    if (f.attack.t <= 0) { const atk = f.attack; f.attack = null; resolve(f, atk.b, atk.k); }
  }

  if(f.grounded&&f.standingPlat>=0&&f.dropTimer<=0&&v28PlatformOn(f.standingPlat)){
    const shift=v28PlatformDelta[stage][f.standingPlat];
    if(shift){f.x+=shift.dx;f.y+=shift.dy;}
  }
  const wasGrounded = f.grounded, prevX=f.x, prevY = f.y;
  f.x += f.vx * dt;
  const drag = f.launch > 0 ? 0.22 : (f.dash > 0 ? 0.28 : 0.03);
  f.vx *= Math.pow(drag, dt);
  f.vy += (f.dash > 0 && !f.grounded ? 430 : 1120) * dt;
  f.y += f.vy * dt;

  f.grounded = false;
  const land=f.launch<=0?findLandingPlatform(f,prevX,prevY,f.x,f.y):null;
  if(land){
    f.y=land.y;
    if(!wasGrounded&&f.vy>220){
      f.sqX=1.16;f.sqY=.84;burst(f.x,f.y,'#D9D3EB',9,135);
      f.landFx=.24;
    }
    f.vy=0;f.jumps=0;f.airDash=false;f.grounded=true;f.standingPlat=land.index;
  }else{f.standingPlat=-1;}
  if (wasGrounded && !f.grounded && f.jumps === 0) f.coyote = 0.14;

  if (f.dash > 0 || f.launch > 0) {
    f.afterimages.push({ x: f.x, y: f.y, face: f.face, alpha: 0.42 });
    if (f.afterimages.length > 5) f.afterimages.shift();
  }
  for (const g of f.afterimages) g.alpha -= dt * 2.2;
  f.afterimages = f.afterimages.filter(g => g.alpha > 0.02);

  if (f.x < -160 || f.x > WORLD_WIDTH+160 || f.y > WORLD_HEIGHT || f.y < -340) {
    if (gameMode === 'training') {
      f.x = f === p ? 420 : 860; f.y = 500; f.vx = 0; f.vy = 0; f.hp = MAX_HP; f.pct = 0;
    } else {
      f.hp = 0;
    }
  }
}

const diffCfg = [
  { thinkMin: 0.50, thinkMax: 0.90, speedMul: 0.72, blockChance: 0.14, reactShot: 0.25 },
  { thinkMin: 0.28, thinkMax: 0.56, speedMul: 0.88, blockChance: 0.34, reactShot: 0.55 },
  { thinkMin: 0.15, thinkMax: 0.34, speedMul: 1.00, blockChance: 0.58, reactShot: 0.82 }
];

function updateAI(dt) {
  if (gameMode === 'training' && trainingDummyMode < 2) {
    e.move = 0;
    e.guard = trainingDummyMode === 1 && e.guardLock <= 0 && e.guardHp > 8;
    // Gently regenerate dummy HP when not in combo
    if (p.comboTime <= 0 && e.stun <= 0) {
      e.hp = Math.min(MAX_HP, e.hp + 25 * dt);
      p.hp = Math.min(MAX_HP, p.hp + 25 * dt);
    }
    return;
  }
  const dc = diffCfg[difficulty];
  const main = stages[stage].plats[0];
  const leftEdge = main[0] + 35, rightEdge = main[0] + main[2] - 35;
  const dx = p.x - e.x, adx = Math.abs(dx), dy = p.y - e.y;

  const offstage = e.x < leftEdge || e.x > rightEdge || e.y > 588;
  if (offstage && !e.grounded) {
    const toCenter = Math.sign(WORLD_WIDTH/2 - e.x) || 1;
    e.move = toCenter;
    if (e.y > 590 || (e.vy > 80 && (e.x < main[0] || e.x > main[0] + main[2]))) {
      if (!jump(e)) dash(e, toCenter);
    }
    return;
  }

  const threatShot = shots.find(s => s.b === e && Math.abs(s.x - e.x) < 150 && Math.sign(s.vx) === Math.sign(e.x - s.x));
  if (threatShot && e.guardLock <= 0 && e.guardHp > 25 && Math.random() < dc.reactShot) {
    e.guard = true; e.move = 0; return;
  }

  const idealDist = e.r.reach * 0.78;
  if (adx > idealDist) e.move = Math.sign(dx);
  else if (adx < 48 && e.anim <= 0) e.move = -Math.sign(dx) * 0.4;
  else e.move = 0;

  if (dy < -86 && e.grounded && Math.random() < dt * 3.2) jump(e);
  if (dy < -150 && !e.grounded && e.vy>0 && e.jumps<2 && Math.random()<dt*2.5) jump(e);
  if (dy > 95 && e.grounded && e.y < 560 && Math.random() < dt * 2.5)tryDropPlatform(e);

  ai -= dt;
  if (ai <= 0) {
    ai = dc.thinkMin + Math.random() * (dc.thinkMax - dc.thinkMin);
    e.guard = false;
    if (p.anim > 0.05 && adx < 155 && Math.abs(dy) < 110 && e.guardLock <= 0 && e.guardHp > 30 && Math.random() < dc.blockChance) {
      e.guard = true; return;
    }
    if (e.energy >= 100 && adx < 265 && Math.abs(dy) < 140) { attack(e, p, 3); return; }
    if (adx <= e.r.reach + 35 && Math.abs(dy) < 115) {
      if (e.cd[2] <= 0 && Math.random() < 0.36) attack(e, p, 2);
      else attack(e, p, 0);
    } else if (adx > 160 && Math.abs(dy) < 115 && e.cd[1] <= 0 && Math.random() < 0.65) {
      attack(e, p, 1);
    } else if (adx > 250 && e.dashCd <= 0 && Math.random() < 0.30) {
      dash(e, Math.sign(dx));
    }
  }
}

// ============================================================
// 16. MAIN COMBAT LOOP & RESULT RECORDING
// ============================================================
function recordMatchToProfile(label) {
  if (gameMode === 'training') return 0;
  const win = label === 'VICTORIA', draw = label === 'EMPATE';
  prof.matches++;
  if (win) prof.wins++;
  else if (draw) prof.draws++;
  else prof.losses++;
  prof.picks[choice] = (prof.picks[choice] || 0) + 1;
  if (matchStats.maxCombo > prof.bestCombo) prof.bestCombo = matchStats.maxCombo;
  prof.totalParries += matchStats.parries;
  prof.totalRifts += matchStats.rifts;
  prof.totalDmg += matchStats.dmg;
  const xpGain = (win ? 120 : 55) + matchStats.parries * 15 + matchStats.maxCombo * 6;
  prof.xp += xpGain;
  lastMasteryAward=awardMastery(choice,win,matchStats);
  saveProf();
  return xpGain;
}

function loop(now) {
  if (!active) return;
  if (paused) { raf = requestAnimationFrame(loop); return; }

  // Respect FPS cap (30 or 60)
  const minFrameMs = cfg.fpsCap <= 30 ? 31 : 14;
  if (now - lastRender < minFrameMs) {
    raf = requestAnimationFrame(loop);
    return;
  }
  lastRender = now;

  // FPS meter
  fpsFrames++;
  if (now - fpsTimer >= 500) {
    fpsDisplay = Math.round((fpsFrames * 1000) / (now - fpsTimer));
    fpsFrames = 0; fpsTimer = now;
  }

  // K.O. cinematic
  if (ko) {
    const elapsed = (now - ko.start) / 1000;
    draw(now);
    c.fillStyle = 'rgba(13,16,32,0.62)';
    c.fillRect(0, 0, 1280, 720);
    c.save();
    c.translate(640, 415);
    const z = 1 + Math.min(elapsed, 1) * 0.25;
    c.scale(z, z);
    drawSprite(c, ko.loser, 0, 82, 4.9, now / 1000);
    c.restore();
    c.save();
    c.textAlign = 'center';
    c.fillStyle = '#FFE28A';
    c.font = 'italic 900 96px system-ui';
    c.strokeStyle = '#0D1020'; c.lineWidth = 10;
    c.strokeText('K.O.', 640, 175);
    c.fillText('K.O.', 640, 175);
    c.font = 'italic 900 32px system-ui';
    c.fillStyle = '#F7F3FF';
    c.fillText(ko.label, 640, 628);
    c.restore();

    if (elapsed > 2.1) {
      active = false;
      const xpGain = recordMatchToProfile(ko.label);
      const winFighter = ko.label === 'DERROTA' ? e : p;
      setThemeByChar(winFighter.id);
      $('resWinnerArt').src = ANIME_FULL_SRC[winFighter.id];
      $('resWinnerArt').classList.toggle('pixelHero',winFighter.id>1);
      $('winner').textContent = ko.label;
      $('winner').style.color = ko.label === 'VICTORIA' ? '#7FF5BE' : ko.label === 'DERROTA' ? '#FF4D79' : '#FFE28A';
      $('resSub').textContent = (ko.label === 'VICTORIA' ? winFighter.r.name.toUpperCase() + ' DOMINA LA GRIETA' : 'COMBATE FINALIZADO · ' + stages[stage].name.toUpperCase());
      $('resXpNote').textContent = gameMode === 'training' ? 'MODO ENTRENAMIENTO' :
        `+${xpGain} XP DE CUENTA · +${lastMasteryAward.gain} MAESTRÍA · MAESTRÍA NV. ${lastMasteryAward.level}`;
      const dur = Math.max(1, Math.round(matchStats.duration));
      const mm = Math.floor(dur / 60), ss = String(dur % 60).padStart(2, '0');
      $('matchStats').innerHTML = `
        <div class="resStat"><small>DAÑO CAUSADO</small><b>${matchStats.dmg}</b></div>
        <div class="resStat"><small>MAYOR COMBO</small><b>${matchStats.maxCombo} HIT</b></div>
        <div class="resStat"><small>ATAQUES ACERTADOS</small><b>${matchStats.hitsLanded}</b></div>
        <div class="resStat"><small>BLOQUEOS PERFECTOS</small><b>${matchStats.parries}</b></div>
        <div class="resStat"><small>DURACIÓN</small><b>${mm}:${ss}</b></div>
        <div class="resStat"><small>RIFT BREAKS</small><b>${matchStats.rifts}</b></div>`;
      $('result').style.display = 'flex';
      drawPortraitCanvas('resPoseCv',winFighter.id,now/1000,true);
      return;
    }
    raf = requestAnimationFrame(loop);
    return;
  }

  const dt = Math.min(0.033, (now - last) / 1000);
  last = now;
  if (freeze > 0) {
    freeze -= dt;
    shake *= 0.90;
    draw(now);
    raf = requestAnimationFrame(loop);
    return;
  }

  if (gameMode !== 'training' && cfg.timerOn) clock = Math.max(0, clock - dt);
  fightBanner = Math.max(0, fightBanner - dt);
  screenFlash = Math.max(0, screenFlash - dt * 1.4);
  if (parryBanner) { parryBanner.t -= dt; if (parryBanner.t <= 0) parryBanner = null; }

  v28WorldMotion(dt,now);
  const wantsGuard = !!keys.block && p.anim <= 0 && p.stun <= 0 && p.guardLock <= 0 && p.guardHp > 4;
  if (wantsGuard && !p.guard) p.guardStart = now;
  p.guard = wantsGuard;

  p.crouch = !!keys.crouch || stickY > 0.65;
  if(p.crouch&&!p.dropHeld)tryDropPlatform(p);
  p.dropHeld=p.crouch;

  p.move = stickX || ((keys.right ? 1 : 0) - (keys.left ? 1 : 0));
  if (p.stun <= 0 && !p.guard && p.dash <= 0) {
    const slowMul = p.slow > 0 ? 0.72 : 1;
    const maxSpd = (p.anim > 0 ? 115 : (p.crouch && p.grounded ? 120 : p.r.speed)) * slowMul;
    const accel = p.grounded ? 21 : 14;
    p.speed += (p.move * maxSpd - p.speed) * Math.min(1, dt * accel);
    p.x += p.speed * dt;
  } else p.speed = 0;

  if (pulse.has('jump')) p.jumpBuf = 0.16;
  if (p.jumpBuf > 0 && jump(p)) p.jumpBuf = 0;
  if(p.crouch&&!p.grounded&&p.vy>0)p.vy+=720*dt;
  if (pulse.has('dash')) dash(p);

  if (keys.attack || pulse.has('attack')) {
    if (!attack(p, e, 0) && pulse.has('attack')) p.buffer = { i: 0, t: 0.31 };
  }
  for (const [k, idx] of [['one', 1], ['two', 2], ['ult', 3]]) {
    if (pulse.has(k)) p.buffer = { i: idx, t: 0.35 };
  }
  if (p.buffer) {
    p.buffer.t -= dt;
    if (attack(p, e, p.buffer.i) || p.buffer.t <= 0) p.buffer = null;
  }
  pulse.clear();

  const prevAiGuard = e.guard;
  updateAI(dt);
  if (e.guard && !prevAiGuard) e.guardStart = now;
  if (e.stun <= 0 && !e.guard && e.dash <= 0) {
    const slowMul = e.slow > 0 ? 0.72 : 1;
    const eMax = (e.anim > 0 ? 105 : e.r.speed * diffCfg[difficulty].speedMul) * slowMul;
    e.speed += (e.move * eMax - e.speed) * Math.min(1, dt * 14);
    e.x += e.speed * dt;
  } else e.speed = 0;

  for (const [f, other] of [[p, e], [e, p]]) {
    if (f.anim <= 0 && f.stun <= 0 && f.dash <= 0) {
      if (Math.abs(f.move) > 0.15) f.face = Math.sign(f.move);
      else f.face = Math.sign(other.x - f.x) || f.face;
    }
  }

  stepFighter(p, dt);
  stepFighter(e, dt);
  v28AfterPhysics(dt);

  for (const s of shots) {
    s.x += s.vx * dt; s.y += s.vy * dt; s.t -= dt;
    if (cfg.particles && Math.random() < 0.6 * qScale()) {
      particles.push({
        x: s.x, y: s.y, vx: -s.vx * 0.12 + (Math.random() - 0.5) * 40, vy: (Math.random() - 0.5) * 40,
        t: 0.18, maxT: 0.18, col: s.kind === 'ice' ? '#83CAFF' : (s.kind === 'star' ? '#FFE28A' : '#F4A4C6'),
        sz: 4, shape: s.kind === 'ice' ? 'sq' : 'star'
      });
    }
    const targetY = s.b.y - (s.b.crouch && s.b.grounded ? 42 : 62);
    const hitH = s.b.crouch && s.b.grounded ? 44 : 62;
    if (Math.abs(s.x - s.b.x) < 38 && Math.abs(s.y - targetY) < hitH) {
      if (s.kind === 'ice') pillars.push({ x: s.b.x, y: s.b.y, scale: 0.72, t: 0.42, maxT: 0.42 });
      hit(s.a, s.b, s.kind === 'ice' ? 13 : 8, true, { frost: s.kind === 'ice' });
      s.t = 0;
    }
  }
  shots = shots.filter(s => s.t > 0);

  for (const pt of particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 260 * dt; pt.t -= dt; }
  particles = particles.filter(pt => pt.t > 0);
  for (const rg of rings) rg.t -= dt;
  rings = rings.filter(rg => rg.t > 0);
  for (const pp of popups) { pp.y -= 48 * dt; pp.t -= dt; }
  popups = popups.filter(pp => pp.t > 0);
  for (const pl of pillars) pl.t -= dt;
  pillars = pillars.filter(pl => pl.t > 0);

  const dist = Math.hypot(p.x - e.x, p.y - e.y);
  const ultimateFocus=(p.anim>.08&&p.kind===3)||(e.anim>.08&&e.kind===3);
  const tgtZoom = ultimateFocus ? 1.20 : Math.max(.86, Math.min(1.12, 1.20 - dist * 0.00025));
  const halfView=640/Math.max(.86,tgtZoom);
  const midX = Math.max(halfView, Math.min(WORLD_WIDTH-halfView, (p.x + e.x) * 0.5));
  const midY = Math.max(300, Math.min(415, (p.y + e.y) * 0.5 - 115));
  camX += (midX - camX) * Math.min(1, dt * 6);
  camY += (midY - camY) * Math.min(1, dt * 5);
  camZoom += (tgtZoom - camZoom) * Math.min(1, dt * 4);
  shake *= Math.pow(0.015, dt);

  updateButtons();
  draw(now);

  if (gameMode !== 'training' && (p.hp <= 0 || e.hp <= 0 || (cfg.timerOn && clock <= 0))) {
    matchStats.duration = (now - matchStartMs) / 1000;
    const label = Math.abs(p.hp - e.hp) < 0.01 ? 'EMPATE' : p.hp > e.hp ? 'VICTORIA' : 'DERROTA';
    const winnerF = label === 'DERROTA' ? e : p;
    winnerF.exprType = 'win'; winnerF.exprTimer = 4.0;
    ko = { start: now, loser: p.hp < e.hp ? p : e, label };
    addShake(16);
    triggerHaptic(55);
    playSfx('ko');
    raf = requestAnimationFrame(loop);
    return;
  }

  raf = requestAnimationFrame(loop);
}

// ============================================================
// 17. RENDERING: PARALLAX, 86 PIXEL SPRITES, ELEMENTAL FX & SKULLGIRLS x SMASH HUD
// ============================================================
function drawSprite(ctx, f, x, y, scale, t) {
  const set = frames[f.id];
  const isAtk = f.anim > 0;
  const isAir = !f.grounded || Math.abs(f.vy) > 15;
  const isRun = Math.abs(f.move) > 0.12;
  let state = 'idle', progress = 0;

  const other = f === p ? e : p;
  const inCombat = !ko && other && (Math.abs(f.x - other.x) < 360 || f.comboTime > 0 || f.shield > 0);

  if (ko && ko.loser === f) {
    const koEl = (performance.now() - ko.start) / 1000;
    if (koEl < 0.95) { state = 'ko'; progress = Math.min(0.999, koEl / 0.95); }
    else { state = 'defeat'; progress = Math.min(0.999, (koEl - 0.95) / 0.95); }
  } else if (f.guardLock > 0 && f.stun > 0) {
    state = 'defeat'; progress = Math.min(0.999, 1 - f.stun / 0.95);
  } else if (f.stun > 0) {
    state = 'hurt'; progress = f.stun > 0.12 ? 0 : 0.7;
  } else if (isAtk) {
    state = ['attack', 'one', 'two', 'ult'][f.kind];
    progress = Math.max(0, Math.min(0.999, 1 - f.anim / [0.30, 0.60, 0.68, 1.02][f.kind]));
  } else if (f.guard) {
    state = 'guard'; progress = 0;
  } else if (isAir) {
    state = 'jump'; progress = f.vy < -100 ? 0.1 : (f.vy < 100 ? 0.5 : 0.85);
  } else if (isRun || f.dash > 0) {
    state = 'walk';
    const running=Math.abs(f.speed||0)>250;
    progress=(t*(f.dash>0?3.4:(running?2.55:1.45)))%1;
  } else if (inCombat && set.combat_idle) {
    state = 'combat_idle'; progress = (t * 1.45) % 1;
  } else {
    progress = (t * 0.72) % 1;
  }

  const seq = set[state] || set.idle;
  let fr = seq[Math.min(seq.length - 1, Math.floor(progress * seq.length))];
  let im = fr[0];
  if (!im || !im.complete || !im.naturalWidth) {
    fr = set.idle[0]; im = fr[0];
    if (!im || !im.complete || !im.naturalWidth) return;
  }

  // Larger silhouettes read clearly on a 1280x720 fighting stage and phone.
  const z = scale * 0.39;
  const w = fr[2] * z, h = fr[3] * z;
  const still= !isAtk&&!isAir&&!isRun&&f.dash<=0&&!f.guard&&f.stun<=0;
  const breath=still?Math.sin(t*3.8+f.id*.3):0;
  const sprinting=isRun&&Math.abs(f.speed||0)>230;
  const stride=sprinting?Math.abs(Math.sin(t*17+f.id))*(3.8*z):
    isRun?Math.abs(Math.sin(t*11+f.id))*2.4*z:0;
  const airStretch=isAir&&!isAtk?Math.min(.07,Math.abs(f.vy)/900*.07):0;
  const animU=isAtk?Math.max(0,Math.min(1,1-f.anim/[.30,.60,.68,1.02][f.kind])):0;
  const anticipation=isAtk?Math.sin(Math.PI*animU):0;

  if(f.landFx>0){
    const u=1-f.landFx/.24;
    ctx.save();ctx.globalAlpha=(1-u)*.58;ctx.strokeStyle=f.r.col;
    ctx.lineWidth=3-u*2;ctx.beginPath();ctx.ellipse(x,y+1,18+u*56,4+u*9,0,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle='#e2e8ff';
    for(let i=0;i<5;i++)ctx.fillRect(x-32+i*16,y-4-(i%2)*6-u*20,6,3);
    ctx.restore();
  }

  // Motion accents rendered independently of the body sprite; these keep
  // movement fluid between pixel-art keyframes without cutting the character.
  if(f.dash>0){
    ctx.save();ctx.globalAlpha=Math.min(.62,f.dash*2.5);
    for(let k=0;k<5;k++){
      const w0=38+k*10,off=f.face*(30+k*27);
      ctx.fillStyle=k%2?f.r.col:'#ffffff';
      ctx.fillRect(x-off,y-78+k*12,w0,2+(k%2));
    }
    ctx.restore();
  } else if(isAir&&!isAtk&&Math.abs(f.vy)>120){
    ctx.save();ctx.globalAlpha=.16+.08*Math.min(1,Math.abs(f.vy)/700);
    ctx.fillStyle=f.r.col;
    for(let k=0;k<3;k++)ctx.fillRect(x+f.face*(k-1)*11,y+12+k*10,9,3);
    ctx.restore();
  }

  if (f.afterimages && f.afterimages.length && scale < 4) {
    for (const g of f.afterimages) {
      ctx.save();
      ctx.translate(g.x,g.y-stride);
      ctx.scale(g.face*(1+.03*anticipation),1-.03*anticipation);
      ctx.globalAlpha = g.alpha * 0.6; ctx.imageSmoothingEnabled = false;
      blitFrame(ctx,fr,-w*fr[1],-h,w,h);
      ctx.restore();
    }
  }

  if(isAtk&&anticipation>.48&&cfg.quality!=='low'){
    ctx.save();ctx.globalAlpha=anticipation*.17;ctx.imageSmoothingEnabled=false;
    blitFrame(ctx,fr,x-w*fr[1]-f.face*17,y-h-4,w,h);
    ctx.restore();
  }

  ctx.save();
  ctx.translate(x+f.face*anticipation*9,y-stride-breath*1.8);
  const tilt = f.dash > 0 ? f.dashDir * 0.22 :
    (isAtk?f.face*anticipation*.09:(isRun&&!f.guard?f.move*.085:breath*.015));
  if (tilt) ctx.rotate(tilt);
  const breathingScale=1+(still?.016*breath:0);
  ctx.scale(f.face*f.sqX*(1+anticipation*.065-airStretch),f.sqY*breathingScale*(1-anticipation*.055+airStretch));
  ctx.imageSmoothingEnabled = false;

  if (f.flash > 0) ctx.filter = 'brightness(2.1) contrast(1.1)';
  else if (f.slow > 0) ctx.filter = 'hue-rotate(15deg) saturate(1.4) brightness(1.15)';
  else if (f.invuln > 0) ctx.globalAlpha = 0.75;

  blitFrame(ctx,fr,-w*fr[1],-h,w,h);
  ctx.filter = 'none';
  ctx.restore();
}

function drawGroundShadow(f) {
  if (!cfg.shadows) return;
  let bestY = null;
  for (const [px, py, pw] of stages[stage].plats) {
    if (f.x >= px - 10 && f.x <= px + pw + 10 && py >= f.y - 4) {
      if (bestY === null || py < bestY) bestY = py;
    }
  }
  if (bestY === null) return;
  const k = Math.max(0.25, 1 - Math.max(0, bestY - f.y) / 320);
  c.save();
  c.fillStyle = `rgba(6,8,20,${(0.45 * k).toFixed(2)})`;
  c.beginPath(); c.ellipse(f.x, bestY + 2, 34 * k, 8 * k, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

function drawArena(t) {
  const sc = getScenery(stage);
  // Seamless world-space parallax: repeat the artwork at native resolution.
  // A huge map must reveal new space, not stretch one 1280px painting.
  const panX = camX-640;
  const farShift=((panX*.16)%sc.far.width+sc.far.width)%sc.far.width;
  const midShift=((panX*.35)%sc.mid.width+sc.mid.width)%sc.mid.width;
  for(let px=-farShift;px<1280;px+=sc.far.width)c.drawImage(sc.far,px,0);
  for(let px=-midShift;px<1280;px+=sc.mid.width)c.drawImage(sc.mid,px,0);

  if (cfg.particles) {
    const n = Math.round(36 * qScale());
    for (let i = 0; i < n; i++) {
      const px = ((i * 173 + t * (stage === 1 ? 26 : 14 + (i % 5) * 4)) % 1320) - 20;
      const py = ((i * 97 + t * (stage === 1 ? 22 : 10) + Math.sin(t + i) * 18) % 740) - 10;
      c.save();
      if (stage === 1) {
        c.translate(px, py); c.rotate(t * 2 + i);
        c.fillStyle = '#FFC7E2BB';
        c.beginPath(); c.ellipse(0, 0, 5, 2.5, 0, 0, Math.PI * 2); c.fill();
      } else if (stage === 3) {
        c.fillStyle = `rgba(255,235,150,${(0.35 + 0.4 * Math.sin(t * 3 + i)).toFixed(2)})`;
        c.beginPath(); c.arc(px, py, 2.5, 0, Math.PI * 2); c.fill();
      } else {
        c.fillStyle = stage === 0 ? '#7EF3FF66' : '#C7A4FF66';
        c.fillRect(px, py, 2.5, stage === 0 ? 7 : 2.5);
      }
      c.restore();
    }
  }
}

function drawPlatforms() {
  const st = stages[stage];
  for (let i = 0; i < st.plats.length; i++) {
    const [x, y, w] = st.plats[i];
    if((stage===0&&i===v28TrainIndex)||!v28PlatformOn(i))continue;
    // Cull geometry outside the camera; the huge 3.6k arena never asks the
    // GPU to shade the whole ground every frame.
    const left=Math.max(x,camX-875),right=Math.min(x+w,camX+875);
    if(right<=left)continue;
    const drawW=right-left;
    const h = i === 0 ? 38 : 25;
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, ['#3D5170', '#69435C', '#3C2E6B', '#416361'][stage]);
    g.addColorStop(0.28, ['#22304A', '#442A40', '#231B45', '#284145'][stage]);
    g.addColorStop(1, '#101526');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(left, y); c.lineTo(right, y); c.lineTo(right - 12, y + h); c.lineTo(left + 12, y + h);
    c.closePath(); c.fill();
    c.fillStyle = st.trim;
    c.fillRect(left, y, drawW, i === 0 ? 5 : 4);
    c.fillStyle = 'rgba(255,255,255,0.18)';
    const tileStart=x+12+Math.max(0,Math.floor((left-x-30)/28))*28;
    for (let j = tileStart; j < Math.min(right+10,x+w-20); j += 28) {
      c.fillRect(j,y+10,16,2);
      c.fillStyle='#05091699';c.fillRect(j+9,y+18,4,3);
      c.fillStyle='rgba(255,255,255,0.18)';
    }
    if(i>0){
      c.fillStyle=['#102d42','#623955','#29204c','#275151'][stage];
      c.fillRect(left+3,y-6,Math.max(0,drawW-6),6);
      c.fillStyle=st.trim+'90';
      for(let xx=Math.max(x+20,Math.floor(left/80)*80);xx<right;xx+=80){
        if(xx<x+10||xx>x+w-10)continue;
        c.fillRect(xx,y-6,3,6);
      }
      // Underside brackets and beams: visible structure is actual collision.
      c.strokeStyle=st.trim+'66';c.lineWidth=2;
      const bracketX=x+w*.5;
      if(bracketX>=left&&bracketX<=right){
        c.beginPath();c.moveTo(bracketX-27,y+h);c.lineTo(bracketX,y+h+23);
        c.lineTo(bracketX+27,y+h);c.stroke();
      }
    } else {
      c.fillStyle='#0c1420dd';c.fillRect(left,y+h-7,drawW,9);
    }
  }
}

function drawElementFX(f, t) {
  const rem=f.r.element==='ice';
  const col=f.r.col;
  const x = f.x, y = f.y - 58;

  const guardOn = f.guard || f.shield > 0;
  f.guardGlow = Math.max(0, Math.min(1, f.guardGlow + (guardOn ? 0.14 : -0.10)));
  if (f.guardGlow > 0.01) {
    const g = f.guardGlow;
    const stScale = f.shield > 0 ? 1 : (0.55 + 0.45 * (f.guardHp / 100));
    c.save();
    c.translate(x, y);
    c.globalAlpha = g * (0.55 + 0.45 * stScale);
    c.scale((0.68 + 0.32 * g) * stScale, (0.68 + 0.32 * g) * stScale);
    c.strokeStyle = col; c.lineWidth = 2.6;
    for (let i = 0; i < 7; i++) {
      const a = i * (Math.PI / 6);
      c.save();
      c.translate(Math.cos(a) * 66, -Math.sin(a) * 72 + 24);
      c.rotate((i - 3) * 0.15);
      if (rem) {
        c.fillStyle = '#73D4F555';
        c.beginPath(); c.moveTo(-13, 24); c.lineTo(-16, -15); c.lineTo(0, -37 - Math.sin(t * 5 + i) * 4);
        c.lineTo(15, -13); c.lineTo(13, 24); c.closePath(); c.fill(); c.stroke();
      } else if(f.id===0) {
        c.fillStyle = i % 2 ? '#FFC4E9AA' : '#FFE4A9AA';
        c.beginPath(); c.arc(0,0,17,0,Math.PI*2);c.fill();c.stroke();
      } else if(f.r.element==='flame'||f.r.element==='blade'){
        c.fillStyle=col+'77';c.beginPath();c.moveTo(0,-37);c.lineTo(18,17);c.lineTo(-18,17);c.closePath();c.fill();c.stroke();
      } else if(f.r.element==='shadow'||f.r.element==='void') {
        c.fillStyle=col+'55';c.beginPath();c.ellipse(0,0,15,24,t*2+i,0,Math.PI*2);c.fill();c.stroke();
      } else {
        c.fillStyle=col+'55';c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.fill();c.stroke();
      }
      c.restore();
    }
    c.restore();
  }

  if (f.anim <= 0) return;
  const dur = f.kind===0&&window.AnimeRiftM1?window.AnimeRiftM1.duration(f):[0.30, 0.60, 0.68, 1.02][f.kind];
  const u = Math.max(0, Math.min(1, 1 - f.anim / dur));
  const fade = Math.sin(Math.PI * u);

  c.save();
  c.translate(x,y);
  if(f.kind>0 && f.aim) c.rotate(Math.atan2(f.aim.y,f.aim.x));
  else c.scale(f.face,1);
  c.strokeStyle = col; c.fillStyle = col; c.globalAlpha = fade * 0.9;
  if (f.kind === 0) {
    if(window.AnimeRiftM1)window.AnimeRiftM1.renderLegacy(c,f,u,t);
  } else if (f.kind === 1) {
    const r = 24 + u * 85;
    for (let i = 0; i < 6; i++) {
      const a = i * (Math.PI / 3) + t * 5.5;
      c.save(); c.translate(38 + Math.cos(a) * r * 0.42, Math.sin(a) * r * 0.42); c.rotate(a);
      c.beginPath();
      if(rem || f.r.element==='blade'){c.moveTo(0,-14);c.lineTo(7,0);c.lineTo(0,14);c.lineTo(-7,0);}
      else if(f.id===0){c.arc(-4,-3,5.5,Math.PI,0);c.arc(4,-3,5.5,Math.PI,0);c.lineTo(0,11);}
      else {c.moveTo(0,-11);c.lineTo(10,0);c.lineTo(0,11);c.lineTo(-10,0);}
      c.closePath(); c.fill(); c.restore();
    }
  } else if (f.kind === 2) {
    const r = 32 + u * 100; c.lineWidth = 4.5;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(22, 0, r + i * 14, 28 + i * 11, t * 4 + i, 0, Math.PI * 1.65); c.stroke(); }
  } else if (f.kind === 3) {
    const r = 45 + u * 165; c.lineWidth = 5;
    for (let i = 0; i < 12; i++) {
      const a = i * (Math.PI / 6) + t * 2.5;
      c.beginPath(); c.moveTo(Math.cos(a) * r * 0.38, Math.sin(a) * r * 0.38); c.lineTo(Math.cos(a) * r * 1.45, Math.sin(a) * r * 1.45); c.stroke();
    }
    c.beginPath(); c.arc(0, 0, r * 1.15, 0, Math.PI * 2); c.stroke();
  }
  c.restore();

  // Character-specific, directional animation layer. The sprite sheet now
  // contains the fighter, while these shapes carry detached magic/projectiles.
  // That separation prevents animation frames with no body from flashing.
  if(f.kind>0){
    const dir=f.aim||{x:f.face,y:0};
    const angle=Math.atan2(dir.y,dir.x);
    const eName=f.r.element;
    const count=cfg.quality==='low'?5:(f.kind===3?14:9);
    const reach=(f.kind===3?180:104)*u;
    c.save();c.translate(x,y);c.rotate(angle);
    c.globalAlpha=Math.max(0,Math.sin(Math.PI*u))*.84;
    c.globalCompositeOperation=cfg.quality==='low'?'source-over':'lighter';
    for(let i=0;i<count;i++){
      const a=t*2.5+i*6.28318/count;
      const px=42+reach*(.55+.28*Math.cos(a)),py=Math.sin(a*2.5+t*3)*(13+u*42);
      c.save();c.translate(px,py);c.rotate(a+t*.4);
      if(eName==='ice'){
        c.fillStyle=i%2?'#e4faff':'#8ddcf6';
        c.beginPath();c.moveTo(0,-17);c.lineTo(7,0);c.lineTo(0,17);c.lineTo(-7,0);c.closePath();c.fill();
      }else if(eName==='star'||f.id===0){
        c.fillStyle=i%2?'#ffe6a0':'#ff9bd7';
        c.beginPath();for(let k=0;k<10;k++){
          const ar=k*6.28318/10,rr=k%2?4:12;
          if(k===0)c.moveTo(Math.cos(ar)*rr,Math.sin(ar)*rr);
          else c.lineTo(Math.cos(ar)*rr,Math.sin(ar)*rr);
        }c.closePath();c.fill();
      }else if(eName==='sound'){
        c.strokeStyle=i%2?'#f3e8ff':f.r.col;c.lineWidth=2.7;
        c.beginPath();c.arc(0,0,8+i%3*5,0,Math.PI*1.6);c.stroke();
      }else if(eName==='flame'||eName==='bolt'){
        c.fillStyle=i%2?'#ffdf89':f.r.col;
        c.beginPath();c.moveTo(-8,12);c.lineTo(0,-21-i%3*4);c.lineTo(10,11);c.closePath();c.fill();
      }else if(eName==='shadow'||eName==='void'){
        c.strokeStyle=f.r.col;c.lineWidth=3.2;
        c.beginPath();c.ellipse(0,0,13,6,a,0,Math.PI*2);c.stroke();
      }else{
        c.strokeStyle=i%2?'#ffffff':f.r.col;c.lineWidth=2.3;
        c.beginPath();c.moveTo(-18,0);c.lineTo(18,0);c.moveTo(0,-9);c.lineTo(0,9);c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
}

function drawProjectiles(t) {
  for (const s of shots) {
    c.save(); c.translate(s.x, s.y);
    if (s.kind === 'ice') {
      c.rotate(Math.atan2(s.vy,s.vx));
      c.fillStyle = '#D9FBFF'; c.strokeStyle = '#83CAFF'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(24, 0); c.lineTo(2, -10); c.lineTo(-22, 0); c.lineTo(2, 10); c.closePath(); c.fill(); c.stroke();
    } else if (s.kind === 'star') {
      c.rotate(t * 9); c.fillStyle = '#FFE28A';
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const rr = i % 2 ? 7 : 16, a = i * Math.PI / 5;
        if (i === 0) c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      c.closePath(); c.fill();
    } else if(s.kind==='heart') {
      c.fillStyle='#F4A4C6';
      c.beginPath(); c.arc(-6, -4, 7, Math.PI, 0); c.arc(6, -4, 7, Math.PI, 0); c.lineTo(0, 14); c.closePath(); c.fill();
    } else {
      c.rotate(t*5.5);
      c.fillStyle=s.col || '#bb91ff';c.strokeStyle='#fff9';c.lineWidth=2;
      c.beginPath();c.arc(0,0,14,0,Math.PI*2);c.fill();c.stroke();
      c.beginPath();c.moveTo(-23,0);c.lineTo(23,0);c.moveTo(0,-23);c.lineTo(0,23);c.stroke();
    }
    c.restore();
  }
}

function pctColor(val) {
  if (val < 40) return '#F7F3FF';
  if (val < 80) return '#FFE28A';
  if (val < 120) return '#FF9642';
  return '#FF3562';
}

function drawSlantedRect(x, y, w, h, slant) {
  c.beginPath();
  c.moveTo(x + slant, y); c.lineTo(x + w + slant, y);
  c.lineTo(x + w, y + h); c.lineTo(x, y + h);
  c.closePath();
}

function drawHUD(now) {
  const t = now / 1000;

  // Classic Duel Neon gauge: original state, redesigned canvas renderer.
  if(window.v49DrawTopHud)window.v49DrawTopHud(now);

  // === CENTER CLOCK HEXAGON (OPTIONAL IN CONFIG, ∞ IN TRAINING) ===
  if (cfg.timerOn || gameMode === 'training') {
    c.save();
    c.translate(640, 46);
    c.beginPath();
    c.moveTo(-36, -24); c.lineTo(36, -24); c.lineTo(44, 0); c.lineTo(36, 24); c.lineTo(-36, 24); c.lineTo(-44, 0);
    c.closePath();
    c.fillStyle = 'rgba(13,16,32,0.92)'; c.fill();
    c.strokeStyle = '#8755E8'; c.lineWidth = 2.2; c.stroke();
    c.textAlign = 'center';
    c.fillStyle = (gameMode !== 'training' && clock <= 15) ? '#FF4D79' : '#F7F3FF';
    c.font = 'italic 900 28px system-ui';
    c.fillText(gameMode === 'training' ? '∞' : String(Math.max(0, Math.ceil(clock))), 0, 10);
    c.restore();
  }

  // === FIGHT START BANNER ===
  if (fightBanner > 0) {
    c.save();
    c.globalAlpha = Math.min(1, fightBanner * 1.8);
    c.textAlign = 'center';
    c.font = 'italic 900 76px system-ui';
    c.strokeStyle = '#0D1020'; c.lineWidth = 10;
    c.strokeText('¡COMBATE!', 640, 340);
    c.fillStyle = '#FFE28A';
    c.fillText('¡COMBATE!', 640, 340);
    c.restore();
  }

  // === PERFECT PARRY BANNER ===
  if (parryBanner) {
    const a = Math.min(1, (parryBanner.t / parryBanner.maxT) * 2.2);
    c.save();
    c.globalAlpha = a;
    c.fillStyle = 'rgba(13,16,32,0.88)';
    drawSlantedRect(440, 108, 400, 34, 12); c.fill();
    c.strokeStyle = '#FFE28A'; c.lineWidth = 2; c.stroke();
    c.textAlign = 'center';
    c.fillStyle = '#FFE28A'; c.font = 'italic 900 20px system-ui';
    c.fillText('✦ ' + parryBanner.text + ' ✦', 640, 132);
    c.restore();
  }

  // === RIFT BREAK CALLOUT ===
  if (p.launch > 0 || e.launch > 0) {
    c.save();
    c.textAlign = 'center';
    c.font = 'italic 900 38px system-ui';
    c.strokeStyle = '#0D1020'; c.lineWidth = 7;
    c.strokeText('⚡ RIFT BREAK! ⚡', 640, 160);
    c.fillStyle = '#FFE28A';
    c.fillText('⚡ RIFT BREAK! ⚡', 640, 160);
    c.restore();
  }

  // === OFF-SCREEN FIGHTER INDICATORS (TOP / LEFT / RIGHT) ===
  for (const f of [p, e]) {
    if (f.hp <= 0) continue;
    const screenX=640+(f.x-camX)*camZoom;
    const screenY=360+(f.y-camY)*camZoom;
    const offTop = screenY < 60, offL = screenX < 18, offR = screenX > 1262;
    if (offTop || offL || offR) {
      const ix = offL ? 28 : (offR ? 1252 : Math.max(48, Math.min(1232, screenX)));
      const iy = offTop ? 98 : Math.max(115, Math.min(640, screenY - 50));
      const sym = offTop ? '▲' : (offL ? '◀' : '▶');
      c.save();
      c.fillStyle = '#0D1020EE'; c.strokeStyle = f.r.col; c.lineWidth = 2.5;
      c.beginPath(); c.arc(ix, iy, 19, 0, Math.PI * 2); c.fill(); c.stroke();
      c.fillStyle = f.r.col; c.font = '900 15px system-ui'; c.textAlign = 'center';
      c.fillText(sym, ix, iy + 5);
      c.restore();
    }
  }

  // === OPTIONAL FPS COUNTER ===
  if (cfg.showFps) {
    c.save();
    c.fillStyle = 'rgba(13,16,32,0.82)';
    c.fillRect(12, 686, 86, 22);
    c.fillStyle = fpsDisplay >= 50 ? '#7FF5BE' : '#FFE28A';
    c.font = '900 12px monospace';
    c.fillText(fpsDisplay + ' FPS', 22, 701);
    c.restore();
  }
}

function draw(now) {
  const t = now / 1000;
  c.clearRect(0, 0, 1280, 720);
  drawArena(t);

  c.save();
  const sx = (Math.random() - 0.5) * shake;
  const sy = (Math.random() - 0.5) * shake;
  c.translate(640 + sx, 360 + sy);
  c.scale(camZoom, camZoom);
  c.translate(-camX, -camY);

  drawPlatforms();
  v28DrawTrain(t);
  v28WorldEffects(t);

  for (const pl of pillars) {
    const u = 1 - pl.t / pl.maxT;
    const fi = Math.min(fxIce.length - 1, Math.floor(u * fxIce.length * 1.35));
    const fr = fxIce[fi], im = fr && fr[0];
    c.save();
    c.globalAlpha = Math.min(1, (pl.t / pl.maxT) * 2.2);
    c.imageSmoothingEnabled = false;
    if (im && im.complete && im.naturalWidth) {
      const sc = pl.scale || 0.82;
      const w = fr[2] * sc, h = fr[3] * sc;
      c.drawImage(im, pl.x - w * fr[1], pl.y - h + 6, w, h);
    }
    c.restore();
  }

  for (const f of [p, e]) drawGroundShadow(f);
  for (const f of [p, e]) {
    drawSprite(c, f, f.x, f.y, 3.15, t);
    drawElementFX(f, t);
  }
  drawProjectiles(t);

  for (const rg of rings) {
    const u = 1 - rg.t / rg.maxT;
    c.save();
    c.globalAlpha = (1 - u) * 0.85;
    c.strokeStyle = rg.col; c.lineWidth = 4 * (1 - u) + 1;
    c.beginPath(); c.arc(rg.x, rg.y, rg.r0 + (rg.r1 - rg.r0) * u, 0, Math.PI * 2); c.stroke();
    c.restore();
  }

  for (const pt of particles) {
    c.save();
    c.globalAlpha = Math.min(1, pt.t * 3.5);
    c.fillStyle = pt.col;
    if (pt.shape === 'star') { c.translate(pt.x, pt.y); c.rotate(pt.t * 8); c.fillRect(-pt.sz * 0.5, -pt.sz * 0.5, pt.sz, pt.sz); }
    else c.fillRect(pt.x, pt.y, pt.sz, pt.sz);
    c.restore();
  }

  for (const pp of popups) {
    c.save();
    c.globalAlpha = Math.min(1, (pp.t / pp.maxT) * 1.6);
    c.font = `italic 900 ${pp.size}px system-ui`;
    c.textAlign = 'center';
    c.strokeStyle = '#0D1020'; c.lineWidth = 4;
    c.strokeText(pp.text, pp.x, pp.y);
    c.fillStyle = pp.col;
    c.fillText(pp.text, pp.x, pp.y);
    c.restore();
  }
  c.restore();

  if (screenFlash > 0) {
    c.fillStyle = `rgba(247,243,255,${(screenFlash * 0.48).toFixed(2)})`;
    c.fillRect(0, 0, 1280, 720);
  }

  drawHUD(now);
  const ultActor=p?.anim>.26&&p.kind===3?p:(e?.anim>.26&&e.kind===3?e:null);
  if(ultActor&&!cfg.reduceFlash){
    const fraction=ultActor.anim/1.02;
    const alpha=Math.min(.86,Math.sin(Math.PI*(1-fraction))*.85);
    c.save();c.globalAlpha=alpha;
    c.fillStyle='#050710';c.fillRect(0,0,1280,46);c.fillRect(0,674,1280,46);
    c.fillStyle=ultActor.r.col;c.fillRect(0,43,1280,3);c.fillRect(0,673,1280,3);
    c.font='italic 1000 26px system-ui';c.textAlign='center';
    c.fillStyle='#ffedf8';c.fillText(ultActor.r.moves[2].toUpperCase()+'   //   ULTIMATE',640,32);
    c.restore();
  }
}

// Throttled touch button updates (only mutates DOM when percentage changes >=2% or state flips)
const touchCache = {};
const touchBtnRefs = {
  one: document.querySelector('#touch [data-k=one]'),
  two: document.querySelector('#touch [data-k=two]'),
  ult: document.querySelector('#touch [data-k=ult]'),
  dash: document.querySelector('#touch [data-k=dash]'),
  block: document.querySelector('#touch [data-k=block]')
};
function setTouchBtn(k, pct, cool, label, ultReady) {
  const b = touchBtnRefs[k];
  if (!b) return;
  const rPct = Math.round(pct);
  const sig = `${rPct}|${cool?1:0}|${label}|${ultReady?1:0}`;
  if (touchCache[k] === sig) return;
  touchCache[k] = sig;
  b.style.setProperty('--ready', rPct + '%');
  b.classList.toggle('cool', cool);
  if (k === 'ult') b.classList.toggle('ultReady', !!ultReady);
  if (label !== null) b.querySelector('small').textContent = label;
}

function updateButtons() {
  const v1 = Math.max(0, Math.min(1, 1 - p.cd[1] / 3.2));
  const v2 = Math.max(0, Math.min(1, 1 - p.cd[2] / 4.8));
  const vu = Math.max(0, Math.min(1, p.energy / 100));
  const vd = Math.max(0, Math.min(1, 1 - p.dashCd / 0.55));
  setTouchBtn('one', v1 * 100, v1 < 0.99, v1 >= 0.99 ? 'PODER 1' : p.cd[1].toFixed(1) + 's', false);
  setTouchBtn('two', v2 * 100, v2 < 0.99, v2 >= 0.99 ? 'PODER 2' : p.cd[2].toFixed(1) + 's', false);
  setTouchBtn('ult', vu * 100, vu < 0.99, vu >= 1 ? 'LISTA' : Math.round(p.energy) + '%', vu >= 1);
  setTouchBtn('dash', vd * 100, vd < 0.99, null, false);
  setTouchBtn('block', Math.max(0, p.guardHp), p.guardLock > 0, null, false);
}

// ============================================================
// V31 ASSETS / no network required //
const V31_PREBAKED_SPRITES=true;
const V28_ASSET_DATA={"stages":["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"]};
const V29_TRAIN_ASSET="[asset redacted]";
const V30_LAYER_ASSETS=[null,"[asset redacted]","[asset redacted]","[asset redacted]"];
const V30_HERO_ASSET="[asset redacted]";
const V30_PODIUM_ASSET="[asset redacted]";
// ANIME RIFT V30 — painted platform sprites matched to physical collision.
// V28_ASSET_DATA is embedded by the build step; no network required.
const v28StageArt = V28_ASSET_DATA.stages.map(src=>{
  if(!src)return null;
  const im=new Image();im.decoding='async';im.src=src;
  im.onload=()=>{if(curScreen==='stage')renderStageScreen();};
  return im;
});
// Asset silhouettes are separated from their original illustration. In all
// three arenas the old *static* islands were inpainted out, so physical moving
// platforms do not create doubles or a ghost island underneath.
const v30StagePlatformArt=V30_LAYER_ASSETS.map(src=>{
  if(!src)return null;
  const im=new Image();im.decoding='async';im.src=src;return im;
});
const v30MenuHeroes=new Image();v30MenuHeroes.decoding='async';v30MenuHeroes.src=V30_HERO_ASSET;
const v30MenuPodium=new Image();v30MenuPodium.decoding='async';v30MenuPodium.src=V30_PODIUM_ASSET;
// Tight source-image crops. One exact illustrated floating island per physics
// object; later world routes reuse a thematically consistent silhouette.
const v30PlatformCrops=[null,
  [[214,511,208,91],[351,403,175,71],[681,251,238,67],
   [1073,403,175,70],[1183,511,202,90]],
  [[131,396,441,112],[549,260,567,133],[1091,396,440,111]],
  [[341,412,253,84],[668,210,263,86],[1009,413,251,83]]
];
const v28BasePlats=stages.map(s=>s.plats.map(plat=>plat.slice()));
const v28PlatformDelta=stages.map(s=>s.plats.map(()=>({dx:0,dy:0})));
const v28Motions=[
  {2:[0,40,1.17],3:[75,17,.72],5:[105,38,.68],8:[-58,28,.9]},
  {2:[48,24,.83],3:[65,16,.48],5:[95,29,.54],7:[-90,31,.63]},
  {1:[50,46,.88],3:[75,43,.52],4:[80,24,.83],7:[-90,65,.7],9:[68,45,.59]},
  {2:[40,32,.91],3:[65,21,.56],5:[90,60,.54],7:[-65,27,.82]}
];
// Extra routes are actual one-way platform geometry and camera-cull normally.
for(let k=0;k<stages.length;k++){
  const more=k===0?[[1020,250,200],[2210,260,210]]:
    k===1?[[920,245,210],[2480,245,210]]:
    k===2?[[1100,210,210],[2400,220,240]]:[[1050,230,240],[2630,255,225]];
  for(const plat of more){stages[k].plats.push(plat.slice());v28BasePlats[k].push(plat.slice());v28PlatformDelta[k].push({dx:0,dy:0});}
}
// No artificial foreground tram or tram-shaped collision platform. The exact
// purple train from the painted background now travels along its OWN track.
const v28TrainIndex=-1;
const v29PaintedTrain=new Image();
v29PaintedTrain.decoding='async';
v29PaintedTrain.src=V29_TRAIN_ASSET;

function v28PlatformOn(index,t=performance.now()/1000){
  // Bridges telegraph their collapse; they never vanish without warning.
  if(stage!==1 || (index!==3&&index!==7))return true;
  const phase=(t+index*1.07)%17;
  return !(phase>13.2&&phase<15.2);
}
function v28WorldMotion(dt,now){
  const t=now/1000,plats=stages[stage].plats,base=v28BasePlats[stage],delta=v28PlatformDelta[stage];
  const defs=v28Motions[stage];
  for(let i=0;i<plats.length;i++){
    const prevX=plats[i][0],prevY=plats[i][1],src=base[i];
    if(stage===0&&i===v28TrainIndex){
      const lane=(((t*168)%(WORLD_WIDTH+1000))+(WORLD_WIDTH+1000))%(WORLD_WIDTH+1000);
      plats[i][0]=-500+lane;plats[i][1]=438;
    }else if(defs[i]){
      const [ampX,ampY,spd]=defs[i];
      plats[i][0]=src[0]+Math.sin(t*spd+i*1.2)*ampX;
      plats[i][1]=src[1]+Math.sin(t*spd*.79+i*1.46)*ampY;
    }
    const dx=plats[i][0]-prevX,dy=plats[i][1]-prevY;
    delta[i]={dx:Math.abs(dx)<50?dx:0,dy:Math.abs(dy)<30?dy:0};
  }
  // Lightning has a readable 1s ground marker, then an avoidable strike.
  if(stage===0){
    const cycle=Math.floor((now-matchStartMs)/9800),phase=(now-matchStartMs)/1000%9.8;
    if(cycle!==v28Lightning.cycle){
      v28Lightning.cycle=cycle;v28Lightning.x=Math.max(165,Math.min(WORLD_WIDTH-165,Math.round(((p?.x||600)+(e?.x||900))/320)*160));
      v28Lightning.applied=false;
    }
    v28Lightning.phase=phase;
    if(phase>=8.55&&phase<8.83&&!v28Lightning.applied){
      v28Lightning.applied=true;
      for(const f of [p,e])if(f&&Math.abs(f.x-v28Lightning.x)<70&&f.y>400&&f.invuln<=0){
        f.hp=Math.max(0,f.hp-9);f.pct+=12;f.vy=-290;f.stun=.15;
        addPopup(f.x,f.y-120,'⚡ -9','#ffe3b3',20);
        addRing(f.x,f.y-52,'#f7e6ff',12,90,.3);
      }
      addShake(7);playSfx('heavy');
    }
  }
}
const v28Lightning={cycle:-1,x:700,phase:0,applied:false};
function v28AfterPhysics(dt){
  if(stage===1){
    // Light wind changes air steering, never ground movement.
    const breeze=Math.sin(performance.now()*.00041)*32;
    for(const f of [p,e])if(f&&!f.grounded)f.vx+=breeze*dt;
  }
  if(stage===2){
    const portals=[{x:525,to:3010},{x:3010,to:525}];
    for(const f of [p,e]){
      if(!f)continue;
      f.portalCd=Math.max(0,(f.portalCd||0)-dt);
      if(f.portalCd>0)continue;
      const gate=portals.find(g=>Math.abs(f.x-g.x)<40&&f.y>390&&f.y<640);
      if(gate){f.x=gate.to;f.y=Math.min(540,f.y);f.portalCd=2.1;
        addRing(f.x,f.y-60,'#bd79ff',25,115,.4);burst(f.x,f.y-70,'#bc7aff',18,260,'star');}
    }
  }
}
function v28DrawTrain(){/* Rendered inside the painted backdrop for proper layer order. */}
function v29AnimatePaintedScene(im,t,dx,dy,scale){
  // Image pixel coordinates: every overlay is taken from the exact reference
  // painting. The camera pans the whole scene without rescaling its features.
  if(stage===0){
    if(v29PaintedTrain.complete&&v29PaintedTrain.naturalWidth){
      const shift=((t*55+570)%1600)-570;
      c.save();c.beginPath();
      c.rect(dx+190*scale,dy+310*scale,1260*scale,190*scale);c.clip();
      // 910x160 crop originally located at image x290, y315.
      c.drawImage(v29PaintedTrain,dx+(290+shift)*scale,dy+315*scale,910*scale,160*scale);
      c.restore();
    }
    // Tiny changing reflections in the enormous city billboards.
    if(cfg.quality==='high'){
      c.save();c.globalCompositeOperation='screen';
      c.globalAlpha=.035+.025*Math.sin(t*6.7);c.fillStyle='#3ecfff';
      c.fillRect(dx+200*scale,dy+65*scale,130*scale,125*scale);
      c.restore();
    }
    return;
  }
  // Waterfalls and pools move *within* the original watercolor environment.
  // A displaced, cropped portion of the art creates the water motion, instead
  // of a pasted-on new sprite or blue rectangle.
  if(stage===1||stage===3){
    const falls=stage===1?
      [[275,340,48,160],[1005,188,33,140],[1180,185,48,124],[1420,175,34,120],[1105,545,44,126]]:
      [[446,384,45,138],[535,344,64,156],[594,508,66,132],
       [806,442,57,165],[880,492,44,142]];
    const qualityFactor=cfg.quality==='low'?1:falls.length;
    for(let i=0;i<qualityFactor;i++){
      const [sx,sy,sw,sh]=falls[i];
      c.save();c.beginPath();c.rect(dx+sx*scale,dy+sy*scale,sw*scale,sh*scale);c.clip();
      c.globalAlpha=.22+.11*Math.sin(t*2.8+i*1.7);
      const roll=(t*(21+i*3))%18;
      c.drawImage(im,sx,sy+roll,sw,sh-20,dx+sx*scale,dy+sy*scale,sw*scale,(sh-20)*scale);
      c.restore();
    }
  }
  if(stage===2&&cfg.quality!=='low'){
    // The illustrated portals shimmer, without drawing a second portal.
    c.save();c.globalCompositeOperation='screen';
    for(const [x,y] of [[170,300],[1495,305]]){
      c.strokeStyle='#aaffff';c.globalAlpha=.065+.055*Math.sin(t*4+x);
      c.lineWidth=8;c.beginPath();c.ellipse(dx+x*scale,dy+y*scale,70*scale,175*scale,
        Math.sin(t*.35)*.09,0,Math.PI*2);c.stroke();
    }
    c.restore();
  }
}
function v28WorldEffects(t){
  c.save();
  if(stage===0){
    const phase=v28Lightning.phase,x=v28Lightning.x;
    if(phase>=7.45&&phase<8.83){
      const striking=phase>=8.55;
      c.strokeStyle=striking?'#fff':'#ffe18e';c.lineWidth=striking?7:3;
      c.globalAlpha=striking?1:(.4+.3*Math.sin(t*20));
      c.beginPath();c.ellipse(x,568,76,13,0,0,Math.PI*2);c.stroke();
      if(striking){
        c.shadowBlur=35;c.shadowColor='#c8a0ff';c.beginPath();
        c.moveTo(x-30,-700);
        for(let i=0;i<=13;i++)c.lineTo(x+Math.sin(i*3.1)*22,-620+i*92);
        c.stroke();
      }
    }
  }else if(stage===1){
    for(const i of [3,7]){
      const [x,y,w]=stages[stage].plats[i],phase=(t+i*1.07)%17;
      if(phase>12.1&&phase<15.2){c.strokeStyle='#ffe1ac';c.lineWidth=3;c.globalAlpha=.6+.4*Math.sin(t*22);c.strokeRect(x,y-5,w,6);}
    }
  }else if(stage===2){
    for(const x of [525,3010]){
      c.save();c.translate(x,556);c.rotate(Math.sin(t*.7)*.07);
      for(let k=0;k<2;k++){c.strokeStyle=k?'#6af7ff':'#c974ff';c.lineWidth=2;
        c.globalAlpha=.52+.12*Math.sin(t*3+k);
        c.beginPath();c.ellipse(0,0,25+k*12,5+k*3,0,0,Math.PI*2);c.stroke();}
      c.restore();
    }
  }else{
    for(let i=0;i<5;i++){const x=330+i*660,y=460+Math.sin(t*.9+i)*8;c.fillStyle='#89f8ffd0';c.beginPath();c.arc(x,y,3+Math.sin(t*2+i)*2,0,Math.PI*2);c.fill();}
  }
  c.restore();
}

const v28OldDrawArena=drawArena;
drawArena=function(t){
  const im=v28StageArt[stage];
  if(!im||!im.complete||!im.naturalWidth){v28OldDrawArena(t);return;}
  const low=cfg.quality==='low';
  // Source artwork keeps its 16:9 ratio. Overscan allows parallax without stretching.
  const scale=Math.max(1280/im.naturalWidth,720/im.naturalHeight)*(low?1.02:1.085);
  const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
  const maxX=Math.max(0,dw-1280),maxY=Math.max(0,dh-720);
  const parallax=Math.max(0,Math.min(1,(camX-640)/(WORLD_WIDTH-1280)));
  const dx=-maxX*(.28+parallax*.47),dy=-maxY*.5;
  c.drawImage(im,dx,dy,dw,dh);
  v29AnimatePaintedScene(im,t,dx,dy,scale);
  c.fillStyle='rgba(5,7,24,.19)';c.fillRect(0,0,1280,720);
  if(stage===0){
    const n=low?30:cfg.quality==='high'?145:75;
    c.strokeStyle='#b6b6ff7a';c.lineWidth=low?.8:1.15;c.beginPath();
    for(let i=0;i<n;i++){
      const x=((i*173+t*(230+i%7*12))%1340)-30,y=((i*139+t*(350+i%8*15))%770)-30;
      c.moveTo(x,y);c.lineTo(x-9,y+27);
    }c.stroke();
    if(v28Lightning.phase>8.55&&v28Lightning.phase<8.82){c.fillStyle='#e8e2ff73';c.fillRect(0,0,1280,720);}
  }else if(!low&&cfg.particles){
    const count=cfg.quality==='high'?42:19;
    for(let i=0;i<count;i++){
      const x=((i*177+t*(stage===1?30:14+i%3*9))%1320)-20;
      const y=((i*87+t*(stage===1?26:13))%770)-20;
      c.fillStyle=stage===1?'#ffb9ecba':stage===2?'#c6a5ffee':'#fff6b3a9';
      if(stage===1){c.save();c.translate(x,y);c.rotate(t*1.4+i);c.fillRect(-4,-2,8,4);c.restore();}
      else c.fillRect(x,y,2+(i%3),2+(i%3));
    }
  }
};
const v28OldSnapshot=renderStageSnapshot;
renderStageSnapshot=function(canvas,idx,pan=0){
  const im=v28StageArt[idx];
  if(!im||!im.complete||!im.naturalWidth){v28OldSnapshot(canvas,idx,pan);return;}
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  const scale=Math.max(w/im.naturalWidth,h/im.naturalHeight);
  ctx.drawImage(im,(w-im.naturalWidth*scale)/2,(h-im.naturalHeight*scale)/2,im.naturalWidth*scale,im.naturalHeight*scale);
  const islands=v30StagePlatformArt[idx];
  if(islands?.naturalWidth){
    ctx.drawImage(islands,(w-im.naturalWidth*scale)/2,(h-im.naturalHeight*scale)/2,
      im.naturalWidth*scale,im.naturalHeight*scale);
  }
  ctx.fillStyle='#0d0c2b22';ctx.fillRect(0,0,w,h);
};

function v28ValidateSprites(){
  // The source JPEG sheets contain VFX-only frames. Reject low-silhouette cells
  // before a fighter can visibly turn into a floating effect or half a body.
  for(let id=2;id<frames.length;id++){
    const set=frames[id];if(!set?.idle?.length)continue;
    const img=set.idle[0][0];
    const audit=()=>{
      if(img.dataset?.v28Audited || !img.naturalWidth)return;
      try{
        const cv=document.createElement('canvas');cv.width=img.naturalWidth;cv.height=img.naturalHeight;
        const ctx=cv.getContext('2d',{willReadFrequently:true});ctx.drawImage(img,0,0);
        const all=ctx.getImageData(0,0,cv.width,cv.height).data;
        function score(fr){let opaque=0,core=0;
          const sx=fr[4],sy=fr[5],ww=fr[6],hh=fr[7];
          for(let y=10;y<hh-8;y+=2)for(let x=15;x<ww-15;x+=2){
            const a=all[((sy+y)*cv.width+sx+x)*4+3];
            if(a>45){opaque++;if(x>33&&x<103&&y>28&&y<128)core++;}
          }return {opaque,core};
        }
        const base=score(set.idle[0]);
        for(const state of ['walk','jump','attack','one','two','ult','guard','combat_idle']){
          const seq=set[state];if(!seq)continue;
          const reliable=seq.find(fr=>{const s=score(fr);return s.opaque>base.opaque*.47&&s.core>base.core*.43;})||set.idle[0];
          for(let k=0;k<seq.length;k++){const s=score(seq[k]);
            if(s.opaque<base.opaque*.43||s.core<base.core*.39)seq[k]=reliable;
          }
        }
        if(img.dataset)img.dataset.v28Audited='1';
      }catch(err){/* Canvas body fallback remains the verified idle frame. */}
    };
    // Spread atlas sanitation over idle time on mobile so 24 decoded sheets do
    // not stall the menu animation for several frames in one long task.
    const scheduleAudit=()=>{
      if(typeof requestIdleCallback==='function')requestIdleCallback(audit,{timeout:1800+id*40});
      else setTimeout(audit,30+id*18);
    };
    if(img.complete&&img.naturalWidth)scheduleAudit();
    else img.addEventListener('load',scheduleAudit,{once:true});
  }
}
// Superseded by a bounded-memory, per-cell validator below. The previous pass
// decoded *entire* sprite atlases into RGBA buffers and stalled weaker phones.

/* V28.1: match physical collision ledges to the painted stages. The old
   generic rectangular slabs created black bands across the artwork. */
const v281PlatformColors=[
  {top:'#83e7fa',face:'#293e65',shade:'#111b37',edge:'#ef83f1',moss:'#62dcfb'},
  {top:'#e2c9c3',face:'#5f4c65',shade:'#2d273c',edge:'#f5cba4',moss:'#a7ca8a'},
  {top:'#c4a4f9',face:'#513876',shade:'#251b46',edge:'#dc6fff',moss:'#a97eff'},
  {top:'#f9debe',face:'#8f827d',shade:'#4b5168',edge:'#86eaf4',moss:'#8ccda9'}
];
function v281DrawLedge(i,x,y,w,left,right,t){
  const k=stage,pal=v281PlatformColors[k],ground=i===0;
  const drawW=right-left;if(drawW<=0)return;
  c.save();
  if(ground){
    // The illustrated floor is visible beneath combatants: just a thin,
    // weathered contact edge instead of a 38-pixel floating black bar.
    c.fillStyle=k===1?'#6b3a42a0':k===3?'#52625b96':k===2?'#573682a2':'#2238569c';
    c.fillRect(left,y,drawW,9);
    c.fillStyle=pal.top+'d0';c.fillRect(left,y,drawW,2);
    c.fillStyle=pal.shade+'66';c.fillRect(left,y+9,drawW,3);
    const step=k===0?56:44;
    if(cfg.quality!=='low')for(let u=Math.ceil(left/step)*step;u<right;u+=step){
      c.fillStyle=pal.edge+'6b';c.fillRect(u+2,y+4,16,1);
    }
    c.restore();return;
  }
  const h=k===0?18:(k===1?28:k===2?30:24);
  if(cfg.quality==='high'){c.shadowColor=pal.edge+'66';c.shadowBlur=k===2?12:6;}
  // Underbody: irregular rock or carved stone, not a uniform gray bar.
  c.beginPath();c.moveTo(left,y+2);c.lineTo(right,y+2);c.lineTo(right-5,y+8);
  const block=k===0?24:19;
  for(let px=right-5;px>=left;px-=block){
    const seed=Math.abs(Math.floor(px/23)+i*13+k*31);
    const deep=h*(.56+(seed%7)/20);
    c.lineTo(Math.max(left,px-block*.28),y+deep);
    c.lineTo(Math.max(left,px-block*.71),y+deep+((seed%3)-1)*4);
  }
  c.closePath();
  const grad=c.createLinearGradient(0,y,0,y+h+8);
  grad.addColorStop(0,pal.face);grad.addColorStop(1,pal.shade);
  c.fillStyle=grad;c.fill();c.shadowBlur=0;
  // Walkable surface; soft bevel and inset seams.
  c.fillStyle=pal.top;
  c.beginPath();c.moveTo(left+3,y-2);c.lineTo(right-3,y-2);
  c.lineTo(right,y+6);c.lineTo(left,y+6);c.closePath();c.fill();
  c.fillStyle=pal.face;c.fillRect(left+6,y+4,Math.max(0,drawW-12),4);
  c.fillStyle=pal.edge+'c5';c.fillRect(left+5,y-3,Math.max(0,drawW-10),2);
  const count=cfg.quality==='low'?28:17;
  for(let u=Math.floor(left/count)*count;u<right;u+=count){
    const seed=Math.abs(Math.floor(u/17)+i*7+k*19);
    if(u<x+8||u>x+w-9)continue;
    if(k===0){
      c.fillStyle='#d4eaff90';c.fillRect(u,y+3,3,2);
      c.fillStyle='#51ddff88';c.fillRect(u+9,y+11,11,1);
      if(cfg.quality==='high'){c.fillStyle='#ef73eaaa';c.fillRect(u+14,y+h-3,3,2);}
    }else if(k===1){
      c.strokeStyle='#3c354a77';c.lineWidth=1;c.beginPath();c.moveTo(u,y+5);c.lineTo(u-4,y+12);c.stroke();
      c.fillStyle=seed%3?'#7f9e76':'#c5a1b0';c.fillRect(u,y-3,12,2);
      if(seed%5===0&&cfg.quality!=='low'){
        c.fillStyle='#f9b8cf';c.fillRect(u+4,y-8,3,3);
      }
    }else if(k===2){
      c.fillStyle='#a879f6a8';c.fillRect(u+7,y+12,8,2);
      if(seed%4===0){c.fillStyle='#e3a4ff';c.fillRect(u+6,y+5,3,3);}
    }else{
      c.fillStyle='#e4f2e2';c.fillRect(u,y+2,14,2);
      c.fillStyle='#89c3b0a0';c.fillRect(u+3,y+12,7,2);
      if(seed%4===0){c.fillStyle='#e48db4';c.fillRect(u,y-5,3,3);}
    }
  }
  if(k===2&&cfg.quality!=='low'){
    // Suspended islands illuminate from below in El Vacío.
    c.globalAlpha=.25+.13*Math.sin(t*3+i);c.fillStyle=pal.edge;
    c.beginPath();c.ellipse(x+w*.5,y+h+7,w*.25,5,0,0,Math.PI*2);c.fill();
  }
  c.restore();
}
function v30DrawIllustratedPlatform(i,x,y,w){
  const art=v30StagePlatformArt[stage],list=v30PlatformCrops[stage];
  if(!art?.naturalWidth||!list){
    // Waiting for decode: an unobtrusive walkable contact indicator.
    c.save();c.fillStyle='#d5bdf3a0';c.fillRect(x,y,w,2);c.restore();return;
  }
  const box=list[(i-1)%list.length];
  const [sx,sy,sw,sh]=box;
  const visualH=sh*w/sw;
  c.save();
  c.imageSmoothingEnabled=true;
  if(cfg.quality==='high'){
    c.shadowBlur=stage===3?11:7;
    c.shadowColor=stage===3?'#2ceaff90':'#cb65ff70';
  }
  // Both the art and its top surface are at exactly the platform's collision
  // x/y. Physics moves these positions and carries the fighter with them.
  c.drawImage(art,sx,sy,sw,sh,x,y-3,w,visualH);
  c.restore();
}
drawPlatforms=function(){
  const st=stages[stage],t=performance.now()/1000;
  for(let i=0;i<st.plats.length;i++){
    if((stage===0&&i===v28TrainIndex)||!v28PlatformOn(i,t))continue;
    const [x,y,w]=st.plats[i],left=Math.max(x,camX-870),right=Math.min(x+w,camX+870);
    if(right<=left)continue;
    if(stage===0){v281DrawLedge(i,x,y,w,left,right,t);continue;}
    // The physical ground coincides with the illustrated floor. Never draw a
    // giant dark bar across its detailed stone/wood surface.
    if(i===0)continue;
    v30DrawIllustratedPlatform(i,x,y,w);
  }
};

// ==============================================================
// V29 / Sprite integrity. Scan one 128-ish pixel cell at a time, replacing
// incomplete action frames with the nearest valid pose IN THE SAME ACTION.
// ==============================================================
const v29VisualScale=Array.from({length:roster.length},(_,id)=>id===1?.84:1);
const v29Audited=new Set();
function v29AuditFighter(id){
  const set=frames[id],seq=set?.idle;
  if(!seq?.length||v29Audited.has(id))return;
  const image=seq[0]?.[0];
  if(!image?.naturalWidth)return;
  const cv=document.createElement('canvas');
  const ctx=cv.getContext('2d',{willReadFrequently:true});
  if(!ctx)return;
  const scores=new Map();
  function inspect(fr){
    if(!fr||!fr[0]?.naturalWidth)return {n:0,core:0,head:0,feet:0,height:0};
    const key=[fr[4]||0,fr[5]||0,fr[6]||fr[2],fr[7]||fr[3]].join('/');
    if(scores.has(key))return scores.get(key);
    const w=fr[6]||fr[2],h=fr[7]||fr[3];
    cv.width=w;cv.height=h;ctx.clearRect(0,0,w,h);
    try{
      if(fr.length>=8)ctx.drawImage(fr[0],fr[4],fr[5],w,h,0,0,w,h);
      else ctx.drawImage(fr[0],0,0,w,h);
      const px=ctx.getImageData(0,0,w,h).data;
      let n=0,core=0,head=0,feet=0,minY=h,maxY=0;
      for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){
        const a=px[(y*w+x)*4+3];if(a<95)continue;
        n++;minY=Math.min(minY,y);maxY=Math.max(maxY,y);
        if(x>w*.30&&x<w*.70&&y>h*.18&&y<h*.75)core++;
        if(y<h*.45)head++;
        if(y>h*.65)feet++;
      }
      const s={n,core,head,feet,height:Math.max(0,maxY-minY),h};
      scores.set(key,s);return s;
    }catch(err){return {n:0,core:0,head:0,feet:0,height:0,h};}
  }
  // Pick a genuinely complete idle frame; a default index-0 frame can itself
  // be a disembodied head in some community-contributed sprite sheets.
  const idleScores=seq.map(inspect);
  const primary=idleScores.map((s,i)=>({s,i,quality:s.core*2.2+s.head*.6+s.feet*.65+s.height*.45}))
    .sort((a,b)=>b.quality-a.quality)[0];
  if(!primary?.s.n)return;
  const standard=primary.s;
  const good=(s,state)=>{
    const limbRatio=['walk','idle','combat_idle','guard'].includes(state)?.20:.09;
    return s.n>standard.n*(state==='walk'?.32:.37)&&
      s.core>standard.core*.34&&s.head>standard.head*.23&&
      s.feet>standard.feet*limbRatio&&
      s.height>standard.height*(state==='guard'?.43:.50);
  };
  const fallback=seq[primary.i];
  for(const state of ['idle','combat_idle','walk','jump','attack','one','two','ult','guard','hurt']){
    const strip=set[state];if(!strip?.length)continue;
    const valid=strip.map(fr=>good(inspect(fr),state));
    if(!valid.some(Boolean)){
      for(let i=0;i<strip.length;i++)strip[i]=seq[(primary.i+i%seq.length)%seq.length]||fallback;
      continue;
    }
    for(let i=0;i<strip.length;i++)if(!valid[i]){
      let nearest=-1,dist=1e6;
      for(let j=0;j<strip.length;j++)if(valid[j]){
        const d=Math.min(Math.abs(i-j),strip.length-Math.abs(i-j));
        if(d<dist){dist=d;nearest=j;}
      }
      strip[i]=nearest>=0?strip[nearest]:fallback;
    }
  }
  const ratio=standard.height/(standard.h||128);
  v29VisualScale[id]=Math.max(.72,Math.min(1.43,.76/Math.max(.33,ratio)));
  v29Audited.add(id);
}
function v29ScheduleAudit(id){
  const img=frames[id]?.idle?.[0]?.[0];if(!img)return;
  const start=()=>{
    const job=()=>v29AuditFighter(id);
    if(typeof requestIdleCallback==='function')requestIdleCallback(job,{timeout:1700+id*50});
    else setTimeout(job,120+id*31);
  };
  if(img.complete&&img.naturalWidth)start();
  else img.addEventListener('load',start,{once:true});
}
for(let i=0;i<roster.length;i++)if(!V31_PREBAKED_SPRITES||i===1)v29ScheduleAudit(i);

const v29OldPaintFighter=paintPixelFighter;
paintPixelFighter=function(ctx,id,x,ground,size,t,options={}){
  const fit=v29VisualScale[id]||1;
  // All previews use the same *visible* character height, not the atlas cell
  // height. This fixes Rem taking up twice the space of Waguri.
  return v29OldPaintFighter(ctx,id,x,ground,size*fit,t,options);
};
const v29OldDrawSprite=drawSprite;
drawSprite=function(ctx,f,x,y,scale,t){
  return v29OldDrawSprite(ctx,f,x,y,scale*(v29VisualScale[f.id]||1),t);
};

// Main menu: actors are genuinely rendered at the menu refresh rate, never
// baked into the PNG. The portal/city plate stays free of characters.
const v29OldDuelCanvas=drawDuelCanvas;
drawDuelCanvas=function(target,t,title=false){
  if(target!=='mainDuelCv'&&target!=='titleSceneCv')return v29OldDuelCanvas(target,t,title);
  const scene=prepareSceneCanvas(target);if(!scene)return;
  const {ctx,w,h}=scene;
  ctx.clearRect(0,0,w,h);
  const splash=target==='titleSceneCv';
  const bob=Math.sin(t*1.5)*3;
  const sx=w/1664,sy=h/936;
  ctx.imageSmoothingEnabled=true;
  if(v30MenuPodium.naturalWidth){
    ctx.save();ctx.globalAlpha=.97;
    ctx.drawImage(v30MenuPodium,0,bob,w,h);
    ctx.restore();
  }
  if(v30MenuHeroes.naturalWidth){
    function actor(rect,offset,lean){
      const [x,y,iw,ih]=rect;
      const cx=(x+iw*.5)*sx,foot=(y+ih)*sy;
      const dy=bob+Math.sin(t*2+offset)*2;
      ctx.save();ctx.translate(cx,foot+dy);
      ctx.rotate(Math.sin(t*1.15+offset)*lean);
      ctx.drawImage(v30MenuHeroes,x,y,iw,ih,-iw*sx*.5,-ih*sy,iw*sx,ih*sy);
      ctx.restore();
    }
    if(!splash)actor([784,270,465,431],0,.008);
    actor([1240,235,340,462],1.9,.012);
  }
  if(cfg.quality!=='low'&&cfg.particles){
    ctx.save();ctx.globalCompositeOperation='screen';
    for(let i=0;i<(cfg.quality==='high'?45:22);i++){
      const x=((i*163+t*(8+i%4*4))%w+w)%w;
      const y=((i*93-t*(11+i%5*3))%h+h)%h;
      ctx.globalAlpha=.14+.3*Math.abs(Math.sin(t*1.5+i));
      ctx.fillStyle=i%3?'#efb3ff':'#ffe09c';ctx.fillRect(x,y,2+(i%3),2+(i%3));
    }
    ctx.restore();
  }
};

/*
 * ANIME RIFT / FASE UNO 031
 * Data and UX improvements remain inside the portable, offline HTML. No API,
 * accounts, ads, fake online matches or external assets.
 */

// ---------------------------- Sprite integrity -----------------------------
// Several AI-provided sprite cells include a broken neighbour at the edge.
// A cheap bounded LRU cache produces a *single connected fighter silhouette*
// for each frame and discards detached atlas-cell fragments. Original art is
// untouched: attack energy is already drawn independently by drawElementFX.
const v31FrameCache=new Map();
const v31ImageIds=new WeakMap();let v31ImageCounter=0;
const v31MAX_CACHE=135; // ~10 MB at native 136x138, suitable for modest phones.
const v31CellWork=document.createElement('canvas');
const v31CellCtx=v31CellWork.getContext('2d',{willReadFrequently:true});
function v31ProcessSprite(fr){
  if(!fr||fr.length<8||!fr[0]?.naturalWidth||!v31CellCtx)return null;
  const im=fr[0],sx=fr[4],sy=fr[5],w=Math.max(1,Math.round(fr[6])),h=Math.max(1,Math.round(fr[7]));
  if(w>240||h>240)return null;
  if(!v31ImageIds.has(im))v31ImageIds.set(im,++v31ImageCounter);
  const key=v31ImageIds.get(im)+'#'+sx+'/'+sy;
  if(v31FrameCache.has(key)){
    const hit=v31FrameCache.get(key);v31FrameCache.delete(key);v31FrameCache.set(key,hit);return hit;
  }
  try{
    v31CellWork.width=w;v31CellWork.height=h;
    v31CellCtx.clearRect(0,0,w,h);
    v31CellCtx.drawImage(im,sx,sy,w,h,0,0,w,h);
    const data=v31CellCtx.getImageData(0,0,w,h),px=data.data,n=w*h;
    if(!px||px.length<n*4)return null;
    const visited=new Uint8Array(n),labels=new Int16Array(n),queue=new Int32Array(n);
    labels.fill(-1);
    const groups=[];let index=0;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const at=y*w+x;
      if(visited[at]||px[at*4+3]<78)continue;
      let head=0,tail=1;queue[0]=at;visited[at]=1;
      let area=0,minX=w,maxX=0,minY=h,maxY=0,headCount=0,feetCount=0;
      while(head<tail){
        const q=queue[head++],qx=q%w,qy=Math.floor(q/w);
        labels[q]=index;area++;
        minX=Math.min(minX,qx);maxX=Math.max(maxX,qx);
        minY=Math.min(minY,qy);maxY=Math.max(maxY,qy);
        if(qy<h*.42)headCount++;
        if(qy>h*.65)feetCount++;
        for(const off of [-w-1,-w,-w+1,-1,1,w-1,w,w+1]){
          const next=q+off,xx=next%w;
          if(next<0||next>=n||xx<=0||xx>=w-1||visited[next])continue;
          visited[next]=1;
          if(px[next*4+3]>=78)queue[tail++]=next;
        }
      }
      const mid=(minX+maxX)*.5,cy=(minY+maxY)*.5;
      const border=(minX<4||maxX>w-5)?1:0;
      groups.push({index,area,minX,maxX,minY,maxY,headCount,feetCount,
        score:area*(1.0-.42*border)-Math.abs(mid-w*.5)*1.1-
          Math.abs(cy-h*.49)*.3+Math.min(headCount,60)*.2+Math.min(feetCount,20)*.3});
      index++;
    }
    if(!groups.length)return null;
    const main=groups.sort((a,b)=>b.score-a.score)[0];
    // If a frame is fundamentally missing the actor, let V30's same-action
    // replacement choose another, rather than displaying a disembodied head.
    if(main.area<90||main.maxY-main.minY<h*.31){return null;}
    const keep=new Set([main.index]);
    for(const g of groups){
      if(g.index===main.index||g.area>main.area*.6)continue;
      const gapX=Math.max(0,main.minX-g.maxX,g.minX-main.maxX);
      const gapY=Math.max(0,main.minY-g.maxY,g.minY-main.maxY);
      // Anime hair outlines, separated fingers, shoes and handheld weapons
      // often have tiny translucent gaps. Keep nearby pieces rather than
      // amputating a fighter just to remove distant atlas-cell debris.
      if(gapX<=24&&gapY<=24&&g.minX>1&&g.maxX<w-2&&g.minY>1&&g.maxY<h-2)
        keep.add(g.index);
    }
    let removed=0;
    for(let i=0;i<n;i++){
      if(px[i*4+3]<20)continue;
      // 1px antialiasing edge may not belong to a strict component: allow
      // pixels that touch its retained strong-alpha neighbours.
      let accepted=keep.has(labels[i]);
      if(!accepted&&px[i*4+3]<78){
        const x=i%w,y=Math.floor(i/w);
        for(let yy=Math.max(0,y-1);yy<=Math.min(h-1,y+1)&&!accepted;yy++)
          for(let xx=Math.max(0,x-1);xx<=Math.min(w-1,x+1);xx++)
            if(keep.has(labels[yy*w+xx])){accepted=true;break;}
      }
      if(!accepted){px[i*4+3]=0;removed++;}
    }
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d');ctx.putImageData(data,0,0);
    v31FrameCache.set(key,cv);
    if(v31FrameCache.size>v31MAX_CACHE){
      v31FrameCache.delete(v31FrameCache.keys().next().value);
    }
    return cv;
  }catch(_){return null;}
}
const v31BaseBlit=blitFrame;
const v31IdleByImage=new WeakMap();
for(let id=0;id<frames.length;id++){
  const idle=frames[id]?.idle?.[0];
  if(idle?.length>=8)v31IdleByImage.set(idle[0],idle);
}
blitFrame=function(ctx,fr,x,y,w,h){
  if(V31_PREBAKED_SPRITES){
    v31BaseBlit(ctx,fr,x,y,w,h);
    return;
  }
  const img=v31ProcessSprite(fr);
  if(img&&img.width)ctx.drawImage(img,x,y,w,h);
  else{
    const fallback=v31IdleByImage.get(fr?.[0]);
    const safe=fallback&&fallback!==fr?v31ProcessSprite(fallback):null;
    if(safe)ctx.drawImage(safe,x,y,w,h);
    else v31BaseBlit(ctx,fr,x,y,w,h);
  }
};

// -------------------------- Persistent player data -------------------------
const v31AURAS=[
  {id:'none',name:'Clásico',col:'#7b6aa6',req:'Incluido',ok:()=>true,desc:'Sin aura adicional. Máxima claridad.'},
  {id:'starlight',name:'Rift Violeta',col:'#d48bff',req:'Juega 2 combates',ok:()=>prof.matches>=2,desc:'Estrellas y órbitas dimensionales.'},
  {id:'frost',name:'Nova Celeste',col:'#66eaff',req:'Maestría 3 en un luchador',ok:()=>roster.some(r=>getMasteryInfo(r.id).level>=3),desc:'Destellos fríos de energía.'},
  {id:'bloom',name:'Flores del Rift',col:'#ff99c8',req:'Consigue 3 bloqueos perfectos',ok:()=>prof.totalParries>=3,desc:'Pétalos y trazos rosados.'},
  {id:'royal',name:'Aurora Real',col:'#ffde85',req:'Gana 5 combates',ok:()=>prof.wins>=5,desc:'Halo dorado de veterano.'}
];
const v31SkinNames=['Rift Prismático','Rift Aurora','Rift Crepúsculo','Rift Solar'];
const v31TintFor=(id)=>`hue-rotate(${(id%4)*37+73}deg) saturate(1.24) brightness(1.08)`;
for(let id=0;id<roster.length;id++){
  const existing=SKINS_CATALOG.find(s=>s.charId===id&&s.unlocked);
  if(!existing)SKINS_CATALOG.push({id:`v31_classic_${id}`,charId:id,
    name:`${roster[id].name} · Original`,status:'EQUIPABLE',unlocked:true});
  SKINS_CATALOG.push({id:`v31_rift_${id}`,charId:id,
    name:`${roster[id].name} · ${v31SkinNames[id%4]}`,status:'DESBLOQUEABLE · MAESTRÍA 2',unlocked:false});
}
function v31IsRiftSkin(id){return prof?.equippedSkin?.[id]===`v31_rift_${id}`;}
const v31BaseDrawSprite=drawSprite;
drawSprite=function(ctx,f,x,y,scale,t){
  if(!v31IsRiftSkin(f.id))return v31BaseDrawSprite(ctx,f,x,y,scale,t);
  ctx.save();ctx.filter=v31TintFor(f.id);
  const result=v31BaseDrawSprite(ctx,f,x,y,scale,t);ctx.restore();return result;
};
const v31BasePaintPixel=paintPixelFighter;
paintPixelFighter=function(ctx,id,x,ground,size,t,opts={}){
  if(!v31IsRiftSkin(id))return v31BasePaintPixel(ctx,id,x,ground,size,t,opts);
  ctx.save();ctx.filter=v31TintFor(id);
  const result=v31BasePaintPixel(ctx,id,x,ground,size,t,opts);ctx.restore();return result;
};
function v31EnsureProfile(){
  prof.name=v31SafeName(prof.name);
  if(!Number.isInteger(prof.favoriteId)||prof.favoriteId<0||prof.favoriteId>=roster.length){
    const played=roster.some((r,i)=>(prof.picks?.[i]||0)>0);
    prof.favoriteId=played?roster.reduce((a,r,i)=>(prof.picks[i]||0)>(prof.picks[a]||0)?i:a,0):1;
  }
  if(!Array.isArray(prof.history))prof.history=[];
  if(!v31AURAS.some(a=>a.id===prof.riftAura))prof.riftAura='none';
  if(!Array.isArray(prof.picks))prof.picks=[];
  if(!prof.equippedSkin||typeof prof.equippedSkin!=='object')prof.equippedSkin={};
  if(!prof.mastery||typeof prof.mastery!=='object')prof.mastery={};
  for(let id=0;id<roster.length;id++){
    const options=SKINS_CATALOG.filter(s=>s.charId===id);
    const equipped=options.find(s=>s.id===prof.equippedSkin[id]);
    if(!equipped||equipped.id===`v31_rift_${id}`&&getMasteryInfo(id).level<2)
      prof.equippedSkin[id]=options.find(s=>s.unlocked)?.id||`v31_classic_${id}`;
  }
}
function v31SetFavorite(id){
  const next=Number(id);if(!Number.isInteger(next)||next<0||next>=roster.length)return false;
  prof.favoriteId=next;saveProf();
  if(curScreen==='char')renderCharScreen();
  if(curScreen==='profile')renderProfileScreen();
  playSfx('uiOk');return true;
}
function v31SafeName(name){
  return String(name||'LUCHADOR').replace(/[^\p{L}\p{N} _-]/gu,'').trim().slice(0,14)||'LUCHADOR';
}
function v31SafeNumber(n,maximum=1e9){
  const x=Number(n);return Number.isFinite(x)?Math.min(maximum,Math.max(0,Math.floor(x))):0;
}
function v31ExportSave(){
  const save={kind:'anime-rift-save',format:1,version:'33',savedAt:new Date().toISOString(),
    profile:JSON.parse(JSON.stringify(prof)),settings:JSON.parse(JSON.stringify(cfg)),
    mobileLayout:JSON.parse(JSON.stringify(v32Layout)),
    story:JSON.parse(JSON.stringify(v41Save))};
  const blob=new Blob([JSON.stringify(save,null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download='AnimeRift_Guardado_'+new Date().toISOString().slice(0,10)+'.json';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1200);
  v31Toast('Partida exportada. Llévala a tu celular.');
}
function v31ApplyImportedSave(payload){
  if(!payload||payload.kind!=='anime-rift-save'||payload.format!==1||
      typeof payload.profile!=='object'||!payload.profile||Array.isArray(payload.profile))
    throw Error('No es un guardado compatible de Anime Rift.');
  const incoming=payload.profile,base=JSON.parse(JSON.stringify(DEFAULT_PROF));
  base.name=v31SafeName(incoming.name);
  for(const key of ['xp','matches','wins','losses','draws','bestCombo',
    'totalParries','totalRifts','totalDmg'])base[key]=v31SafeNumber(incoming[key]);
  if(Array.isArray(incoming.picks))base.picks=incoming.picks.slice(0,roster.length).map(x=>v31SafeNumber(x));
  if(incoming.mastery&&typeof incoming.mastery==='object'){
    for(let id=0;id<roster.length;id++){
      const a=incoming.mastery[id];if(!a||typeof a!=='object')continue;
      base.mastery[id]={xp:v31SafeNumber(a.xp),wins:v31SafeNumber(a.wins),matches:v31SafeNumber(a.matches)};
    }
  }
  if(Number.isInteger(incoming.favoriteId)&&incoming.favoriteId>=0&&incoming.favoriteId<roster.length)
    base.favoriteId=incoming.favoriteId;
  const title=TITLES_CATALOG.find(t=>t.id===incoming.equippedTitle);
  base.equippedTitle=title?.id||'novato';
  const portrait=PORTRAITS_CATALOG.find(p=>p.id===incoming.equippedPortrait);
  base.equippedPortrait=portrait?.id||'bust_1';
  if(incoming.equippedSkin&&typeof incoming.equippedSkin==='object'){
    for(const [id,value] of Object.entries(incoming.equippedSkin)){
      if(/^\d{1,2}$/.test(id)&&SKINS_CATALOG.some(s=>s.id===value&&s.charId===Number(id)&&
        (s.unlocked||s.id===`v31_rift_${id}`&&v31SafeNumber(incoming.mastery?.[id]?.xp)>=90)))
        base.equippedSkin[id]=value;
    }
  }
  if(v31AURAS.some(a=>a.id===incoming.riftAura))base.riftAura=incoming.riftAura;
  if(Array.isArray(incoming.history))base.history=incoming.history.filter(h=>h&&typeof h==='object').slice(-12).map(h=>({
    result:['VICTORIA','DERROTA','EMPATE'].includes(h.result)?h.result:'EMPATE',
    fighter:v31SafeNumber(h.fighter,roster.length-1),
    rival:v31SafeNumber(h.rival,roster.length-1),
    stage:v31SafeNumber(h.stage,stages.length-1),
    combo:v31SafeNumber(h.combo,999),date:String(h.date||'').slice(0,20)
  }));
  prof=base;v31EnsureProfile();
  // Imported titles, portraits and auras are validated against the now-current
  // achievement state, so an edited JSON cannot grant locked cosmetics.
  if(!TITLES_CATALOG.find(t=>t.id===prof.equippedTitle)?.check())prof.equippedTitle='novato';
  if(!PORTRAITS_CATALOG.find(pt=>pt.id===prof.equippedPortrait)?.unlocked())prof.equippedPortrait='bust_1';
  if(!v31AURAS.find(a=>a.id===prof.riftAura)?.ok())prof.riftAura='none';
  saveProf();
  if(payload.settings&&typeof payload.settings==='object'){
    const s=payload.settings;
    if(['low','med','high','auto'].includes(s.quality))cfg.quality=s.quality;
    if([30,60].includes(s.fpsCap))cfg.fpsCap=s.fpsCap;
    for(const key of ['particles','shadows','shake','showFps','timerOn','vibrate','reduceFlash','skipIntro'])
      if(typeof s[key]==='boolean')cfg[key]=s[key];
    if(['auto','on','off'].includes(s.touchMode))cfg.touchMode=s.touchMode;
    for(const k of ['masterVol','musicVol','sfxVol','touchAlpha','touchScale','stickSens'])
      if(Number.isFinite(Number(s[k]))){
        const maximum=k==='touchScale'?1.3:k==='stickSens'?1.5:1;
        cfg[k]=Math.min(maximum,Math.max(k==='touchScale'?.75:k==='stickSens'?.7:0,Number(s[k])));
      }
    saveCfg();
  }
  if(curScreen==='profile')renderProfileScreen();
  if(curScreen==='char')renderCharScreen();
  refreshMainShowcase();
  v31Toast('Guardado importado correctamente. ¡Bienvenido de vuelta!');
  return true;
}
function v31ImportSave(){
  const picker=document.createElement('input');picker.type='file';picker.accept='.json,application/json';
  picker.style.display='none';document.body.appendChild(picker);
  picker.onchange=async()=>{
    try{
      const file=picker.files?.[0];if(!file)return;
      if(file.size>500000)throw Error('El archivo supera el tamaño permitido.');
      const parsed=JSON.parse(await file.text());v31ApplyImportedSave(parsed);
    }catch(err){v31Toast('No se importó: '+err.message,true);}finally{picker.remove();}
  };
  picker.click();
}
let v31ToastTimer=0;
function v31Toast(message,error=false){
  const node=document.getElementById('v31Toast');if(!node)return;
  node.textContent=message;node.classList.toggle('error',error);node.classList.add('visible');
  clearTimeout(v31ToastTimer);v31ToastTimer=setTimeout(()=>node.classList.remove('visible'),3700);
}

// -------------------------- Profile and favorites --------------------------
const v31OldProfile=renderProfileScreen;
renderProfileScreen=function(){
  v31EnsureProfile();v31OldProfile();
  const fav=roster[prof.favoriteId];
  const boxes=$('profBody').querySelectorAll('.careerBox');
  if(boxes[3])boxes[3].querySelector('b').textContent=fav.name.toUpperCase();
  const banner=$('profBody').querySelector('.profBanner');
  const editable=document.createElement('div');editable.className='v31-editName';
  editable.innerHTML='<label for="v31PlayerName">Nombre del jugador</label><input id="v31PlayerName" maxlength="14" autocomplete="off"><button class="v31-smallAction" id="v31SaveName">GUARDAR</button>';
  editable.querySelector('input').value=prof.name;
  editable.querySelector('#v31SaveName').onclick=()=>{
    prof.name=v31SafeName(editable.querySelector('input').value);saveProf();renderProfileScreen();v31Toast('Nombre guardado.');
  };
  banner.append(editable);
  const panel=document.createElement('section');panel.className='v31-profileCommands';
  panel.innerHTML=`
    <div class="v31-favoriteDisplay">
      <canvas id="v31FavoritePose" width="180" height="170" role="img" aria-label="Personaje favorito"></canvas>
      <div class="v31-favoriteText"><span class="v31-kicker">✦ TU LUCHADOR FAVORITO</span>
        <h3>${fav.name.toUpperCase()}</h3><p>${fav.style} · MAESTRÍA ${getMasteryInfo(fav.id).level}</p>
        <label for="v31FavoriteSelect">CAMBIAR FAVORITO</label>
        <select id="v31FavoriteSelect">${roster.map(r=>`<option value="${r.id}"${r.id===fav.id?' selected':''}>${r.name}</option>`).join('')}</select>
      </div>
    </div>
    <div class="v31-quickActions">
      <button data-v31collection="portraits">CAMBIAR RETRATO</button>
      <button data-v31collection="titles">CAMBIAR TÍTULO</button>
      <button data-v31collection="mastery">VER MAESTRÍAS</button>
      <button id="v31ExportBtn">EXPORTAR PARTIDA</button>
      <button id="v31ImportBtn">IMPORTAR PARTIDA</button>
    </div>`;
  const history=document.createElement('section');history.className='v31-history';
  history.innerHTML='<h3>ÚLTIMOS COMBATES</h3>'+
    (prof.history.length?prof.history.slice(-6).reverse().map(h=>
      `<div class="v31-historyRow"><b class="${h.result==='VICTORIA'?'won':''}">${h.result}</b>
      <span>${roster[h.fighter]?.name||'?'} VS ${roster[h.rival]?.name||'?'}</span>
      <small>${stages[h.stage]?.name||'?'} · ${h.combo||0} HITS</small></div>`).join(''):
      '<p>Tu historial aparecerá aquí después del primer combate contra la CPU.</p>');
  banner.after(panel);
  $('profBody').append(history);
  panel.querySelector('#v31FavoriteSelect').onchange=e=>v31SetFavorite(e.target.value);
  panel.querySelectorAll('[data-v31collection]').forEach(b=>b.onclick=()=>v31GoCollection(b.dataset.v31collection));
  panel.querySelector('#v31ExportBtn').onclick=v31ExportSave;
  panel.querySelector('#v31ImportBtn').onclick=v31ImportSave;
};
const v31OldCharSelect=renderCharScreen;
renderCharScreen=function(){
  v31EnsureProfile();v31OldCharSelect();
  const id=editingSlot===0?choice:rivalChoice;
  for(const b of $('rosterTiles').querySelectorAll('.rosterTile')){
    const idx=Number(b.querySelector('canvas')?.dataset.fighter);
    if(idx===prof.favoriteId){b.classList.add('v31FavoriteTile');b.title+=' · ★ FAVORITO';}
  }
  const host=$('rosterCount')?.parentElement;
  if(host){
    let btn=$('v31SetFavoriteBtn');
    if(!btn){btn=document.createElement('button');btn.id='v31SetFavoriteBtn';btn.className='v31-favoriteButton';host.append(btn);}
    btn.textContent=id===prof.favoriteId?'★ FAVORITO':'☆ HACER FAVORITO';
    btn.title='Guardar este luchador como tu favorito';
    btn.onclick=()=>v31SetFavorite(id);
  }
};

// -------------------------- Functional cosmetics ---------------------------
const v31OldRenderCollection=renderCollectionTab;
let v31SkinFocus=1;
renderCollectionTab=function(){
  v31EnsureProfile();
  if(curCollTab==='skins'){
    const fighter=roster[v31SkinFocus]||roster[1];
    const current=prof.equippedSkin[fighter.id];
    const options=SKINS_CATALOG.filter(s=>s.charId===fighter.id&&
      (s.unlocked||s.id.startsWith('v31_rift_'))).map(s=>{
      const unlock=s.id.startsWith('v31_rift_')?getMasteryInfo(fighter.id).level>=2:!!s.unlocked;
      const eq=s.id===current;
      return `<div class="v31-skinOption ${unlock?'':'locked'} ${eq?'selected':''}">
        <div class="v31-skinIcon" style="--sc:${fighter.col}">${s.id.startsWith('v31_rift_')?'✦':'◇'}</div>
        <div><h3>${s.id.startsWith('v31_rift_')?v31SkinNames[fighter.id%4]:s.name}</h3>
        <small>${unlock?'DISPONIBLE':'DESBLOQUEA CON MAESTRÍA 2'} · SOLO COSMÉTICO</small></div>
        <button data-v31skin="${s.id}" ${unlock?'':'disabled'}>${eq?'EQUIPADO':unlock?'EQUIPAR':'BLOQUEADO'}</button>
      </div>`;
    }).join('');
    $('collBody').innerHTML=`<div class="v31-skinStudio">
      <div class="v31-skinSidebar"><span class="v31-kicker">CAMERINO DIMENSIONAL</span><h3>APARIENCIAS</h3>
        <p>Los aspectos cambian el acabado del luchador, no sus estadísticas. Se desbloquean jugando.</p>
        <label for="v31SkinCharacter">PERSONAJE</label>
        <select id="v31SkinCharacter">${roster.map(r=>`<option value="${r.id}"${r.id===fighter.id?' selected':''}>${r.name}</option>`).join('')}</select>
        <canvas id="v31SkinPreview" width="220" height="204" aria-label="Vista previa animada de la apariencia"></canvas>
        <strong>${fighter.name.toUpperCase()} · MAESTRÍA ${getMasteryInfo(fighter.id).level}</strong>
      </div><div class="v31-skinOptions">${options}</div></div>`;
    $('v31SkinCharacter').onchange=e=>{v31SkinFocus=Number(e.target.value);renderCollectionTab();};
    $('collBody').querySelectorAll('[data-v31skin]').forEach(b=>b.onclick=()=>{
      const item=SKINS_CATALOG.find(s=>s.id===b.dataset.v31skin&&s.charId===fighter.id);
      if(!item||item.id.startsWith('v31_rift_')&&getMasteryInfo(fighter.id).level<2)return;
      prof.equippedSkin[fighter.id]=item.id;saveProf();renderCollectionTab();playSfx('uiOk');
    });
    return;
  }
  if(curCollTab!=='auras'){v31OldRenderCollection();return;}
  $('collBody').innerHTML=`<div class="v31-auraGrid">${v31AURAS.map(a=>{
    const unlock=a.ok(),selected=prof.riftAura===a.id;
    return `<div class="v31-auraCard ${unlock?'':'locked'} ${selected?'selected':''}" style="--aura:${a.col}">
      <div class="v31-auraOrb">✦</div><h3>${a.name}</h3><p>${a.desc}</p>
      <small>${unlock?'DESBLOQUEADA':a.req}</small>
      <button data-v31aura="${a.id}" ${unlock?'':'disabled'}>${selected?'EQUIPADA':unlock?'EQUIPAR':'BLOQUEADA'}</button>
    </div>`;
  }).join('')}</div>`;
  $('collBody').querySelectorAll('[data-v31aura]').forEach(b=>b.onclick=()=>{
    const a=v31AURAS.find(a=>a.id===b.dataset.v31aura);
    if(!a?.ok())return;prof.riftAura=a.id;saveProf();renderCollectionTab();playSfx('uiOk');
  });
};
function v31GoCollection(tab){
  curCollTab=tab;
  $('collTabs').querySelectorAll('.tabBtn').forEach(b=>b.classList.toggle('sel',b.dataset.ltab===tab));
  goScreen('collection');renderCollectionTab();
}
const v31BaseDrawElementFX=drawElementFX;
drawElementFX=function(f,t){
  v31BaseDrawElementFX(f,t);
  if(f!==p||!cfg.particles)return;
  const aura=v31AURAS.find(a=>a.id===prof.riftAura);
  if(!aura||aura.id==='none')return;
  c.save();c.translate(f.x,f.y-46);
  const drift=t*1.4;
  c.strokeStyle=aura.col;c.lineWidth=1.8;
  c.globalAlpha=.18+.11*Math.abs(Math.sin(t*2.7));
  c.beginPath();c.ellipse(0,0,42,63,Math.sin(t*.6)*.12,0,Math.PI*2);c.stroke();
  for(let i=0;i<5;i++){
    const a=i*Math.PI*2/5+drift,rx=Math.cos(a)*44,ry=Math.sin(a)*62;
    c.save();c.translate(rx,ry);c.rotate(a);
    c.globalAlpha=.37+.2*Math.sin(t*3+i);c.fillStyle=aura.col;
    if(aura.id==='bloom'){c.beginPath();c.ellipse(0,0,5,2,0,0,Math.PI*2);c.fill();}
    else if(aura.id==='frost'){c.beginPath();c.moveTo(0,-5);c.lineTo(4,0);c.lineTo(0,5);c.lineTo(-4,0);c.closePath();c.fill();}
    else c.fillRect(-2,-2,4,4);
    c.restore();
  }
  c.restore();
};
const v31OldRecordMatch=recordMatchToProfile;
recordMatchToProfile=function(result){
  const xp=v31OldRecordMatch(result);
  if(gameMode!=='training'){
    v31EnsureProfile();
    prof.history.push({result,fighter:choice,rival:rivalChoice,stage,combo:matchStats.maxCombo,
      date:new Date().toISOString().slice(0,10)});
    prof.history=prof.history.slice(-12);saveProf();
  }
  return xp;
};

// ---------------------------- Stages and menus -----------------------------
const v31OldStageScreen=renderStageScreen;
renderStageScreen=function(){
  v31OldStageScreen();
  // V27 chart used 1280 even after the arenas became 3600 world units wide.
  const diag=$('platDiagram');
  if(diag){
    const st=stages[stage];
    diag.innerHTML=st.plats.map(([x,y,w],i)=>{
      const left=(x/WORLD_WIDTH*100).toFixed(2),width=(w/WORLD_WIDTH*100).toFixed(2);
      const top=((y-180)/490*100).toFixed(2);
      return `<div class="v31-mapBar ${i===0?'ground':''}" style="left:${left}%;width:${width}%;top:${top}%;--stageCol:${st.trim}"></div>`;
    }).join('');
  }
  let tag=$('v31StageMetrics');
  if(!tag){tag=document.createElement('div');tag.id='v31StageMetrics';$('stageInfoPanel').append(tag);}
  tag.textContent=`MUNDO ABIERTO ${WORLD_WIDTH} m · ${stages[stage].plats.length-1} PLATAFORMAS · FÍSICA REAL`;
};
const v31BaseMenuScenes=drawV25MenuScenes;
drawV25MenuScenes=function(t,now){
  v31BaseMenuScenes(t,now);
  if(curScreen==='profile'){
    const canvas=$('v31FavoritePose');if(canvas){
      const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      paintPixelFighter(ctx,prof.favoriteId,w*.5,h-10,148,t,{state:'auto',effects:false});
    }
  }
  if(curScreen==='collection'&&curCollTab==='skins'){
    const canvas=$('v31SkinPreview');if(canvas){
      const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
      ctx.clearRect(0,0,w,h);
      paintPixelFighter(ctx,v31SkinFocus,w*.5,h-12,177,t,{state:'auto',effects:false});
    }
  }
};

// ------------------------ Guide, import and layout -------------------------
function v31OpenGuide(){
  const guide=$('v31Guide');if(!guide)return;
  guide.hidden=false;guide.querySelector('.v31-guideClose')?.focus();
}
function v31CloseGuide(){const guide=$('v31Guide');if(guide)guide.hidden=true;}
function v31RequestFullscreen(){
  const el=document.documentElement;
  if(el.requestFullscreen){
    Promise.resolve(el.requestFullscreen()).then(()=>v31Toast('Pantalla completa activada.'))
      .catch(()=>v31Toast('El navegador no permite pantalla completa aquí.',true));
  }else v31Toast('Este navegador no permite pantalla completa desde HTML.',true);
}
const v31BaseRenderConfig=renderConfigTab;
renderConfigTab=function(){
  v31BaseRenderConfig();
  if(curCfgTab!=='general'&&curCfgTab!=='controls')return;
  const wrap=document.createElement('div');wrap.className='v31-configExtra';
  wrap.innerHTML='<button id="v31ConfigFull">⛶ PANTALLA COMPLETA</button><button id="v31ConfigExport">↓ EXPORTAR PROGRESO</button><button id="v31ConfigImport">↑ IMPORTAR PROGRESO</button><button id="v31ConfigHelp">? GUÍA DEL JUEGO</button>';
  $('cfgBody').append(wrap);
  wrap.querySelector('#v31ConfigFull').onclick=v31RequestFullscreen;
  wrap.querySelector('#v31ConfigExport').onclick=v31ExportSave;
  wrap.querySelector('#v31ConfigImport').onclick=v31ImportSave;
  wrap.querySelector('#v31ConfigHelp').onclick=v31OpenGuide;
};

function v31Boot(){
  v31EnsureProfile();
  // The new favorite and equipment data persist in the same save identity as
  // the older versions: upgrading never erases a player profile.
  saveProf();
  const auraTab=document.createElement('button');auraTab.className='tabBtn';
  auraTab.dataset.ltab='auras';auraTab.textContent='AURAS';
  $('collTabs').append(auraTab);
  auraTab.onclick=()=>{curCollTab='auras';
    $('collTabs').querySelectorAll('.tabBtn').forEach(b=>b.classList.toggle('sel',b===auraTab));
    renderCollectionTab();playSfx('uiMove');};
  // One contextual help control, instead of a dead or decorative menu button.
  const help=document.createElement('button');help.id='v31QuickHelp';help.textContent='? GUÍA';
  help.title='Aprende los controles y los sistemas del combate';
  $('screen-main').append(help);help.onclick=v31OpenGuide;
  const fullscreen=document.createElement('button');fullscreen.id='v31FullscreenBtn';
  fullscreen.textContent='⛶';fullscreen.title='Activar pantalla completa';
  $('screen-main').append(fullscreen);fullscreen.onclick=v31RequestFullscreen;
  const guide=document.createElement('section');guide.id='v31Guide';guide.hidden=true;
  guide.setAttribute('role','dialog');guide.setAttribute('aria-modal','true');
  guide.setAttribute('aria-label','Guía de Anime Rift');
  guide.innerHTML=`<div class="v31-guideContent">
    <button class="v31-guideClose">✕ CERRAR</button><span class="v31-kicker">ANIME RIFT // FASE 1</span>
    <h2>MANUAL DEL LUCHADOR</h2>
    <div class="v31-guideCols">
      <section><h3>PC</h3><p><b>A / D</b> moverte · <b>W</b> saltar y doble salto · <b>S</b> agacharte.</p>
      <p><b>CLIC / J</b> ataque · <b>Z</b> poder 1 · <b>X</b> poder 2 · <b>C</b> definitiva.</p>
      <p><b>F</b> bloqueo / parry · <b>Q</b> dash · <b>ESC</b> pausa.</p></section>
      <section><h3>CELULAR</h3><p>El joystick izquierdo mueve y apunta. Arriba salta; vuelve al centro y arriba para doble salto.</p>
      <p>Los botones de ataque, poderes, bloqueo, dash y definitiva están sobre el combate.</p>
      <p>Activa horizontal y calibra el joystick en Configuración.</p></section>
      <section><h3>COMBATE</h3><p>Encadena golpes, apunta poderes en diagonal o vertical y usa dash para alargar combos.</p>
      <p>El porcentaje eleva el lanzamiento; la vida evita partidas demasiado cortas. Las plataformas móviles tienen colisión.</p></section>
      <section><h3>PROGRESO</h3><p>Gana maestría y experiencia jugando contra CPU, consigue títulos y auras y elige tu favorito.</p>
      <p>Exporta tu archivo de guardado para continuar en otro navegador o celular; sin exportación, los progresos son locales.</p></section>
    </div><p class="v31-guideFoot">MULTIJUGADOR EN LÍNEA Y CLASIFICATORIAS: FASE POSTERIOR.</p>
  </div>`;
  document.body.append(guide);
  guide.querySelector('.v31-guideClose').onclick=v31CloseGuide;
  guide.addEventListener('pointerdown',e=>{if(e.target===guide)v31CloseGuide();});
  window.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!guide.hidden){e.preventDefault();e.stopImmediatePropagation();v31CloseGuide();}
  },true);
  const toast=document.createElement('div');toast.id='v31Toast';toast.setAttribute('role','status');
  document.body.append(toast);
  const pauseHelp=document.createElement('button');pauseHelp.id='v31PauseHelp';
  pauseHelp.textContent='GUÍA Y CONTROLES';pauseHelp.className='fgBtn small';
  $('pauseModal')?.append(pauseHelp);pauseHelp.onclick=v31OpenGuide;
  if(typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches&&cfg.touchMode==='auto'){
    document.body.classList.add('v31-mobile');
  }
  // Build selected-fighter portraits eagerly on the next idle slice only.
  if(typeof requestIdleCallback==='function')requestIdleCallback(()=>{
    const first=frames[choice]?.idle?.[0];
    if(!V31_PREBAKED_SPRITES&&first?.[0]?.naturalWidth)v31ProcessSprite(first);
  },{timeout:1900});
}

/* ANIME RIFT 032 — portable V31 extension.
   25 original animation atlases remain unchanged. */
const V32_KEY='animeRift_phase_one_v32';
const V32_TOUCH_KEY='animeRift_mobile_layout_v32';
const V32_UNIVERSES=['TODOS',...new Set(roster.slice(25).map(r=>r.anime))];
function v32GetSaved(key,fallback){try{return JSON.parse(localStorage.getItem(key))||fallback;}catch(_){return fallback;}}
let v32Data=v32GetSaved(V32_KEY,{owned:[25,31],crystals:12,pity:0,ssPity:0,daily:'',shards:0,rolls:0});
if(!Array.isArray(v32Data.owned))v32Data.owned=[25,31];
v32Data.owned=[...new Set(v32Data.owned.filter(i=>Number.isInteger(i)&&i>=25&&i<67))];
v32Data.crystals=Math.max(0,Math.min(99999,Number(v32Data.crystals)||0));
let v32AnimeFilter='TODOS';
function v32Save(){try{localStorage.setItem(V32_KEY,JSON.stringify(v32Data));}catch(_){}}
function v32Owned(id){return id<25||v32Data.owned.includes(id);}
function v32Toast(msg){if(typeof v31Toast==='function')v31Toast(msg);}
const v32BaseDrawSprite=drawSprite;
drawSprite=function(ctx,f,x,y,scale,t){
  v32EnsureAtlas(f.id);
  // Rem previously overwhelmed the frame. Resize render only, not animation data.
  return v32BaseDrawSprite(ctx,f,x,y,f.id===1?scale*.85:scale,t);
};
const v32BasePaintPixel=paintPixelFighter;
paintPixelFighter=function(ctx,id,x,ground,size,t,opts={}){
  v32EnsureAtlas(id);
  return v32BasePaintPixel(ctx,id,x,ground,id===1?size*.85:size,t,opts);
};
const v32BaseCharPreview=drawCharSpritePreview;
drawCharSpritePreview=function(t){v32EnsureAtlas(editingSlot===0?choice:rivalChoice);return v32BaseCharPreview(t);};
function v32GachaCard(r,mode=''){
  const owned=v32Owned(r.id),src=ANIME_BUST_SRC[r.id];
  return `<div class="v32-pullCard ${owned?'owned':''}" style="--rar:${r.col}">
    <span class="v32-pullRank">${r.rank}</span><img src="${src}" alt="" loading="lazy">
    <b>${r.name}</b><small>${r.anime||'Rift original'}</small>
    <em>${mode==='repeat'?'♢ DUPLICADO':owned?'✓ OBTENIDO':'NUEVO'}</em>
  </div>`;
}
function v32OpenGacha(){
  const e=$('v32Gacha');if(!e)return; e.hidden=false;v32RenderGacha();
  document.body.classList.add('v32-modalOpen');
}
function v32CloseGacha(){const e=$('v32Gacha');if(e)e.hidden=true;document.body.classList.remove('v32-modalOpen');}
function v32RenderGacha(results=[]){
  const e=$('v32Gacha');if(!e)return;
  const unlocked=roster.slice(25).filter(r=>v32Owned(r.id)).length;
  const today=new Date().toLocaleDateString('en-CA');
  e.innerHTML=`<div class="v32-gachaPanel">
    <header class="v32-gachaHeader"><div><span>✧ RIFT SUMMON SYSTEM // 032</span><h2>INVOCACIÓN DIMENSIONAL</h2><p>42 luchadores de 10 universos · sin compras ni conexión</p></div>
      <button id="v32GachaClose" aria-label="Cerrar gachapón">✕ VOLVER</button></header>
    <div class="v32-wallet"><b>✦ ${v32Data.crystals} CRISTALES</b><span>${unlocked}/42 DESBLOQUEADOS</span><span>◇ ${v32Data.shards} FRAGMENTOS</span><span>GARANTÍA A+: ${Math.max(0,20-v32Data.pity)} · SS+: ${Math.max(0,60-v32Data.ssPity)}</span></div>
    <div class="v32-gachaShowcase"><div class="v32-gachaPortal">✧</div><div class="v32-gachaCaption"><b>LAS GRIETAS NO ELIGEN POR TI</b><p>Cada invocación puede darte un luchador nuevo. Los duplicados se convierten en fragmentos. La rareza nunca garantiza la victoria.</p><small>C 36% · B 28% · A 19% · S 10% · SS 5% · SSS 2% · Garantía A+ cada 20 / SS+ cada 60</small></div></div>
    <div class="v32-rollActions"><button id="v32RollOne" ${v32Data.crystals<1?'disabled':''}>✦ INVOCAR ×1 <small>1 CRISTAL</small></button>
      <button id="v32RollTen" ${v32Data.crystals<10?'disabled':''}>✦ INVOCAR ×10 <small>10 CRISTALES</small></button>
      <button id="v32Daily" ${v32Data.daily===today?'disabled':''}>${v32Data.daily===today?'REGALO DIARIO RECLAMADO':'REGALO DIARIO +4 ✦'}</button></div>
    <div class="v32-gachaResults">${results.length?results.map(v=>v32GachaCard(roster[v.id],v.repeat?'repeat':'')).join(''):
    '<div class="v32-gachaEmpty">Invoca para abrir una grieta. ¡Pueden aparecer luchadores de cualquier universo!</div>'}</div>
    <div class="v32-gachaBottom"><button id="v32GachaRoster">VER MIS LUCHADORES</button><span>El progreso se guarda en este dispositivo · Exporta desde Perfil para respaldarlo.</span></div>
  </div>`;
  e.querySelector('#v32GachaClose').onclick=v32CloseGacha;
  e.querySelector('#v32RollOne').onclick=()=>v32Roll(1);
  e.querySelector('#v32RollTen').onclick=()=>v32Roll(10);
  e.querySelector('#v32Daily').onclick=()=>{
    if(v32Data.daily===today)return;v32Data.daily=today;v32Data.crystals+=4;v32Save();v32RenderGacha();v32Toast('¡+4 cristales dimensionales!');
  };
  e.querySelector('#v32GachaRoster').onclick=()=>{v32CloseGacha();gameMode='cpu';editingSlot=0;goScreen('char');};
}
function v32Roll(count){
  if(v32Data.crystals<count){v32Toast('Necesitas más cristales. Juega combates para ganar.');return;}
  v32Data.crystals-=count;
  const ranks=[['C',36],['B',28],['A',19],['S',10],['SS',5],['SSS',2]];
  const result=[];
  for(let n=0;n<count;n++){
    v32Data.pity++;v32Data.ssPity++;v32Data.rolls++;
    let target='C';const random=Math.random()*100;let sum=0;
    for(const [rank,w]of ranks){sum+=w;if(random<sum){target=rank;break;}}
    if(v32Data.ssPity>=60)target=['SS','SSS'][Math.random()<.77?0:1];
    else if(v32Data.pity>=20)target=['A','S','SS'][Math.floor(Math.random()*3)];
    let pool=roster.slice(25).filter(r=>r.rank===target);
    // Every tier contains an actual gacha fighter, including common C.
    if(!pool.length)pool=roster.slice(25);
    const unowned=pool.filter(r=>!v32Owned(r.id));
    const candidates=unowned.length&&Math.random()<.82?unowned:pool;
    const r=candidates[Math.floor(Math.random()*candidates.length)];
    const repeat=v32Owned(r.id);if(repeat)v32Data.shards+=['SSS','SS'].includes(r.rank)?12:4;
    else v32Data.owned.push(r.id);
    if(['A','S','SS','SSS'].includes(r.rank))v32Data.pity=0;
    if(['SS','SSS'].includes(r.rank))v32Data.ssPity=0;
    result.push({id:r.id,repeat});
  }
  v32Save();v32RenderGacha(result);playSfx('uiOk');
}

/* The V31 menu uses genuine buttons; add universe filtering and lock status. */
const v32OldCharacterScreen=renderCharScreen;
renderCharScreen=function(){
  v32OldCharacterScreen();
  const host=$('rosterCount')?.parentElement;
  if(host){
    let filter=$('v32UniverseFilter');
    if(!filter){filter=document.createElement('select');filter.id='v32UniverseFilter';host.append(filter);
      filter.onchange=()=>{v32AnimeFilter=filter.value;rosterPage=0;renderCharScreen();};}
    filter.innerHTML=V32_UNIVERSES.map(u=>`<option ${v32AnimeFilter===u?'selected':''}>${u==='TODOS'?'✦ TODOS LOS UNIVERSOS':u}</option>`).join('');
    // Option text is decorated; option values use literal universe keys.
    [...filter.options].forEach((o,i)=>{o.value=V32_UNIVERSES[i]});
  }
  const subset=v32AnimeFilter==='TODOS'?roster:roster.filter(r=>r.anime===v32AnimeFilter);
  if(v32AnimeFilter!=='TODOS'){
    const count=Math.max(1,Math.ceil(subset.length/ROSTER_PAGE_SIZE));
    rosterPage=Math.min(count-1,Math.max(0,rosterPage));
    $('rosterPageLabel').textContent=`${v32AnimeFilter.toUpperCase()} · PÁGINA ${rosterPage+1} / ${count}`;
    $('rosterPagePrev').disabled=rosterPage===0;$('rosterPageNext').disabled=rosterPage>=count-1;
    $('rosterCount').textContent=`${subset.length} DE ${roster.length} · RANGO ≠ VICTORIA`;
    const grid=$('rosterTiles');grid.innerHTML='';
    subset.slice(rosterPage*ROSTER_PAGE_SIZE,(rosterPage+1)*ROSTER_PAGE_SIZE).forEach((r,k)=>{
      const b=document.createElement('button');b.className='rosterTile'+(choice===r.id?' p1Sel':'')+(rivalChoice===r.id?' cpuSel':'');
      b.style.setProperty('--tile-order',k);
      b.innerHTML=`<canvas class="tileSpriteCv" width="96" height="96" data-fighter="${r.id}"></canvas>
        <div><b>${r.name}</b><small>${r.rank} · ${r.anime}</small><em class="tileMastery">✦ M${getMasteryInfo(r.id).level}</em></div>`;
      b.onclick=()=>{if(editingSlot===0&&!v32Owned(r.id)){v32Toast('Personaje bloqueado. Invócalo en el Gacha.');v32OpenGacha();return;}
        if(editingSlot===0)choice=r.id;else rivalChoice=r.id;showcaseChar=choice;previewAnim='combat_idle';renderCharScreen();};
      grid.append(b);
    });
  }
  for(const b of $('rosterTiles').querySelectorAll('.rosterTile')){
    const id=Number(b.querySelector('canvas')?.dataset.fighter);
    if(!Number.isInteger(id))continue;
    if(!v32Owned(id)){
      b.classList.add('v32-locked');b.title=`${roster[id].name} · BLOQUEADO · Invocar en Gacha`;
      b.insertAdjacentHTML('beforeend','<span class="v32-lockBadge">◆ GACHA</span>');
      const original=b.onclick;
      b.onclick=e=>{if(editingSlot===0){v32Toast('Necesitas conseguir a '+roster[id].name+' en el Gacha.');v32OpenGacha();return;}original?.(e);};
    }else if(id>=25){b.classList.add('v32-newFighter');}
  }
};
const v32OldStartCombat=startCombat;
startCombat=function(){if(!v32Owned(choice)){v32Toast('Invoca a este luchador para jugar con él.');v32OpenGacha();return;}return v32OldStartCombat();};
const v32OldRecordMatch=recordMatchToProfile;
recordMatchToProfile=function(result){
  v32OldRecordMatch(result);
  if(gameMode!=='training'){
    v32Data.crystals+=result==='VICTORIA'?3:1;v32Save();v32Toast(`+${result==='VICTORIA'?3:1} ✦ cristales por combatir`);
  }
};
const v32OldConfigTab=renderConfigTab;
renderConfigTab=function(){
  v32OldConfigTab();
  if(curCfgTab==='controls'){
    const row=document.createElement('div');row.className='v32-editControlsRow';
    row.innerHTML='<div><b>LAYOUT PERSONALIZADO</b><small>Arrastra cada botón, cambia su tamaño y guarda tu distribución.</small></div><button id="v32EditControls">✥ EDITOR DE CONTROLES</button>';
    $('cfgBody').prepend(row);row.querySelector('button').onclick=v32OpenControls;
  }
};
const v32OldProfileScreen=renderProfileScreen;
renderProfileScreen=function(){
  v32OldProfileScreen();const quick=$('profBody').querySelector('.v31-quickActions');
  if(quick){const b=document.createElement('button');b.textContent=`✦ GACHA · ${v32Data.crystals} CRISTALES`;b.onclick=v32OpenGacha;quick.prepend(b);}
};
const v32OldImport=v31ApplyImportedSave;
v31ApplyImportedSave=function(payload){
  const result=v32OldImport(payload);
  if(payload.gacha&&typeof payload.gacha==='object'){
    const incoming=payload.gacha;
    v32Data.owned=Array.isArray(incoming.owned)?[...new Set(incoming.owned.filter(v=>Number.isInteger(v)&&v>=25&&v<67))]:v32Data.owned;
    for(const key of ['crystals','pity','ssPity','shards','rolls']){
      if(Number.isFinite(Number(incoming[key])))v32Data[key]=Math.max(0,Math.min(99999,Math.floor(Number(incoming[key]))));
    }
    if(typeof incoming.daily==='string')v32Data.daily=incoming.daily.slice(0,12);
    v32Save();
  }
  if(payload.mobileLayout&&typeof payload.mobileLayout==='object'){
    for(const key of Object.keys(V32_DEFAULT_LAYOUT)){
      const v=payload.mobileLayout[key];if(!v||typeof v!=='object')continue;
      for(const attr of ['x','y','size'])if(Number.isFinite(Number(v[attr]))){
        const lo=attr==='x'?5:attr==='y'?8:10,hi=attr==='x'?95:attr==='y'?94:38;
        v32Layout[key][attr]=Math.max(lo,Math.min(hi,Number(v[attr])));
      }
    }
    try{localStorage.setItem(V32_TOUCH_KEY,JSON.stringify(v32Layout));}catch(_){}
    v32ApplyTouchLayout();
  }
  return result;
};

// A+ gains an additional active technique. S+ gains a counter-field and SS+
// unlocks an overdrive volley. Each is independently aimed and cooldown-gated.
const V32_SKILL_NAMES=['RIFT SHIFT','CONTRA-CAMPO','OVERDRIVE'];
function v32SkillCount(id){
  if(id<25)return 0;
  return {C:0,B:0,A:1,S:2,SS:3,SSS:3}[roster[id].rank]||0;
}
function v32UseAdvanced(a,b,index){
  if(!a||!b||index>=v32SkillCount(a.id)||a.stun>0||a.guard||a.anim>.14)return false;
  if(!a.v32Cds)a.v32Cds=[0,0,0];
  const costs=[18,29,41],cds=[8.2,12.5,16.5];
  if(a.v32Cds[index]>0||a.energy<costs[index])return false;
  a.energy-=costs[index];a.v32Cds[index]=cds[index]*(a.r.rank==='SSS'?.84:1);
  a.aim=getAimVector(a,b);a.kind=index===0?2:1;a.anim=.34;a.attack=null;
  const aim=a.aim;
  addRing(a.x,a.y-65,a.r.col,22,125,.3);
  burst(a.x,a.y-65,a.r.col,18,220,index===2?'star':'sq');
  if(index===0){
    a.vx+=aim.x*340;a.vy+=aim.y*260;
    if(Math.hypot(a.x-b.x,a.y-b.y)<190&&b.invuln<=0)hit(a,b,11,true,{aim});
  }else if(index===1){
    a.shield=Math.max(a.shield,1.85);a.guardHp=Math.min(100,a.guardHp+26);
    a.hp=Math.min(MAX_HP,a.hp+5);addPopup(a.x,a.y-127,'¡CONTRA-CAMPO!',a.r.col,17);
  }else{
    for(let n=-1;n<=1;n++){
      const angle=n*.24,s=Math.sin(angle),co=Math.cos(angle);
      shots.push({a,b,kind:a.r.element==='ice'?'ice':'aura',col:a.r.col,
        x:a.x+aim.x*35,y:a.y-75+aim.y*35,
        vx:(aim.x*co-aim.y*s)*700,vy:(aim.x*s+aim.y*co)*700,
        t:1.23,r:14});
    }
    if(!cfg.reduceFlash)addFlash(.1);
    addPopup(a.x,a.y-145,'OVERDRIVE!',a.r.col,21);
  }
  playSfx('ult');return true;
}
const v32BaseStepFighter=stepFighter;
stepFighter=function(f,dt){
  if(f?.v32Cds)for(let i=0;i<f.v32Cds.length;i++)f.v32Cds[i]=Math.max(0,f.v32Cds[i]-dt);
  return v32BaseStepFighter(f,dt);
};
function v32UpdateSkillButtons(){
  for(const button of document.querySelectorAll('#touch [data-v32skill]')){
    const idx=Number(button.dataset.v32skill);
    button.style.display=curScreen==='game'&&v32SkillCount(choice)>idx?'flex':'none';
  }
}
const v32BaseStartCombat=v32OldStartCombat;
// v32OldStartCombat above intentionally points to the V31 implementation.
startCombat=function(){
  if(!v32Owned(choice)){v32Toast('Invoca a este luchador para jugar con él.');v32OpenGacha();return;}
  const value=v32BaseStartCombat();v32UpdateSkillButtons();return value;
};

const V32_DEFAULT_LAYOUT={
  stick:{x:12,y:76,size:29},dash:{x:30,y:86,size:15},
  block:{x:71,y:85,size:15},attack:{x:88,y:83,size:20},
  one:{x:75,y:57,size:16},two:{x:88,y:52,size:16},ult:{x:94,y:25,size:16},
  extra0:{x:59,y:56,size:13},extra1:{x:61,y:34,size:13},extra2:{x:77,y:26,size:13}
};
let v32Layout=v32GetSaved(V32_TOUCH_KEY,JSON.parse(JSON.stringify(V32_DEFAULT_LAYOUT)));
for(const [key,initial]of Object.entries(V32_DEFAULT_LAYOUT)){
  const saved=v32Layout[key]||{};
  v32Layout[key]={x:Math.max(5,Math.min(95,Number(saved.x)||initial.x)),
    y:Math.max(8,Math.min(94,Number(saved.y)||initial.y)),
    size:Math.max(10,Math.min(38,Number(saved.size)||initial.size))};
}
let v32EditingKey='stick';
function v32ApplyTouchLayout(){
  const host=$('touch');if(!host)return;
  host.classList.add('v32Custom');
  const move=host.querySelector('.movePad'),fight=host.querySelector('.fightPad');
  for(const sec of [move,fight]){
    if(!sec)continue;
    sec.style.cssText='position:absolute;inset:0;width:100%;height:100%;transform:none;pointer-events:none;';
  }
  for(const [key,layout]of Object.entries(v32Layout)){
    const node=key==='stick'?$('stick'):key.startsWith('extra')?
      host.querySelector(`[data-v32skill="${key.slice(-1)}"]`):host.querySelector(`[data-k="${key}"]`);
    if(!node)continue;
    Object.assign(node.style,{left:`${layout.x}%`,top:`${layout.y}%`,right:'auto',bottom:'auto',
      width:`${layout.size}dvh`,height:`${layout.size}dvh`,transform:'translate(-50%,-50%)'});
  }
}
function v32CloseControls(){const box=$('v32ControlEditor');if(box)box.hidden=true;document.body.classList.remove('v32-modalOpen');}
function v32OpenControls(){
  const box=$('v32ControlEditor');if(!box)return;box.hidden=false;document.body.classList.add('v32-modalOpen');
  v32RenderControls();
}
function v32RenderControls(){
  const box=$('v32ControlEditor');if(!box)return;
  const selected=v32Layout[v32EditingKey];
  const names={stick:'JOYSTICK',dash:'DASH',block:'BLOQUEO',attack:'ATAQUE',one:'PODER 1',two:'PODER 2',ult:'ULTI',extra0:'SHIFT A+',extra1:'CAMPO S+',extra2:'OVERDRIVE SS+'};
  box.innerHTML=`<div class="v32-controlDialog"><header><div><span>✦ MOBILE CONTROL STUDIO</span><h2>PERSONALIZA TU COMBATE</h2></div><button id="v32CloseControls">✕ CERRAR</button></header>
    <div id="v32ControlCanvas" class="v32-controlCanvas">
      <div class="v32-controlGuide">DESLIZA LOS CONTROLES A TU GUSTO · VISTA PREVIA HORIZONTAL</div>
      ${Object.entries(v32Layout).map(([key,s])=>`<button type="button" class="v32ControlGhost ${v32EditingKey===key?'active':''}" data-control="${key}" style="left:${s.x}%;top:${s.y}%;--sz:${s.size/2.8}vmin">${key==='stick'?'✛':key==='attack'?'✦':key==='block'?'⬡':key==='ult'?'★':key==='dash'?'➤':key==='one'?'I':key==='two'?'II':key==='extra0'?'E':key==='extra1'?'R':'T'}<small>${names[key]}</small></button>`).join('')}
    </div><div class="v32-controlTools"><b id="v32SelectedControl">${names[v32EditingKey]}</b>
      <label>TAMAÑO <input id="v32ControlSize" type="range" min="10" max="38" value="${selected.size}"></label>
      <label>OPACIDAD GLOBAL <input id="v32ControlAlpha" type="range" min="35" max="100" value="${Math.round(cfg.touchAlpha*100)}"></label>
      <button id="v32ResetControls">RESTABLECER</button><button id="v32SaveControls">✓ GUARDAR CAMBIOS</button></div>
    <p>Los botones de pantalla se actualizan en el juego. Los controles de teclado siguen disponibles.</p>
  </div>`;
  box.querySelector('#v32CloseControls').onclick=v32CloseControls;
  box.querySelector('#v32ControlSize').oninput=e=>{v32Layout[v32EditingKey].size=Number(e.target.value);const item=box.querySelector(`[data-control="${v32EditingKey}"]`);if(item)item.style.setProperty('--sz',`${e.target.value/2.8}vmin`);};
  box.querySelector('#v32ControlAlpha').oninput=e=>{cfg.touchAlpha=Number(e.target.value)/100;saveCfg();};
  box.querySelector('#v32ResetControls').onclick=()=>{v32Layout=JSON.parse(JSON.stringify(V32_DEFAULT_LAYOUT));v32EditingKey='stick';v32RenderControls();};
  box.querySelector('#v32SaveControls').onclick=()=>{
    try{localStorage.setItem(V32_TOUCH_KEY,JSON.stringify(v32Layout));}catch(_){}
    v32ApplyTouchLayout();v32CloseControls();v32Toast('Controles personalizados guardados.');
  };
  for(const btn of box.querySelectorAll('[data-control]')){
    btn.onpointerdown=e=>{
      e.preventDefault();v32EditingKey=btn.dataset.control;
      box.querySelectorAll('.v32ControlGhost').forEach(x=>x.classList.toggle('active',x===btn));
      box.querySelector('#v32SelectedControl').textContent=names[v32EditingKey];
      box.querySelector('#v32ControlSize').value=v32Layout[v32EditingKey].size;
      const surface=$('v32ControlCanvas');
      const move=ev=>{const rect=surface.getBoundingClientRect();
        v32Layout[v32EditingKey].x=Math.max(5,Math.min(95,Math.round((ev.clientX-rect.left)/rect.width*100)));
        v32Layout[v32EditingKey].y=Math.max(8,Math.min(94,Math.round((ev.clientY-rect.top)/rect.height*100)));
        btn.style.left=v32Layout[v32EditingKey].x+'%';btn.style.top=v32Layout[v32EditingKey].y+'%';};
      btn.setPointerCapture(e.pointerId);move(e);btn.onpointermove=move;
      btn.onpointerup=()=>{btn.onpointermove=null;btn.onpointerup=null;};
      btn.onpointercancel=()=>{btn.onpointermove=null;btn.onpointerup=null;};
    };
  }
}
function v32Boot(){
  // Unobstructed title illustration and a quiet, shimmering bottom prompt.
  const prompt=$('pressStartBtn');const stage=$('titleTapZone');
  if(prompt&&stage){stage.append(prompt);prompt.textContent='✧ TOCA PARA COMENZAR ✧';}
  if($('aimHelp'))$('aimHelp').textContent+=' · E/R/T: EXTRAS A+/S+/SS+';
  const pcGuide=$('v31Guide')?.querySelector('.v31-guideCols section:first-child');
  if(pcGuide)pcGuide.innerHTML+='<p><b>E / R / T</b> habilidades avanzadas exclusivas de los rangos A+, S+ y SS+ del nuevo reparto.</p>';
  const b=$('v32MainGacha');if(b)b.onclick=v32OpenGacha;
  const gacha=document.createElement('section');gacha.id='v32Gacha';gacha.hidden=true;gacha.setAttribute('role','dialog');gacha.setAttribute('aria-label','Gacha de Anime Rift');document.body.append(gacha);
  const controls=document.createElement('section');controls.id='v32ControlEditor';controls.hidden=true;controls.setAttribute('role','dialog');controls.setAttribute('aria-label','Editor de controles de celular');document.body.append(controls);
  const fight=$('touch')?.querySelector('.fightPad');
  if(fight){
    for(let i=0;i<3;i++){
      const button=document.createElement('button');button.dataset.v32skill=String(i);
      button.className='v32ExtraSkill';button.innerHTML=`<b>${['E','R','T'][i]}</b><small>${['SHIFT','CAMPO','OVER'][i]}</small>`;
      button.setAttribute('aria-label',V32_SKILL_NAMES[i]);button.style.display='none';
      button.onpointerdown=ev=>{ev.preventDefault();v32UseAdvanced(p,e,i);};
      fight.append(button);
    }
  }
  v32ApplyTouchLayout();
  // The selected fighter remains immediately playable on existing saves.
  if(!v32Owned(choice))choice=1;
  const oldRandom=$('charRandomBtn')?.onclick;
  if(oldRandom)$('charRandomBtn').onclick=()=>{
    if(editingSlot===1){oldRandom();return;}
    const options=roster.filter(r=>v32Owned(r.id));choice=options[Math.floor(Math.random()*options.length)].id;
    showcaseChar=choice;renderCharScreen();playSfx('uiOk');
  };
  v32Save();
  window.addEventListener('keydown',ev=>{
    if(curScreen!=='game'||!active||paused||ev.repeat)return;
    const idx={e:0,r:1,t:2}[String(ev.key).toLowerCase()];
    if(idx===undefined)return;
    ev.preventDefault();v32UseAdvanced(p,e,idx);
  },true);
  if(!v32Boot._escape){window.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    if(!$('v32Gacha')?.hidden){e.stopImmediatePropagation();e.preventDefault();v32CloseGacha();}
    else if(!$('v32ControlEditor')?.hidden){e.stopImmediatePropagation();e.preventDefault();v32CloseControls();}
  },true);v32Boot._escape=true;}
}

/* V33: real supplied keyframes; no gacha until the next release. */
const V33_SPRITE_SOURCE='HOJAS REALES · 42 LUCHADORES';

// Every fighter is available for offline testing. A future gacha implementation
// must never make the unfinished collection logic block the current roster.
v32Owned=function(){return true;};
v32OpenGacha=function(){v32Toast('Las invocaciones estarán disponibles en otra fase.');};
// Award XP/mastery as before, but no crystals or summoning currencies.
recordMatchToProfile=v32OldRecordMatch;

const v33ProfileRender=renderProfileScreen;
renderProfileScreen=function(){
  v33ProfileRender();
  const quick=$('profBody')?.querySelector('.v31-quickActions');
  if(quick)for(const button of [...quick.querySelectorAll('button')]){
    if(/GACHA|CRISTALES|INVOCACI[ÓO]N/i.test(button.textContent))button.remove();
  }
};

const v33OriginalBoot=v32Boot;
v32Boot=function(){
  v33OriginalBoot();
  // Gacha was a phase-two concept; do not put its modal, wallet or buttons
  // into the V33 player interface. Preserve custom touch editor and A+ moves.
  $('v32Gacha')?.remove();
  $('v32MainGacha')?.remove();
  const desc=$('mainTickerDesc');
  if(desc)desc.textContent='42 luchadores nuevos con animaciones auténticas.';
  for(const button of $('touch')?.querySelectorAll('button')||[]){
    button.style.pointerEvents='auto';
  }
  const joystick=$('stick');if(joystick)joystick.style.pointerEvents='auto';
};

// Remember whether the selected fighter is a legacy atlas or one of the 42
// artist-provided sheet sequences. This is useful when diagnosing bad crops.
window.v33SpriteDebug=id=>({id,name:roster[id]?.name,
  source:id<25?'original-v31':'user-v33-sheets',
  actions:Object.fromEntries(Object.entries(frames[id]||{}).map(([k,v])=>[k,v.length]))});

const V34_MAP_DATA=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
/* Anime Rift V34 — real UI, extra arenas, local music, mobile-friendly sprites.
 * This extends the preserved V33 game. The original 25 animation sets remain intact.
 */
const V34_VERSION='034.1';
const V34_EXTRA_STAGES=[
  {name:'Ciudad de Titanes',tag:'MURALLAS EN RUINAS',color:'#e2a580',desc:'Torres monumentales, murallas y calles destruidas. Pasarelas en movimiento y polvo ambiental.',file:'ciudad_titanes.webp'},
  {name:'Puerto de los Piratas',tag:'OCÉANO INFINITO',color:'#81e6ec',desc:'Un puerto de barcos piratas, mástiles, olas luminosas y estructuras suspendidas.',file:'puerto_piratas.webp'},
  {name:'Bosque de la Luna Roja',tag:'NOCHE CARMESÍ',color:'#ff9ba9',desc:'Árboles centenarios bajo una luna roja. Hojas que vuelan y plataformas místicas.',file:'bosque_luna_roja.webp'},
  {name:'Academia de Maldiciones',tag:'DOMINIO MALDITO',color:'#d297ff',desc:'Escuela embrujada con sellos luminosos, sombras vivas y pasos dimensionados.',file:'academia_maldiciones.webp'},
  {name:'Reino de Hielo',tag:'AURORA CRIOGÉNICA',color:'#a1eeff',desc:'Montañas heladas, tormenta de nieve y puentes de cristal suspendidos.',file:'reino_hielo.webp'},
  {name:'Ciudad del Infierno',tag:'BRASAS DEL ABISMO',color:'#ffa16a',desc:'Ciudad volcánica, brasas flotantes y puentes sobre un río de magma.',file:'ciudad_infierno.webp'},
  {name:'Coliseo Celestial',tag:'COMBATE ESTELAR',color:'#ffe0a7',desc:'Ruinas celestiales, constelaciones y plataformas que flotan entre las nubes.',file:'coliseo_celestial.webp'},
  {name:'Castillo del Tiempo',tag:'RELOJ ETERNO',color:'#b8d8ff',desc:'Torre de relojería dimensional, engranajes y energía temporal ondulante.',file:'castillo_tiempo.webp'}
];

const V34_AUDIO_FILES={
  menu:[
    ['Aoi Koi Daidaiiro no Hi','Mass of Fermented Dregs','aoi koi daidaiiro no hi - mass of fermented dregs (best part looped).mp3'],
    ['Traag (Instrumental)','Bizzey / FLOWA','Bizzey - Traag ft. Jozo & Kraantje Pappie INSTRUMENTAL REMAKE [Reprod. FLOWA].mp3'],
    ['Caramelldansen','Caramella Girls','Caramella Girls - Caramelldansen HD Version (Swedish Original).mp3'],
    ['In the Pool','Playlist','in the pool.mp3'],
    ['Nuts (Instrumental)','Lil Peep / Lil Skil','LIL PEEP - Nuts Ft. Lil Skil [Instrumental] Prod. WILLIE G.mp3'],
    ['FVN!','LVL1','LVL1 - FVN! (Audio) [Cat Kitty Cat Cat Kitty Cat Cat].mp3'],
    ['Messages from the Stars','Playlist','Messages from the Stars.mp3'],
    ['Society','Pathetic','Pathetic - Society official audio.mp3'],
    ['E.T.','Toy-Box','Toy-Box - E.t (Official Audio).mp3']
  ],
  battle:[['Where’s Your Head At','Basement Jaxx',"Where's Your Head At.mp3"]],
  defeat:[['Unhappy','Playlist','unhappy (official audio).mp3'],['Nope, You’re Too Late','Playlist','Nope your too late i already died.mp3']]
};
const V34_PREFERENCES_KEY='animeRift_v34_preferences';
let v34Prefs={toast:true,shuffle:true,newSfx:false,musicEnabled:true};
try{v34Prefs={...v34Prefs,...JSON.parse(localStorage.getItem(V34_PREFERENCES_KEY)||'{}')};}catch(_){}
function v34StorePrefs(){try{localStorage.setItem(V34_PREFERENCES_KEY,JSON.stringify(v34Prefs));}catch(_){}}

/* Keep music files separate, as offline files beside index.html inside the ZIP.
   The HTML itself embeds every fighter and all eight map backgrounds. */
let v34MusicMode='none',v34LastSong='',v34BattleTriggered=false,v34MusicPlayedAt=0;
const v34MusicDeck=[];
let v34MusicTimer=null,v34ToastTimer=null,v34MusicSeed=0;
function v34TrackUrl(file){return 'audio/'+encodeURIComponent(file);}
function v34PickTrack(mode){
  const list=V34_AUDIO_FILES[mode]||[];
  const options=list.filter(x=>x[2]!==v34LastSong);
  const chosen=(options.length?options:list)[Math.floor(Math.random()*(options.length||list.length))];
  return chosen||null;
}
function v34Gain(){return v34Prefs.musicEnabled?Math.max(0,Math.min(1,cfg.masterVol*cfg.musicVol))*.84:0;}
function v34UpdateVolumes(){for(const item of v34MusicDeck){if(item.element)item.element.volume=v34Gain()*item.mix;}}
function v34ShowSong(song){
  const toast=$('v34NowPlaying');if(!toast||!v34Prefs.toast||!song)return;
  toast.querySelector('.v34-songTitle').textContent=song[0];
  toast.querySelector('.v34-songArtist').textContent=song[1];
  toast.classList.add('visible');
  toast.querySelector('.v34-songProgress').style.animation='none';
  void toast.offsetWidth;
  toast.querySelector('.v34-songProgress').style.animation='v34SongProgress 5.8s linear forwards';
  clearTimeout(v34ToastTimer);v34ToastTimer=setTimeout(()=>toast.classList.remove('visible'),5800);
}
function v34StopAudio(){
  if(v34MusicTimer)clearTimeout(v34MusicTimer);
  v34MusicTimer=null;
  for(const track of v34MusicDeck){try{track.element.pause();track.element.src='';}catch(_){}}
  v34MusicDeck.length=0;
}
function v34StartTrack(song){
  if(!song||!v34Prefs.musicEnabled)return;
  let el;
  try{el=new Audio(v34TrackUrl(song[2]));}catch(_){return;}
  el.preload='metadata';el.loop=false;el.volume=0;
  const track={element:el,mix:0,song};
  v34MusicDeck.push(track);v34MusicPlayedAt=performance.now();v34LastSong=song[2];
  const promise=el.play();if(promise&&promise.catch)promise.catch(()=>{});
  v34ShowSong(song);
  const time=performance.now();
  function fade(){
    const u=Math.min(1,(performance.now()-time)/1750);
    track.mix=u;
    for(const old of [...v34MusicDeck])if(old!==track)old.mix=Math.max(0,1-u);
    v34UpdateVolumes();
    if(u<1)requestAnimationFrame(fade);
    else for(const old of [...v34MusicDeck])if(old!==track){old.element.pause();v34MusicDeck.splice(v34MusicDeck.indexOf(old),1);}
  }
  requestAnimationFrame(fade);
  el.addEventListener('ended',()=>{
    if(v34MusicDeck.includes(track)&&v34MusicMode==='menu')v34StartTrack(v34PickTrack('menu'));
    else if(v34MusicDeck.includes(track)&&v34MusicMode==='defeat')v34StartTrack(v34PickTrack('defeat'));
  });
  el.addEventListener('error',()=>{if(v34MusicDeck.includes(track))v34ShowMissingAudioOnce();},{once:true});
}
let v34MissingNotified=false;
function v34ShowMissingAudioOnce(){
  if(v34MissingNotified)return;
  v34MissingNotified=true;
  if(typeof v31Toast==='function')v31Toast('Música no encontrada: abre index.html dentro de la carpeta completa del ZIP.');
}
function v34SetBgm(mode){
  if(mode===v34MusicMode)return;
  v34MusicMode=mode;
  if(mode==='menu'){
    v34BattleTriggered=false;
    v34StartTrack(v34PickTrack('menu'));
  }else if(mode==='defeat')v34StartTrack(v34PickTrack('defeat'));
  else{
    for(const item of v34MusicDeck){item.element.pause();}
    v34MusicDeck.length=0;
    if(mode==='battle')v34BattleTriggered=false;
  }
}
function v34AudioMonitor(){
  v34UpdateVolumes();
  if(v34MusicMode==='menu'&&v34MusicDeck.length){
    const a=v34MusicDeck[v34MusicDeck.length-1].element;
    if(!a.paused&&a.duration&&a.currentTime>a.duration-1.8)v34StartTrack(v34PickTrack('menu'));
  }
  if(v34MusicMode==='battle'&&!v34BattleTriggered&&active&&p&&e&&
    (matchStats.duration>26||p.pct+e.pct>120||p.hp<150||e.hp<150)){
    v34BattleTriggered=true;v34StartTrack(V34_AUDIO_FILES.battle[0]);
  }
}
const v34OldSfx=playSfx;
playSfx=function(name){
  if(!v34Prefs.newSfx||cfg.sfxVol<.02)return;
  // Clean, short filtered effects replace the previous abrasive 8-bit stack.
  if(name==='uiMove')return;
  if(['uiOk','uiBack','uiSlash'].includes(name)){
    playTone('sine',name==='uiBack'?420:630,name==='uiBack'?330:820,.065,.038);return;
  }
  if(['hit','heavy','break','ko','parry'].includes(name)){
    const heavy=['heavy','break','ko'].includes(name);
    playNoise(heavy?.12:.07,heavy?.09:.042,heavy?250:550);
    playTone('sine',heavy?195:530,heavy?65:250,heavy?.19:.08,heavy?.065:.045);
    return;
  }
  if(['jump','djump','dash','ice','star','ult','rift'].includes(name))
    playTone('sine',name==='ult'?220:550,name==='ult'?590:790,.12,.06);
};

/* The V33 walking silhouette was deliberately painted TWICE, creating
 * ghosting on mobile. V34 draws exactly one physical sprite. */
paintPixelFighter=function(ctx,id,x,ground,size,t,opts={}){
  v32EnsureAtlas(id);
  const chr=roster[id],set=frames[id];if(!chr||!set)return false;
  const pose=selectPreviewPose(id,t,opts.state||'idle');
  const fr=pose.fr,im=fr?.[0];if(!im?.naturalWidth)return false;
  // V29's per-fighter visual fitting was accidentally skipped by V34.
  // Reuse the measured silhouette scale; it prevents Rem and tall atlas cells
  // from dwarfing the rest of the cast in previews.
  const sizeRatio=(v29VisualScale[id]||1)*(id===1?.74:id>=25?.80:.94);
  const height=size*sizeRatio;
  const moving=pose.state==='walk';
  const lift=pose.state==='jump'?height*.12:0;
  const bob=Math.sin(t*(moving?11:3.5)+id)*Math.min(3,height*.012);
  const width=height*fr[2]/Math.max(1,fr[3]);
  ctx.save();ctx.fillStyle=chr.col+'59';ctx.beginPath();
  ctx.ellipse(x,ground+2,height*.26,Math.max(3,height*.024),0,0,Math.PI*2);ctx.fill();
  ctx.translate(x,ground-lift-bob);
  if(opts.flip)ctx.scale(-1,1);
  ctx.imageSmoothingEnabled=false;
  blitFrame(ctx,fr,-width*(fr[1]??.5),-height,width,height);
  ctx.restore();return true;
};
const v34DrawSpriteV33=drawSprite;
drawSprite=function(ctx,f,x,y,scale,t){
  if(f&&f.id>=25)scale*=.79;
  return v34DrawSpriteV33(ctx,f,x,y,scale,t);
};

// The old portrait routine painted an entire blocky city *on top of* the
// intended selection/results artwork. Keep just one animated, fitted fighter;
// the neon rings and illustrated stage are real CSS layers underneath it.
const v34OldPortrait=drawPortraitCanvas;
drawPortraitCanvas=function(target,id,t,win=false,state='idle'){
  if(!['charPoseP1','charPoseP2','resPoseCv'].includes(target))
    return v34OldPortrait(target,id,t,win,state);
  const scene=prepareSceneCanvas(target);if(!scene)return;
  const {ctx,w,h}=scene;
  const results=target==='resPoseCv';
  const floor=h*(results?.88:.84);
  const size=Math.min(h*(results?.97:.89),w*(results?1.18:1.65));
  paintPixelFighter(ctx,id,w*.5,floor,size,t,{flip:target==='charPoseP2',
    state:win?'combat_idle':state});
};

/* Conservative V33 sprite audit: replace visibly incomplete keyed frames with
 * the nearest complete pose FROM THE SAME ACTION, never a random action. */
const v34Audited=new Set();
function v34AuditNewFighter(id){
  if(id<25||v34Audited.has(id))return;
  const actions=frames[id],image=V32_ATLAS_IMAGES.get(id);
  if(!actions||!image?.naturalWidth)return;
  const cvs=document.createElement('canvas');cvs.width=136;cvs.height=138;
  const ctx=cvs.getContext('2d',{willReadFrequently:true});if(!ctx)return;
  const cache=new Map();
  const score=fr=>{
    const k=fr[4]+','+fr[5];if(cache.has(k))return cache.get(k);
    ctx.clearRect(0,0,136,138);ctx.drawImage(image,fr[4],fr[5],136,138,0,0,136,138);
    const px=ctx.getImageData(0,0,136,138).data;
    let total=0,core=0,top=0,bottom=0;
    for(let y=10;y<133;y+=3)for(let x=15;x<122;x+=3){
      const alpha=px[(y*136+x)*4+3];if(alpha<100)continue;
      total++;if(x>30&&x<105&&y>25&&y<118)core++;
      if(y<74)top++;if(y>87)bottom++;
    }
    const value={total,core,top,bottom};cache.set(k,value);return value;
  };
  for(const [state,seq]of Object.entries(actions)){
    if(!Array.isArray(seq)||seq.length<3)continue;
    const scores=seq.map(score),ordered=scores.map(s=>s.core).sort((a,b)=>a-b);
    const median=ordered[Math.floor(ordered.length/2)];
    if(median<26)continue;
    const good=seq.map((fr,i)=>({fr,i,s:scores[i]})).filter(x=>
      x.s.core>=Math.max(24,median*.55)&&x.s.top>=5&&x.s.bottom>=5);
    if(!good.length)continue;
    seq.forEach((fr,i)=>{
      const s=scores[i];if(s.core>=Math.max(21,median*.38)&&s.top>=3&&s.bottom>=3)return;
      const nearest=good.reduce((a,b)=>Math.abs(b.i-i)<Math.abs(a.i-i)?b:a,good[0]);
      seq[i]=nearest.fr;
    });
  }
  v34Audited.add(id);
}

/* Waguri's native V31 atlas contains low-alpha dark hair. Reconstruct the
 * semi-transparent hair pigment without changing the 25 animation timings. */
let v34WaguriAtlasReady=false;
function v34FixWaguriHair(){
  if(v34WaguriAtlasReady)return;
  const image=frames[0]?.idle?.[0]?.[0];if(!image?.naturalWidth)return;
  const cv=document.createElement('canvas');cv.width=image.naturalWidth;cv.height=image.naturalHeight;
  const cx=cv.getContext('2d',{willReadFrequently:true});
  cx.drawImage(image,0,0);const img=cx.getImageData(0,0,cv.width,cv.height),pix=img.data;
  const cw=136,ch=138,cols=Math.floor(cv.width/cw);
  for(let row=0;row<Math.floor(cv.height/ch);row++)for(let col=0;col<cols;col++){
    const ox=col*cw,oy=row*ch;
    for(let y=13;y<93;y++)for(let x=22;x<115;x++){
      const index=((oy+y)*cv.width+ox+x)*4;
      const a=pix[index+3],r=pix[index],g=pix[index+1],b=pix[index+2];
      // Source WebP retained the original RGB under some *zero-alpha* hair
      // pixels. Recover burgundy-tinted strands without making the neutral
      // gray matte/background square opaque (the cause of dark ghost boxes).
      const hairTone=r>12&&r<115&&g<103&&b<129&&
        r-g>1&&b-g>=0&&r<g*1.8;
      if(hairTone&&a<=17){
        pix[index+3]=255;
      }else if(hairTone&&a<245){
        pix[index+3]=Math.min(255,Math.max(232,a*1.7));
      }
    }
  }
  cx.putImageData(img,0,0);
  // The shared renderer intentionally checks HTMLImageElement-like readiness.
  // Canvas has width/height but no naturalWidth/complete by default; replacing
  // Waguri's atlas with a bare canvas made EVERY Waguri frame disappear.
  cv.naturalWidth=cv.width;
  cv.naturalHeight=cv.height;
  cv.complete=true;
  for(const seq of Object.values(frames[0]||{}))for(const fr of seq)if(fr[0]===image)fr[0]=cv;
  v34WaguriAtlasReady=true;
}

const v34NewStageImages=[];
// Exact-painted platform cutouts taken from each level's own background.
// Source coordinates refer to the 1440 x 810 illustrated stage art; unlike
// the old purple rectangles, wood/stone/ice/metal really belong to the world.
const V34_PLATFORM_CROPS=[
  [[578,241,285,74],[330,408,221,79]],    // Titanes: carved limestone
  [[596,180,247,74],[342,271,222,76]],    // Piratas: brass-bound timber
  [[549,187,342,104],[298,374,288,92]],   // Luna Roja: shrine beams / moss
  [[617,222,211,76],[414,322,195,65]],    // Academia: glowing runic stone
  [[566,208,313,107],[251,319,297,103]], // Hielo: snow-covered crystal
  [[522,227,394,98],[97,358,353,103]],    // Infierno: steel and ember rails
  [[604,217,244,83],[364,306,227,81]],    // Celestial: gilded marble
  [[572,230,321,103],[179,317,297,102]]  // Tiempo: brass clockwork
];
// Silhouette of the floating platforms, not a rectangular crop of sky.
const V34_PLATFORM_OUTLINE=[
  [0.02,.12,.98,.12,1,.33,.90,.41,.83,.64,.61,.69,.53,.96,.42,.75,.18,.67,.08,.42],
  [.03,.10,.96,.10,1,.31,.91,.40,.83,.77,.70,.62,.51,.74,.30,.68,.16,.78,.10,.43],
  [.02,.24,.97,.24,.99,.40,.90,.52,.84,.77,.65,.63,.49,.88,.34,.65,.11,.77,.03,.52],
  [.02,.16,.98,.16,1,.40,.86,.55,.68,.61,.51,.79,.36,.59,.14,.55,.02,.37],
  [.02,.11,.98,.11,.98,.36,.87,.52,.78,.82,.56,.99,.40,.85,.21,.61,.08,.57,.02,.35],
  [.02,.14,.98,.14,1,.35,.90,.48,.81,.72,.61,.67,.51,.87,.38,.64,.17,.75,.02,.43],
  [.02,.11,.98,.11,1,.32,.90,.49,.78,.63,.58,.79,.44,.82,.25,.62,.06,.48],
  [.02,.13,.98,.13,1,.31,.92,.47,.79,.70,.65,.77,.48,.94,.33,.80,.15,.66,.03,.42]
];
function v34DrawPaintedPlatform(i,x,y,w){
  const kind=stage-4,art=v28StageArt[stage];
  const crop=V34_PLATFORM_CROPS[kind]?.[(i-1)%2];
  if(!art?.naturalWidth||!crop){
    c.save();c.fillStyle=stages[stage].trim+'bb';c.fillRect(x,y,w,3);c.restore();return;
  }
  const [sx,sy,sw,sh]=crop;
  const h=Math.max(36,Math.min(87,w*sh/sw));
  const outline=V34_PLATFORM_OUTLINE[kind];
  c.save();c.beginPath();
  for(let p=0;p<outline.length;p+=2){
    const xx=x+w*outline[p],yy=y-5+h*outline[p+1];
    if(p===0)c.moveTo(xx,yy);else c.lineTo(xx,yy);
  }
  c.closePath();c.clip();c.imageSmoothingEnabled=true;
  if(cfg.quality==='high'){
    c.shadowColor=stages[stage].trim+'aa';c.shadowBlur=8;
  }
  c.drawImage(art,sx,sy,sw,sh,x,y-5,w,h);
  c.restore();
  // Tiny contact edge is aligned to collision, not floating 12px above it.
  c.save();c.globalAlpha=.37;c.strokeStyle=stages[stage].trim;c.lineWidth=1.3;
  c.beginPath();c.moveTo(x+7,y);c.lineTo(x+w-7,y);c.stroke();c.restore();
}
function v34InstallStages(){
  if(stages.length>=12)return;
  for(let i=0;i<V34_EXTRA_STAGES.length;i++){
    const st=V34_EXTRA_STAGES[i];
    const num=i+4;const ground=570;
    const platforms=[[75,ground,3450],[180,445-i%3*14,300],[580,346+i%2*19,278],
      [940,448-i%2*20,260],[1315,356+i%3*21,272],[1670,288+i%3*24,234],
      [1975,409-i%2*35,295],[2350,464-i%3*22,275],
      [2710,346+i%2*15,285],[3105,436-i%2*24,288],[1090,246+i%2*18,195]];
    stages.push({name:st.name,c0:'#141431',c1:'#763d84',trim:st.color,
      tags:[st.tag,'12 PLATAFORMAS · 3600 M'],desc:st.desc,plats:platforms});
    v28BasePlats.push(platforms.map(x=>x.slice()));
    v28PlatformDelta.push(platforms.map(()=>({dx:0,dy:0})));
    v28Motions.push({2:[32,22,.55],3:[55,14,.7],5:[88,35,.54],7:[52,29,.66],8:[76,18,.61],10:[51,27,.7]});
    scenery.push(null);sceneryUsage.push(0);
    const image=new Image();image.decoding='async';
    image.src=V34_MAP_DATA[i];v28StageArt.push(image);v34NewStageImages.push(image);
    image.onload=()=>{if(curScreen==='stage')renderStageScreen();};
  }
}
const v34PrevDrawPlatforms=drawPlatforms;
drawPlatforms=function(){
  if(stage<4)return v34PrevDrawPlatforms();
  const st=stages[stage];if(!st)return;
  const now=performance.now()/1000;
  for(let i=1;i<st.plats.length;i++){
    const [x,y,w]=st.plats[i];if(x+w<camX-870||x>camX+870)continue;
    if(!v28PlatformOn(i,now))continue;
    v34DrawPaintedPlatform(i,x,y,w);
  }
};
const v34PrevDrawArena=drawArena;
drawArena=function(t){
  v34PrevDrawArena(t);
  if(stage<4||cfg.quality==='low'||!cfg.particles)return;
  const count=cfg.quality==='high'?85:35;
  const shade=['#cba389','#65ecf5','#ff9ab0','#bc86fe','#d9f7ff','#ffa15e','#ffdea2','#b9d1ff'][stage-4];
  c.save();
  for(let i=0;i<count;i++){
    let x=((i*127.7+t*(stage===8?17:25+i%7*5))%1330)-20;
    let y=((i*88.5+t*(stage===8?45:stage===9?-36:18+i%4*8))%800)-30;
    if(stage===8)y=750-y; // rising embers
    const a=.22+.36*Math.abs(Math.sin(t*(.8+i%4*.1)+i));
    c.globalAlpha=a;c.fillStyle=shade;
    if(stage===5||stage===8){c.beginPath();c.arc(x,y,1.8+i%3,0,Math.PI*2);c.fill();}
    else if(stage===6||stage===10){c.save();c.translate(x,y);c.rotate(t+i);c.fillRect(-3,-1,7,3);c.restore();}
    else c.fillRect(x,y,2+i%3,2+i%3);
  }
  if(stage===11){
    c.globalAlpha=.11+.08*Math.sin(t*2);c.lineWidth=5;c.strokeStyle=shade;
    c.beginPath();c.arc(640,295,230,0,Math.PI*2);c.stroke();
  }
  c.restore();
};

function v34StageUi(){
  const wrap=$('stageThumbs');if(!wrap)return;
  wrap.classList.add('v34StageThumbs');
  const panel=$('stageInfoPanel');panel.classList.add('v34StageInfo');
  const backdrop=$('stagePreviewCv');if(backdrop)backdrop.classList.add('v34StageCanvas');
  const st=stages[stage],im=v28StageArt[stage];
  if(im?.naturalWidth)$('screen-stage').style.setProperty('--v34-stage-image',`url("${im.src}")`);
  const name=$('stageInfoName');if(name)name.style.color=st.trim;
  $('stageInfoTags').innerHTML=st.tags.map(t=>`<span class="stageTag">${t}</span>`).join('');
  // The graph uses world positions in [0,3600], not canvas coordinates.
  $('platDiagram').innerHTML=st.plats.map(([x,y,w],i)=>
    `<div style="position:absolute;left:${(x/WORLD_WIDTH*100).toFixed(2)}%;width:${(w/WORLD_WIDTH*100).toFixed(2)}%;top:${Math.max(0,Math.min(94,(y-170)/480*100)).toFixed(1)}%;height:${i?4:7}px;background:${i?'#a876f9':st.trim};border-radius:5px;box-shadow:0 0 7px ${st.trim}"></div>`).join('');
  // Thumbnail canvases initially exist before the eight large paintings finish
  // decoding. Refresh every newly loaded image instead of showing placeholders.
  for(let i=4;i<stages.length;i++){
    const painting=v28StageArt[i],cv=wrap.children[i]?.querySelector('canvas');
    if(painting?.naturalWidth&&cv)renderStageSnapshot(cv,i,0);
  }
  [...wrap.children].forEach((b,i)=>{b.setAttribute('aria-label',stages[i].name);});
}
const v34OriginalStageUi=renderStageScreen;
renderStageScreen=function(){v34OriginalStageUi();v34StageUi();};

const v34OriginalCharUi=renderCharScreen;
renderCharScreen=function(){
  v34OriginalCharUi();
  const f=$('v32UniverseFilter');if(f){f.setAttribute('aria-label','Filtrar por universo de anime');}
  const fav=$('v31FavoriteBtn')||$('v31CharFavorite');if(fav)fav.title='Guardar luchador favorito en tu perfil';
};

const v34OriginalConfigUi=renderConfigTab;
renderConfigTab=function(){
  v34OriginalConfigUi();
  if(curCfgTab==='audio'){
    const b=$('cfgBody');const row=document.createElement('div');row.className='v34AudioExtra';
    row.innerHTML=`<div><b>REPRODUCTOR MUSICAL · 12 TEMAS</b><small>9 canciones en el menú · 1 durante el combate intenso · 2 para la derrota. Reproducción local sin conexión.</small></div>
      <label><input type="checkbox" id="v34MusicEnabled" ${v34Prefs.musicEnabled?'checked':''}> Música</label>
      <label><input type="checkbox" id="v34SongToast" ${v34Prefs.toast?'checked':''}> Avisar canción</label>
      <label><input type="checkbox" id="v34NewSfx" ${v34Prefs.newSfx?'checked':''}> SFX nuevos</label>
      <button id="v34NextSong">⏭ SIGUIENTE</button>`;
    b.prepend(row);
    row.querySelector('#v34MusicEnabled').onchange=e=>{
      v34Prefs.musicEnabled=e.target.checked;v34StorePrefs();
      if(v34Prefs.musicEnabled){v34MusicMode='none';v34SetBgm(curScreen==='main'?'menu':'none');}
      else v34StopAudio();
    };
    row.querySelector('#v34SongToast').onchange=e=>{v34Prefs.toast=e.target.checked;v34StorePrefs();};
    row.querySelector('#v34NewSfx').onchange=e=>{v34Prefs.newSfx=e.target.checked;v34StorePrefs();};
    row.querySelector('#v34NextSong').onclick=()=>v34StartTrack(v34PickTrack('menu'));
  }
};

let v34MenuRaf=0,v34LastMenuDraw=0;
function v34PaintMenu(now){
  v34MenuRaf=requestAnimationFrame(v34PaintMenu);
  if(document.body.classList.contains('v60')&&curScreen==='title')return;
  if(!['title','main'].includes(curScreen))return;
  const fps=(cfg.quality==='low'||cfg.fpsCap===30)?30:60;
  if(now-v34LastMenuDraw<1000/fps)return;v34LastMenuDraw=now;
  const el=$(curScreen==='title'?'v34TitleHeroes':'v34MainHeroes');if(!el)return;
  const ctx=el.getContext('2d'),w=el.width,h=el.height,t=now/1000;
  ctx.clearRect(0,0,w,h);
  const splash=curScreen==='title';
  // V30 already provides the hand-illustrated floating platform, separately
  // from the characters. V34 accidentally replaced it with a 3px ellipse.
  if(v30MenuPodium?.naturalWidth){
    ctx.save();ctx.globalAlpha=.98;ctx.imageSmoothingEnabled=true;
    const breathe=Math.sin(t*.8)*2;
    ctx.drawImage(v30MenuPodium,0,breathe,w,h);ctx.restore();
  }else{
    ctx.save();ctx.strokeStyle='#f6b2ff';ctx.lineWidth=4;
    ctx.shadowColor='#cb48ff';ctx.shadowBlur=20;
    ctx.beginPath();ctx.ellipse(w*.77,h*.80,w*.27,19,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  }
  const guest=25+Math.floor(t/24)%42;
  const lineup=splash?[
    [2,.83,.74,.50,0]
  ]:[
    [3,.57,.76,.32,0],[1,.69,.75,.51,0],
    [0,.87,.75,.53,1],[guest,.95,.77,.29,1]
  ];
  for(const [id,xx,yy,ss,fl]of lineup){
    const character=roster[id];if(!character)continue;
    v32EnsureAtlas(id);
    paintPixelFighter(ctx,id,w*xx,h*yy,h*ss,t+id*.71,
      {flip:!!fl,state:Math.floor(t/3+id)%3===0?'combat_idle':'idle'});
  }
}
function v34MakeHeroCanvas(id,target){
  if($(id))return;
  const cv=document.createElement('canvas');cv.id=id;cv.className='v34HeroCanvas';
  cv.width=1280;cv.height=720;cv.setAttribute('aria-label','Personajes animados de varios universos');
  $(target).append(cv);
}

let v34ResultsRaf=0;
function v34AnimateResults(now){
  v34ResultsRaf=requestAnimationFrame(v34AnimateResults);
  const node=$('result');if(!node||node.style.display!=='flex')return;
  if((Math.floor(now/34)%2)!==0)return;
  const defeated=ko?.label==='DERROTA';
  // Show *your* fighter in both results. The defeated player's character
  // should not silently switch to the winning CPU's portrait.
  const id=p?.id??choice;
  drawPortraitCanvas('resPoseCv',id,now/1000,!defeated,defeated?'hurt':'combat_idle');
}
function v34ResultsVisibility(){
  const overlay=$('result');
  const activeNow=overlay.style.display==='flex';
  overlay.classList.toggle('v34Defeat',activeNow&&ko?.label==='DERROTA');
  overlay.classList.toggle('v34Victory',activeNow&&ko?.label!=='DERROTA');
  if(!activeNow)return;
  v34SetBgm(ko?.label==='DERROTA'?'defeat':'victory');
}

function v34Boot(){
  v34InstallStages();
  I18N.es.pressStart='✧ TOCA PARA COMENZAR ✧';
  I18N.en.pressStart='✧ TAP TO START ✧';
  // First-run auto selection: a low-memory phone should not boot with costly
  // shadows or a 60-FPS ceiling. An existing saved choice always wins.
  let previouslyConfigured=true;
  try{previouslyConfigured=!!localStorage.getItem(CFG_KEY);}catch(_){}
  if(!previouslyConfigured&&navigator.deviceMemory&&navigator.deviceMemory<=2){
    cfg.quality='low';cfg.fpsCap=30;cfg.shadows=false;cfg.particles=false;
    saveCfg();
  }
  applyLang();
  // Remove obsolete title and developer/keyboard banners, not gameplay labels.
  const titlePrompt=$('pressStartBtn');if(titlePrompt)titlePrompt.textContent='✧ TOCA PARA COMENZAR ✧';
  const topTitle=$('screen-title');topTitle?.classList.add('v34Title');
  $('screen-main')?.classList.add('v34Main');
  const nav=$('mainCmdRail');nav?.classList.add('v34Rail');
  const mainShowcase=$('screen-main')?.querySelector('.mainShowcase');
  if(mainShowcase)v34MakeHeroCanvas('v34MainHeroes',mainShowcase.id||(mainShowcase.id='v34MainShowcase'));
  const titleStage=$('screen-title')?.querySelector('.titleStage');
  if(titleStage)v34MakeHeroCanvas('v34TitleHeroes',titleStage.id||(titleStage.id='v34TitleStage'));
  // Keep all six menu actions as the original functional buttons.
  [...nav.querySelectorAll('[data-nav]')].forEach((b,i)=>{
    b.querySelector('.cmdNum').textContent=String(i+1).padStart(2,'0');
    b.setAttribute('aria-label',b.querySelector('.cmdLabel').textContent);
  });
  const toast=document.createElement('div');toast.id='v34NowPlaying';toast.setAttribute('aria-live','polite');
  toast.innerHTML='<span class="v34-musicIcon">♫</span><div><small>AHORA SUENA</small><strong class="v34-songTitle"></strong><span class="v34-songArtist"></span></div><div class="v34-songProgress"></div>';
  document.body.append(toast);
  setBgm=v34SetBgm;
  const originalGoScreen=goScreen;
  goScreen=function(target,opts){
    if($('result')?.style.display==='flex')$('result').style.display='none';
    const result=originalGoScreen(target,opts);
    if(target==='main'||target==='title')v34SetBgm('menu');
    else if(target==='config'||target==='profile'||target==='collection'||target==='char'||target==='stage'||target==='mode'){
      if(!active&&v34MusicMode!=='menu')v34SetBgm('menu');
    }
    return result;
  };
  const overlay=$('result');if(overlay){
    new MutationObserver(v34ResultsVisibility).observe(overlay,{attributes:true,attributeFilter:['style']});
  }
  // Build stage cards only AFTER stage objects and their art exist.
  if($('stageThumbs'))$('stageThumbs').innerHTML='';
  for(const id of [0,1,...Array.from({length:42},(_,i)=>i+25)]){
    if(id<25)continue;
    const image=V32_ATLAS_IMAGES.get(id);
    if(image)image.addEventListener('load',()=>v34AuditNewFighter(id),{once:true});
  }
  const waguri=frames[0]?.idle?.[0]?.[0];
  if(waguri?.complete)v34FixWaguriHair();
  else waguri?.addEventListener('load',v34FixWaguriHair,{once:true});
  requestAnimationFrame(v34PaintMenu);
  requestAnimationFrame(v34AnimateResults);
  setInterval(v34AudioMonitor,1200);
  // V34 profile continues to use existing saved statistics, favorite and skin editor.
  window.v34Debug=()=>({version:V34_VERSION,roster:roster.length,stages:stages.length,
    auditedSprites:v34Audited.size,waguriRepaired:v34WaguriAtlasReady,
    track:v34LastSong,mode:v34MusicMode,touchEditor:!!$('v32ControlEditor')});
}

const V35_CLEAN_MAP_DATA=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
const V35_HERO_DATA="[asset redacted]";
const V35_BUTTON_DATA="[asset redacted]";
const V35_AUDIO_DATA={};
/* V35: repaired illustrated scene, faithful menu heroes, embedded soundtrack,
   and stage platforms extracted from the visible painting rather than clones. */
const V35_VERSION='035';
const v35Heroes=new Image();
v35Heroes.src=V35_HERO_DATA;
let v35OriginalArenas=[];
let v35MenuLast=0;

// A direct HTML file has no sibling audio directory. Every MP3 is available
// as a data URL; the ZIP still provides the originals for future editing.
v34TrackUrl=function(file){
  return V35_AUDIO_DATA[file] || 'audio/'+encodeURIComponent(file);
};
v34ShowMissingAudioOnce=function(){
  if(v34MissingNotified)return;
  v34MissingNotified=true;
  if(typeof v31Toast==='function')v31Toast('No se pudo reproducir esta pista. Prueba otro tema desde Configuración.');
};

// Atlas coordinates are 136x138. The existing zero-alpha pixels preserve
// their original burgundy RGB. Restore those strands while not painting the
// neutral gray transparent checker/background into a solid rectangle.
v34FixWaguriHair=function(){
  if(v34WaguriAtlasReady)return;
  const image=frames[0]?.idle?.[0]?.[0];
  if(!image?.naturalWidth)return;
  const cv=document.createElement('canvas');cv.width=image.naturalWidth;cv.height=image.naturalHeight;
  const cx=cv.getContext('2d',{willReadFrequently:true});cx.drawImage(image,0,0);
  const imageData=cx.getImageData(0,0,cv.width,cv.height),px=imageData.data;
  let recovered=0;
  for(let cy=0;cy<Math.floor(cv.height/138);cy++)for(let col=0;col<Math.floor(cv.width/136);col++){
    const ox=col*136,oy=cy*138;
    for(let y=12;y<106;y++){
      const candidates=[];
      for(let x=17;x<119;x++){
        const j=((oy+y)*cv.width+ox+x)*4;
        const [r,g,b]=[px[j],px[j+1],px[j+2]];
        const burgundy=r>=g+2&&b>=g&&r>12&&r<135&&g<115&&b<145;
        if(burgundy)candidates.push(x);
      }
      if(candidates.length<5)continue;
      const left=Math.max(17,candidates[0]),right=Math.min(118,candidates[candidates.length-1]);
      for(let x=left;x<=right;x++){
        const j=((oy+y)*cv.width+ox+x)*4;
        const [r,g,b,a]=[px[j],px[j+1],px[j+2],px[j+3]];
        if(a>245)continue;
        const burgundy=r>=g+2&&b>=g&&r>12&&r<135&&g<115&&b<145;
        // Dark pixels between two verified hair strands belong to the hair,
        // not to the transparent exterior matte around the silhouette.
        const insideHair=x>left+2&&x<right-2&&y<86&&r>=9&&r<83&&g<75&&b<96;
        if(!burgundy&&!insideHair)continue;
        px[j+3]=burgundy?255:Math.max(235,a);
        recovered++;
      }
    }
  }
  cx.putImageData(imageData,0,0);
  cv.naturalWidth=cv.width;cv.naturalHeight=cv.height;cv.complete=true;
  for(const seq of Object.values(frames[0]||{}))for(const frame of seq)if(frame[0]===image)frame[0]=cv;
  v34WaguriAtlasReady=true;
  window.v35WaguriPixelsRecovered=recovered;
};

// Keep combat-sheet silhouettes in proportion with the approved portraits.
const v35PriorPortrait=drawPortraitCanvas;
drawPortraitCanvas=function(target,id,t,win=false,state='idle'){
  if(target!=='charPoseP1'&&target!=='charPoseP2'&&target!=='resPoseCv')
    return v35PriorPortrait(target,id,t,win,state);
  const scene=prepareSceneCanvas(target);if(!scene)return;
  const {ctx,w,h}=scene,results=target==='resPoseCv';
  const foot=h*(results?.89:.80);
  const height=Math.min(h*(results?.91:.67),w*(results?1.05:1.24));
  paintPixelFighter(ctx,id,w*.5,foot,height,t,{flip:target==='charPoseP2',
    state:win?'combat_idle':state});
};

// These are the actual floating ledges painted into each map, not decorative
// purple geometry. Coordinates are taken from its native 1440x810 illustration.
// The first entry is the highest centre ledge, followed by lower side ledges.
const V35_FLOATING_PLATFORM_CROPS=[
  [[578,241,285,74],[113,318,222,66],[1103,314,226,75],[330,408,221,79],[896,412,221,79]],
  [[596,180,247,74],[142,270,231,75],[1056,266,233,73],[342,271,222,76],[903,271,216,76]],
  [[549,187,342,104],[145,345,255,90],[1074,338,252,95],[298,374,288,92],[889,372,280,91]],
  [[617,222,211,76],[163,316,215,69],[1092,318,206,66],[414,322,195,65],[867,322,193,65]],
  [[566,208,313,107],[159,319,297,103],[1019,319,295,103],[251,319,297,103],[883,319,294,103]],
  [[522,227,394,98],[97,358,353,103],[1003,360,336,99],[312,366,287,98],[862,367,287,98]],
  [[604,217,244,83],[131,307,225,78],[1091,308,227,78],[364,306,227,81],[854,307,229,81]],
  [[572,230,321,103],[179,317,297,102],[994,318,288,101],[357,370,277,90],[835,372,284,91]]
];
const v35StageConfig=[];
function v35AdjustPlatforms(){
  for(let n=0;n<8;n++){
    const st=stages[n+4];if(!st)continue;
    const crops=V35_FLOATING_PLATFORM_CROPS[n];
    // Match the painted scene at neutral camera: 1.085x image, -28% width overscan.
    // Collision y is precisely the platform's top contact edge.
    const gamePlats=[[0,593,1280]];
    for(const [sx,sy,sw] of crops){
      const worldX=Math.max(-45,Math.round(sx*1.085-79));
      const worldY=Math.round(sy*1.085-34);
      gamePlats.push([worldX,worldY,Math.round(sw*1.085)]);
    }
    st.plats=gamePlats;
    st.tags=[V34_EXTRA_STAGES[n].tag,'5 PLATAFORMAS ILUSTRADAS · DINÁMICAS'];
    v28BasePlats[n+4]=gamePlats.map(p=>p.slice());
    v28PlatformDelta[n+4]=gamePlats.map(()=>({dx:0,dy:0}));
    // Small, visible independent motions; physics uses the very same st.plats.
    v28Motions[n+4]={1:[18,10,.62],2:[12,14,.76],3:[16,10,.70],4:[20,11,.57],5:[18,11,.68]};
    v35StageConfig.push({index:n+4,count:gamePlats.length});
  }
}
// A clean image contains no static copies of the floaters. Keep originals for
// slicing out the stone/wood/ice art and for the stage-selection thumbnails.
function v35InstallCleanArenas(){
  v35OriginalArenas=v28StageArt.slice(4,12);
  V35_CLEAN_MAP_DATA.forEach((src,n)=>{
    const clean=new Image();clean.decoding='async';clean.src=src;
    v28StageArt[n+4]=clean;
    clean.onload=()=>{if(curScreen==='stage')renderStageScreen();};
  });
}
v34DrawPaintedPlatform=function(i,x,y,w){
  const map=stage-4,source=v35OriginalArenas[map];
  const crop=V35_FLOATING_PLATFORM_CROPS[map]?.[i-1];
  if(!source?.naturalWidth||!crop)return;
  const [sx,sy,sw,sh]=crop,h=Math.max(31,Math.round(w*sh/sw));
  const outline=V34_PLATFORM_OUTLINE[map];
  c.save();c.beginPath();
  for(let z=0;z<outline.length;z+=2){
    const px=x+w*outline[z],py=y-2+h*outline[z+1];
    if(!z)c.moveTo(px,py);else c.lineTo(px,py);
  }
  c.closePath();c.clip();c.imageSmoothingEnabled=true;
  c.shadowColor=stages[stage].trim;c.shadowBlur=cfg.quality==='high'?9:0;
  c.drawImage(source,sx,sy,sw,sh,x,y-2,w,h);
  c.restore();
};

// All eight new worlds are one-screen arenas so the platforms in their
// paintings and their collision boxes share the same coordinates. The four
// original 3600m worlds retain their original camera and physics.
const v35PrevDrawArena=drawArena;
const v35PrevSnapshot=renderStageSnapshot;
renderStageSnapshot=function(cv,i,pan){
  if(i>=4&&i<12&&v35OriginalArenas[i-4]?.naturalWidth){
    const im=v35OriginalArenas[i-4],ctx=cv.getContext('2d'),w=cv.width,h=cv.height;
    const s=Math.max(w/im.width,h/im.height);
    ctx.drawImage(im,(w-im.width*s)/2,(h-im.height*s)/2,im.width*s,im.height*s);
    return;
  }
  return v35PrevSnapshot(cv,i,pan);
};
const v35PrevPlatformDraw=drawPlatforms;
drawPlatforms=function(){
  if(stage<4)return v35PrevPlatformDraw();
  const s=stages[stage],t=performance.now()/1000;
  for(let i=1;i<s.plats.length;i++)if(v28PlatformOn(i,t)){
    const [x,y,w]=s.plats[i];v34DrawPaintedPlatform(i,x,y,w);
  }
};

// Camera projection must stay at 1:1 for these background-aligned collisions.
const v35OriginalDraw=draw;
draw=function(now){
  if(stage>=4&&stage<12){
    camX=640;camY=360;camZoom=1;
    for(const f of [p,e])if(f){
      if(f.x<18){f.x=18;f.vx=Math.max(0,f.vx);}
      if(f.x>1262){f.x=1262;f.vx=Math.min(0,f.vx);}
    }
  }
  return v35OriginalDraw(now);
};

// Menu art is deliberately separate from the pixel-sized combat fighters.
// It uses two large hand-drawn heroes, no game logo and an animated podium.
v34PaintMenu=function(now){
  v34MenuRaf=requestAnimationFrame(v34PaintMenu);
  if(curScreen!=='title'&&curScreen!=='main')return;
  if(now-v35MenuLast<1000/(cfg.fpsCap===30||cfg.quality==='low'?30:60))return;
  v35MenuLast=now;
  const cv=$(curScreen==='title'?'v34TitleHeroes':'v34MainHeroes');if(!cv)return;
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,t=now/1000;
  const splash=curScreen==='title';ctx.clearRect(0,0,w,h);
  if(v30MenuPodium?.naturalWidth){
    ctx.save();ctx.globalAlpha=.98;ctx.imageSmoothingEnabled=true;
    ctx.drawImage(v30MenuPodium,0,Math.sin(t*.8)*2,w,h);ctx.restore();
  }
  if(v35Heroes.naturalWidth){
    ctx.imageSmoothingEnabled=true;
    function hero(srcX,srcW,dx,dy,dw,dh,phase){
      ctx.save();
      const bob=Math.sin(t*1.8+phase)*4;
      const tilt=Math.sin(t*.85+phase)*.012;
      ctx.translate(dx+dw*.5,dy+dh*.75+bob);ctx.rotate(tilt);
      ctx.shadowColor='#5a1ca0a0';ctx.shadowBlur=11;
      ctx.drawImage(v35Heroes,srcX,0,srcW,917,-dw*.5,-dh*.75,dw,dh);
      ctx.restore();
    }
    if(splash){hero(770,633,975,65,299,397,.5);}
    else{hero(0,769,725,84,348,397,0);hero(770,633,1028,86,254,365,1.7);}
  }
  // A magical glow on the podium gives the home scene gentle continuous life.
  ctx.save();ctx.globalCompositeOperation='screen';ctx.strokeStyle='#ea93ff';
  ctx.globalAlpha=.30+.19*Math.sin(t*2);ctx.lineWidth=3;ctx.shadowColor='#e244ff';ctx.shadowBlur=18;
  ctx.beginPath();ctx.ellipse(955,426,254,19,0,0,Math.PI*2);ctx.stroke();ctx.restore();
};

function v35Boot(){
  v35InstallCleanArenas();v35AdjustPlatforms();
  document.documentElement.style.setProperty('--v35-button-image',`url("${V35_BUTTON_DATA}")`);
  const main=$('screen-main');if(main)main.classList.add('v35Main');
  $('screen-title')?.classList.add('v35Title');
  const profile=$('screen-profile');if(profile)profile.classList.add('v35Profile');
  const sound=v34AudioMonitor;
  // Music starts only after clicking/tapping as browsers require. Any prior
  // audio errors are cleared on the next genuine gesture.
  const musicButton=$('pressStartBtn');if(musicButton){
    musicButton.addEventListener('click',()=>{v34MissingNotified=false;});
  }
  const oldStageUi=renderStageScreen;
  renderStageScreen=function(){
    oldStageUi();
    if(stage>=4&&stage<12){
      const im=v35OriginalArenas[stage-4];
      if(im?.naturalWidth)$('screen-stage')?.style.setProperty('--v34-stage-image',`url("${im.src}")`);
      const st=stages[stage],graph=$('platDiagram');
      if(graph)graph.innerHTML=st.plats.map(([x,y,w],i)=>
        `<div style="position:absolute;left:${(x/1280*100).toFixed(2)}%;width:${(w/1280*100).toFixed(2)}%;top:${Math.max(0,Math.min(94,(y-175)/435*100)).toFixed(1)}%;height:${i?4:7}px;background:${i?'#b48cfa':st.trim};box-shadow:0 0 8px ${st.trim};border-radius:5px"></div>`).join('');
    }
  };
  window.v35Debug=()=>({version:V35_VERSION,roster:roster.length,stages:stages.length,
    stageCollisionCounts:v35StageConfig,audioTracks:Object.keys(V35_AUDIO_DATA).length,
    menuIllustrationReady:!!v35Heroes.naturalWidth,waguriRepaired:v34WaguriAtlasReady,
    recoveredHairPixels:window.v35WaguriPixelsRecovered||0});
}

const V36_PATCHED_ATLASES={"0":"[asset redacted]","2":"[asset redacted]","3":"[asset redacted]","4":"[asset redacted]","5":"[asset redacted]","6":"[asset redacted]","7":"[asset redacted]","8":"[asset redacted]","9":"[asset redacted]","10":"[asset redacted]","11":"[asset redacted]","12":"[asset redacted]","13":"[asset redacted]","14":"[asset redacted]","15":"[asset redacted]","16":"[asset redacted]","17":"[asset redacted]","18":"[asset redacted]","19":"[asset redacted]","20":"[asset redacted]","21":"[asset redacted]","22":"[asset redacted]","23":"[asset redacted]","24":"[asset redacted]","25":"[asset redacted]","26":"[asset redacted]","27":"[asset redacted]","28":"[asset redacted]","29":"[asset redacted]","30":"[asset redacted]","31":"[asset redacted]","32":"[asset redacted]","33":"[asset redacted]","34":"[asset redacted]","35":"[asset redacted]","36":"[asset redacted]","37":"[asset redacted]","38":"[asset redacted]","39":"[asset redacted]","40":"[asset redacted]","41":"[asset redacted]","42":"[asset redacted]","43":"[asset redacted]","44":"[asset redacted]","45":"[asset redacted]","46":"[asset redacted]","47":"[asset redacted]","48":"[asset redacted]","49":"[asset redacted]","50":"[asset redacted]","51":"[asset redacted]","52":"[asset redacted]","53":"[asset redacted]","54":"[asset redacted]","55":"[asset redacted]","56":"[asset redacted]","57":"[asset redacted]","58":"[asset redacted]","59":"[asset redacted]","60":"[asset redacted]","61":"[asset redacted]","62":"[asset redacted]","63":"[asset redacted]","64":"[asset redacted]","65":"[asset redacted]","66":"[asset redacted]"};
const V36_AUDIO_DATA={"Bizzey - Traag ft. Jozo & Kraantje Pappie INSTRUMENTAL REMAKE [Reprod. FLOWA].mp3":"[asset redacted]","Caramella Girls - Caramelldansen HD Version (Swedish Original).mp3":"[asset redacted]","LIL PEEP - Nuts Ft. Lil Skil [Instrumental] Prod. WILLIE G.mp3":"[asset redacted]","LVL1 - FVN! (Audio) [Cat Kitty Cat Cat Kitty Cat Cat].mp3":"[asset redacted]","Messages from the Stars.mp3":"[asset redacted]","Nope your too late i already died.mp3":"[asset redacted]","Pathetic - Society official audio.mp3":"[asset redacted]","Toy-Box - E.t (Official Audio).mp3":"[asset redacted]","Where's Your Head At.mp3":"[asset redacted]","aoi koi daidaiiro no hi - mass of fermented dregs (best part looped).mp3":"[asset redacted]","in the pool.mp3":"[asset redacted]","unhappy (official audio).mp3":"[asset redacted]"};
/* Anime Rift V36 — real alpha repair on every supplied atlas, coherent menu
 * contacts, and interruption-safe music with short battle excerpts.
 * No new animation sequences are added to the original 25 fighters.
 */
const V36_VERSION='036';
const v36Patched=new Set();
const v36LoadedAtlases=new Map();

// Disable the V35 runtime hair heuristic: it paints an irregular gray matte.
// The original image is replaced instead by a repaired, lossless sprite atlas.
v34FixWaguriHair=function(){};

function v36InstallAtlas(id,source){
  const atlas=new Image();atlas.decoding='async';
  const commit=()=>{
    if(!atlas.naturalWidth||v36Patched.has(id))return;
    const previous=frames[id]?.idle?.[0]?.[0];
    if(!previous||!frames[id])return;
    for(const seq of Object.values(frames[id]))for(const fr of seq){
      // Different FX images in some original actions must not be replaced.
      if(fr?.[0]===previous||id>=25)fr[0]=atlas;
    }
    if(id>=25){
      V32_ATLAS_IMAGES.set(id,atlas);
      v34Audited.delete(id);
      v34AuditNewFighter(id);
    }
    if(id===0)v34WaguriAtlasReady=true;
    v36Patched.add(id);v36LoadedAtlases.set(id,atlas);
  };
  atlas.onload=commit;
  atlas.src=source;
  if(atlas.complete&&atlas.naturalWidth)commit();
}

// Original gameplay continues to use real sprite sheet keyframes and frame
// timing. The 42 new fighters also retain their action-specific animations.

// Music sources are normalized MP3s; the single HTML embeds them all, while
// the compact version keeps the tracks beside it under audio_v36/.
v34TrackUrl=function(file){
  return V36_AUDIO_DATA[file]||'audio_v36/'+encodeURIComponent(file);
};
const V36_MENU_WINDOW=48_000; // rotate even when a downloaded song is long
const V36_BATTLE_SEGMENTS=[
  {start:46,end:58},{start:72,end:83},{start:116,end:128},{start:151,end:162}
];
let v36SongFailureCount=0,v36ClipCount=0,v36LastClipAt=-1e9,v36SwitchAt=0;
let v36PlaybackAttempts=0;

v34StopAudio=function(){
  if(v34MusicTimer)clearTimeout(v34MusicTimer);
  v34MusicTimer=null;
  for(const track of [...v34MusicDeck]){
    try{track.element.pause();track.element.removeAttribute?.('src');track.element.load?.();}catch(_){}
  }
  v34MusicDeck.length=0;
};

function v36NextMenuSong(){
  if(!['menu','victory'].includes(v34MusicMode)||!v34Prefs.musicEnabled)return;
  v34StartTrack(v34PickTrack('menu'));
}

v34StartTrack=function(song,opts={}){
  if(!song||!v34Prefs.musicEnabled)return;
  const src=v34TrackUrl(song[2]);
  let audio;
  try{audio=new Audio(src);}catch(_){v36SongFailureCount++;return;}
  audio.preload='auto';audio.loop=false;audio.volume=0;
  const at=performance.now(),track={element:audio,mix:0,song,
    start:Math.max(0,opts.start||0),end:opts.end||Infinity,createdAt:at,
    fading:false,started:false,failed:false};
  v34MusicDeck.push(track);
  v34MusicPlayedAt=at;v34LastSong=song[2];
  v36SwitchAt=at;
  let seeked=false;
  function seek(){
    if(seeked||!Number.isFinite(audio.duration)||!audio.duration)return;
    seeked=true;
    if(track.start>0){try{audio.currentTime=Math.min(track.start,audio.duration-1);}catch(_){}}
  }
  audio.addEventListener('loadedmetadata',seek,{once:true});
  audio.addEventListener('canplay',seek,{once:true});
  function fail(){
    if(track.failed)return;
    track.failed=true;v36SongFailureCount++;
    try{audio.pause();}catch(_){}
    const pos=v34MusicDeck.indexOf(track);if(pos>=0)v34MusicDeck.splice(pos,1);
    if(['menu','victory'].includes(v34MusicMode)&&v36PlaybackAttempts++<4){
      setTimeout(v36NextMenuSong,500);
    }else if(typeof v31Toast==='function'){
      v31Toast('No se pudo reproducir esta canción. Puedes cambiarla desde Configuración.');
    }
  }
  audio.addEventListener('error',fail,{once:true});
  const playback=audio.play();
  const ready=()=>{
    if(track.failed)return;
    track.started=true;v36PlaybackAttempts=0;
    v34ShowSong(song);
    if(opts.start>0)seek();
  };
  if(playback?.then)playback.then(ready).catch(fail);else ready();
  audio.addEventListener('ended',()=>{
    if(track.failed||!v34MusicDeck.includes(track))return;
    if(['menu','victory'].includes(v34MusicMode))v36NextMenuSong();
    else if(v34MusicMode==='defeat')v34StartTrack(v34PickTrack('defeat'));
  });
  const oldTracks=v34MusicDeck.filter(t=>t!==track);
  const duration=opts.crossfade||1100;
  function fade(now){
    if(track.failed||!v34MusicDeck.includes(track))return;
    const k=Math.min(1,(performance.now()-at)/duration);
    track.mix=k;
    for(const old of oldTracks){old.mix=Math.max(0,1-k);}
    v34UpdateVolumes();
    if(k<1)requestAnimationFrame(fade);
    else for(const old of oldTracks){
      try{old.element.pause();}catch(_){}
      const pos=v34MusicDeck.indexOf(old);if(pos>=0)v34MusicDeck.splice(pos,1);
    }
  }
  requestAnimationFrame(fade);
};

v34SetBgm=function(mode){
  if(mode===v34MusicMode&&v34MusicDeck.length)return;
  v34StopAudio();v34MusicMode=mode;
  if(mode==='menu'||mode==='victory'){
    v34BattleTriggered=false;v36ClipCount=0;
    v34StartTrack(v34PickTrack('menu'));
  }else if(mode==='defeat'){
    v34StartTrack(v34PickTrack('defeat'));
  }else if(mode==='battle'){
    v34BattleTriggered=false;v36ClipCount=0;v36LastClipAt=-1e9;
  }
};

function v36PlayBattleClip(reason='intense'){
  if(v34MusicMode!=='battle'||!v34Prefs.musicEnabled||v36ClipCount>=4)return false;
  const now=performance.now();
  if(now-v36LastClipAt<17_000)return false;
  const clip=V36_BATTLE_SEGMENTS[v36ClipCount%V36_BATTLE_SEGMENTS.length];
  v36ClipCount++;v36LastClipAt=now;
  v34StartTrack(V34_AUDIO_FILES.battle[0],{start:clip.start,end:clip.end,crossfade:650});
  return true;
}

v34AudioMonitor=function(){
  v34UpdateVolumes();
  const now=performance.now(),last=v34MusicDeck[v34MusicDeck.length-1];
  if(['menu','victory'].includes(v34MusicMode)&&v34Prefs.musicEnabled){
    if(!last){if(now-v36SwitchAt>2500){v36SwitchAt=now;v36NextMenuSong();}}
    else if(last.started&&(now-v36SwitchAt>V36_MENU_WINDOW||
      (Number.isFinite(last.element.duration)&&last.element.duration>0&&
       last.element.currentTime>last.element.duration-2)))v36NextMenuSong();
  }
  if(v34MusicMode==='battle'&&active&&p&&e){
    const elapsed=matchStartMs>0?(now-matchStartMs)/1000:0;
    const risk=(p.pct+e.pct)>85||p.hp<210||e.hp<210;
    const combo=Math.max(p.combo||0,e.combo||0)>=3;
    if((combo&&elapsed>4)||(risk&&elapsed>12)||(elapsed>32&&v36ClipCount===0))
      v36PlayBattleClip(combo?'combo':'intense');
  }
  // A battle excerpt is a timed *piece*, never the full 3-minute song.
  if(last&&last.end<Infinity){
    const remaining=last.end-last.element.currentTime;
    if(remaining<=1.3&&remaining>0){
      last.mix=Math.min(last.mix,Math.max(0,remaining/1.3));v34UpdateVolumes();
    }
    if(remaining<=0||now-last.createdAt>(last.end-last.start+5)*1000){
      try{last.element.pause();}catch(_){}
      const idx=v34MusicDeck.indexOf(last);if(idx>=0)v34MusicDeck.splice(idx,1);
    }
  }
};

// Render the two large illustrated fighters with their feet planted on the
// illustrated podium. Earlier offsets made Agnes float ~40px too high.
let v36MenuLastPaint=0;
v34PaintMenu=function(now){
  v34MenuRaf=requestAnimationFrame(v34PaintMenu);
  if(curScreen!=='title'&&curScreen!=='main')return;
  if(now-v36MenuLastPaint<1000/(cfg.fpsCap===30||cfg.quality==='low'?30:60))return;
  v36MenuLastPaint=now;
  const cv=$(curScreen==='title'?'v34TitleHeroes':'v34MainHeroes');if(!cv)return;
  const ctx=cv.getContext('2d'),w=cv.width,h=cv.height,t=now/1000;
  ctx.clearRect(0,0,w,h);
  if(v30MenuPodium?.naturalWidth){
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.drawImage(v30MenuPodium,0,Math.sin(t*.75)*1.3,w,h);ctx.restore();
  }
  if(v35Heroes.naturalWidth){
    ctx.imageSmoothingEnabled=true;
    const paint=(srcX,srcW,x,y,dw,dh,phase)=>{
      const drift=Math.sin(t*1.65+phase)*2;
      const tilt=Math.sin(t*.82+phase)*.008;
      const breath=1+Math.sin(t*2.15+phase)*.005;
      ctx.save();ctx.translate(x+dw*.5,y+dh+drift);
      ctx.rotate(tilt);ctx.scale(breath,breath);
      ctx.shadowColor='#3c118d80';ctx.shadowBlur=8;
      ctx.drawImage(v35Heroes,srcX,0,srcW,917,-dw*.5,-dh,dw,dh);
      ctx.restore();
    };
    if(curScreen==='title'){
      paint(770,633,975,109,299,397,.6);
    }else{
      paint(0,769,725,102,348,397,0);
      paint(770,633,1028,134,254,365,1.4);
    }
  }
  ctx.save();ctx.globalCompositeOperation='screen';
  ctx.globalAlpha=.2+.12*Math.sin(t*2.5);
  ctx.strokeStyle='#ffb6fa';ctx.lineWidth=2;ctx.shadowBlur=13;ctx.shadowColor='#ff8df7';
  ctx.beginPath();ctx.ellipse(965,470,245,14,0,0,Math.PI*2);ctx.stroke();ctx.restore();
};

function v36Boot(){
  for(const [id,src] of Object.entries(V36_PATCHED_ATLASES))
    v36InstallAtlas(Number(id),src);
  setBgm=v34SetBgm;
  document.body.classList.add('v36');
  window.v36Debug=()=>({version:V36_VERSION,patchedAtlases:v36Patched.size,
    fullOriginalRoster:roster.length,arenas:stages.length,musicTracks:Object.keys(V36_AUDIO_DATA).length,
    failedTracks:v36SongFailureCount,battleClipsPlayed:v36ClipCount,
    waguriOpaque:v34WaguriAtlasReady,mode:v34MusicMode});
}


/* V37: replace Waguri image BEFORE V36 atlas boot */
const V37_WAGURI_ATLAS='[asset redacted]';
V36_PATCHED_ATLASES['0']=V37_WAGURI_ATLAS;
/* V37 · photographic UI references, sprite-integrity fixes and interactive
   atmospheric events. Preserves every original fighter animation sequence. */
const V37_VERSION='037';
const V37_ANIME_TABS=[
  {key:'TODOS',label:'▦ TODOS'},
  {key:'Re:Zero',label:'❀ RE:ZERO'},
  {key:'Jujutsu Kaisen',label:'◉ JUJUTSU KAISEN'},
  {key:'Naruto',label:'◉ NARUTO'},
  {key:'OTROS',label:'✧ OTROS'}
];
const V37_STAGE_EVENTS=[
  ['TORMENTA DE NEÓN','RELÁMPAGO DIMENSIONAL'],
  ['DANZA DE SAKURA','EL ÁRBOL MILENARIO DESPIERTA'],
  ['GRIETA INVERTIDA','ECO DE OTRO UNIVERSO'],
  ['LLUVIAS DE ESTRELLAS','LUCIÉRNAGAS DE LUGUNICA'],
  ['TEMBLOR DE LAS MURALLAS','SOMBRAS DE TITANES'],
  ['MAREA IMPOSIBLE','EL KRAKEN SE AGITA'],
  ['ECLIPSE CARMESÍ','LA LUNA SUSURRA'],
  ['DOMINIO INESTABLE','LA MALDICIÓN DESPIERTA'],
  ['AURORA CONGELADA','VENTISCA DE LOS ANTIGUOS'],
  ['LLUVIA INFERNAL','ERUPCIÓN ABISMAL'],
  ['LLUVIA DE CONSTELACIONES','JUICIO CELESTIAL'],
  ['FRACTURA DEL TIEMPO','EL RELOJ SE DETIENE']
];
let v37CurrentFilter='TODOS';
let v37LastMatchMs=-1;
let v37EventStart=0;
let v37NextEvent=0;
let v37Event=null;
let v37EventCount=0;
let v37SceneFrames=0;
let v37RenderKey='';
let v37EventsEnabled=true;

// All 67 are in the roster already. Gacha is explicitly postponed until the
// future multiplayer phase, so locks cannot trap the selection UI.
v32Owned=function(id){return Number.isInteger(id)&&id>=0&&id<roster.length;};
v32OpenGacha=function(){if(typeof v31Toast==='function')v31Toast('Invocaciones: próximamente. Los 118 luchadores ya están disponibles.');};

function v37CreateTile(r,i){
  const b=document.createElement('button');
  b.className='rosterTile'+(i===choice?' p1Sel':'')+(i===rivalChoice?' cpuSel':'');
  b.setAttribute('aria-label',`Elegir ${r.name}, ${r.anime||'Rift original'}`);
  b.title=`${r.name} · ${r.anime||'Rift original'} · rango ${r.rank}`;
  b.innerHTML=`<canvas class="tileSpriteCv" width="96" height="96" data-fighter="${i}" aria-hidden="true"></canvas>
    <div><b>${r.name}</b><small>${r.anime||'Rift original'}</small><em class="tileMastery">✦ M${getMasteryInfo(i).level}</em></div>
    ${i===choice?'<span class="tileMark">P1</span>':''}${i===rivalChoice?'<span class="tileMark cpu">CPU</span>':''}`;
  b.onclick=()=>{
    if(editingSlot===0)choice=i;else rivalChoice=i;
    showcaseChar=choice;previewAnim='idle';previewAnimTouchedAt=performance.now();
    playSfx('uiOk');renderCharScreen();
  };
  return b;
}

const v37PrevRenderCharScreen=renderCharScreen;
renderCharScreen=function(){
  // V32's real anime filtering continues to own the normal anime groups.
  v37PrevRenderCharScreen();
  if(v37CurrentFilter==='OTROS'){
    const exclude=new Set(['Re:Zero','Jujutsu Kaisen','Naruto']);
    const subset=roster.filter(r=>!exclude.has(r.anime));
    const pages=Math.max(1,Math.ceil(subset.length/ROSTER_PAGE_SIZE));
    rosterPage=Math.max(0,Math.min(pages-1,rosterPage));
    $('rosterCount').textContent=`${subset.length} DE ${roster.length} DISPONIBLES`;
    $('rosterPageLabel').textContent=`OTROS · PÁGINA ${rosterPage+1} / ${pages}`;
    $('rosterPagePrev').disabled=rosterPage===0;
    $('rosterPageNext').disabled=rosterPage===pages-1;
    const grid=$('rosterTiles');grid.innerHTML='';
    subset.slice(rosterPage*ROSTER_PAGE_SIZE,(rosterPage+1)*ROSTER_PAGE_SIZE)
      .forEach(r=>grid.append(v37CreateTile(r,r.id)));
  }
  $('v37AnimeTabs')?.querySelectorAll('.v37AnimeTab').forEach(b=>{
    const selected=b.dataset.anime===v37CurrentFilter;
    b.classList.toggle('sel',selected);b.setAttribute('aria-pressed',String(selected));
  });
  // The two visible skill icons are always fighter-specific (not baked art).
  const chosen=roster[editingSlot===0?choice:rivalChoice];
  const hint=$('v37SkillHint');if(hint&&chosen){
    hint.innerHTML=(chosen.moves||[]).slice(0,2)
      .map((name,i)=>`<div class="v37SkillChip">${i?'✦':'⚔'} ${String(name).toUpperCase()}</div>`).join('');
  }
};

// The source canvas never paints a second JPEG portrait behind the pixel art.
// Proportions align each character's feet with the corresponding luminous ring.
const v37PrevPortrait=drawPortraitCanvas;
drawPortraitCanvas=function(target,id,t,win=false,state='idle'){
  if(!['charPoseP1','charPoseP2','resPoseCv'].includes(target))
    return v37PrevPortrait(target,id,t,win,state);
  const scene=prepareSceneCanvas(target);if(!scene)return;
  const {ctx,w,h}=scene,results=target==='resPoseCv';
  const standingState=results?(win?'combat_idle':'idle'):state;
  const floor=h*(results?.93:.89);
  const height=Math.min(h*(results?.74:.76),w*(results?1.14:1.43));
  paintPixelFighter(ctx,id,w*.5,floor,height,t,{
    flip:target==='charPoseP2',state:standingState,effects:false
  });
};

const v37PreviousResults=v34ResultsVisibility;
v34ResultsVisibility=function(){
  v37PreviousResults();
  const isOpen=$('result')?.style.display==='flex';
  document.body.classList.toggle('v37ResultOpen',!!isOpen);
  if(!isOpen)return;
  const fid=p?.id??choice;
  const info=typeof getMasteryInfo==='function'?getMasteryInfo(fid):null;
  const percent=Math.max(0,Math.min(100,info?.percent||0));
  const fill=$('v37MasteryFill');if(fill)fill.style.width=`${percent}%`;
  const subtitle=$('resSub');
  if(subtitle){
    const label=ko?.label==='DERROTA'?'COMBATE FINALIZADO':'UNA NUEVA GRIETA DOMINADA';
    subtitle.textContent=`${label} · ${stages[stage]?.name?.toUpperCase()||'ARENA'}`;
  }
};

// All animations are draw-only: the character physics and collision boxes are
// not modified. Environmental oddities are brief and announced unobtrusively.
function v37Randomized(a){return (Math.sin(a*78.233)*43758.5453)%1;}
function v37WavePoint(i,t,speed=1){
  const x=((i*199.37+t*speed*(10+i%5*3))%1320+1320)%1320-20;
  const y=((i*73.21+t*(4+i%7*2))%740+740)%740-10;
  return [x,y];
}
function v37EventScheduler(t){
  if(!active||!v37EventsEnabled){
    v37Event=null;$('v37WorldEvent')?.classList.remove('show');return;
  }
  if(matchStartMs!==v37LastMatchMs){
    v37LastMatchMs=matchStartMs;v37Event=null;v37EventCount=0;
    v37NextEvent=t+7.5;
  }
  if(v37Event&&t-v37EventStart>4.8){v37Event=null;v37NextEvent=t+27+(stage*3%15);}
  if(!v37Event&&t>=v37NextEvent){
    v37Event={stage,name:V37_STAGE_EVENTS[stage]?.[v37EventCount%2]||'GRIETA DESCONOCIDA'};
    v37EventCount++;v37EventStart=t;
    const toast=$('v37WorldEvent');
    if(toast){toast.textContent=`✦ ${v37Event.name} ✦`;toast.classList.add('show');}
  }
  if(!v37Event)$('v37WorldEvent')?.classList.remove('show');
}
function v37DrawRain(t,color,count=34,dy=1){
  c.save();c.strokeStyle=color;c.lineWidth=1.4;
  c.beginPath();for(let i=0;i<count;i++){
    const [x,y]=v37WavePoint(i,t,5+dy);c.moveTo(x,y);c.lineTo(x-8*dy,y+18*dy);
  }c.stroke();c.restore();
}
function v37DrawLights(t,color,count=25,reverse=false){
  c.save();c.fillStyle=color;
  for(let i=0;i<count;i++){
    const [x,ny]=v37WavePoint(i,t,reverse?-1.9:2.5);
    const y=reverse?720-ny:ny;
    c.globalAlpha=.3+.4*Math.abs(Math.sin(t*1.2+i));
    c.beginPath();c.arc(x,y,1.4+i%3,0,Math.PI*2);c.fill();
  }c.restore();
}
function v37DrawOrbit(t,cx,cy,radius,color,count=5){
  c.save();c.strokeStyle=color;c.lineWidth=2;c.globalAlpha=.45;
  for(let i=0;i<count;i++){
    const r=radius*(.43+i*.15);c.beginPath();
    c.ellipse(cx,cy,r,r*.48,t*(i%2?.1:-.07)+i*.3,0,Math.PI*2);c.stroke();
  }c.restore();
}
function v37DrawAmbientFx(t){
  const low=cfg.quality==='low'||cfg.particles===false;
  const mult=low?.35:cfg.quality==='high'?1.2:1;
  if(cfg.reduceFlash&&v37Event)v37Event=null;
  c.save();
  switch(stage){
  case 0: // Neo Tokio: cyan rain, passing holographic beams.
    v37DrawRain(t,'#86dcff65',Math.round(42*mult));
    c.globalAlpha=.1;c.fillStyle='#44bfff';c.fillRect((t*75)%1460-160,222,125,2);break;
  case 1: // Sakura gusts.
    c.fillStyle='#ffc1ec';for(let i=0;i<Math.round(32*mult);i++){
      const [x,y]=v37WavePoint(i,t,3);c.save();c.translate(x,y);
      c.rotate(t*.6+i);c.globalAlpha=.28+.45*Math.abs(Math.sin(i+t));
      c.beginPath();c.ellipse(0,0,5,2.2,0,0,Math.PI*2);c.fill();c.restore();
    }break;
  case 2: // Void: inverted circles and slow drifting motes.
    v37DrawOrbit(t,790,190,210,'#d9a1ff9e');
    v37DrawLights(t,'#d39cff',Math.round(24*mult),true);break;
  case 3: // Lugunica: quiet lights and mist.
    v37DrawLights(t,'#e9fcaa',Math.round(32*mult));
    c.globalAlpha=.08;c.fillStyle='#a3f5f1';c.fillRect(0,625+Math.sin(t)*3,1280,55);break;
  case 4: // Titans: falling dust, distant earthquake haze.
    v37DrawLights(t,'#d9b9a1',Math.round(26*mult));
    c.globalAlpha=.08;c.fillStyle='#ffc98f';c.fillRect(0,610,1280,110);break;
  case 5: // Pirates: spray and ocean surface.
    v37DrawRain(t,'#80e3f480',Math.round(22*mult),-.65);
    c.strokeStyle='#7ce7ff55';c.lineWidth=2;
    for(let j=0;j<4;j++){
      c.beginPath();for(let x=0;x<=1280;x+=15){
        const y=628+j*12+4*Math.sin(x*.014+t*1.9+j);
        if(!x)c.moveTo(x,y);else c.lineTo(x,y);
      }c.stroke();
    }break;
  case 6: // Red Moon: fiery leaves and a breathing eclipse.
    v37DrawLights(t,'#f178a4',Math.round(31*mult),true);
    c.strokeStyle='#ff6a8b5e';c.lineWidth=3;c.globalAlpha=.2+.1*Math.sin(t*1.7);
    c.beginPath();c.arc(1080,136,95+7*Math.sin(t*.8),0,Math.PI*2);c.stroke();break;
  case 7: // Curses: cursed seals and violet spores.
    v37DrawOrbit(t,1020,192,150,'#b18cff9b',4);
    v37DrawLights(t,'#af7dff',Math.round(29*mult),true);break;
  case 8: // Ice: diagonal blizzard and cyan ribbons.
    v37DrawRain(t,'#e5fbff86',Math.round(66*mult),.75);
    c.globalAlpha=.15;c.strokeStyle='#77f5ff';c.lineWidth=12;
    c.beginPath();c.moveTo(-30,75+Math.sin(t)*20);c.bezierCurveTo(300,5,690,130,1310,23);c.stroke();break;
  case 9: // Hell: rising embers.
    v37DrawLights(t,'#ffc16a',Math.round(40*mult),true);
    c.globalAlpha=.12;c.fillStyle='#fa642a';c.fillRect(0,641,1280,79);break;
  case 10: // Coliseum: stars and comets.
    v37DrawLights(t,'#fce3b7',Math.round(37*mult),true);
    c.strokeStyle='#c1dcff8a';c.lineWidth=2;
    for(let i=0;i<4;i++){
      const x=((t*75+i*323)%1600)-180,y=(i*131+t*16)%420;
      c.beginPath();c.moveTo(x,y);c.lineTo(x-36,y-22);c.stroke();
    }break;
  case 11: // Castle: rotating clockwork halo.
    v37DrawOrbit(t,610,140,160,'#f6d9959e',6);
    c.save();c.translate(610,140);c.rotate(t*.13);c.strokeStyle='#ffe09d80';c.lineWidth=2;
    for(let i=0;i<12;i++){
      c.rotate(Math.PI/6);c.beginPath();c.moveTo(145,0);c.lineTo(162,0);c.stroke();
    }c.restore();break;
  }
  c.restore();
  // Spectacular but non-invasive 4.8s stage-specific oddities; no fake hitbox.
  if(!v37Event||v37Event.stage!==stage)return;
  const u=Math.max(0,Math.min(1,(t-v37EventStart)/4.8));
  const strength=Math.sin(Math.PI*u);
  c.save();c.globalAlpha=strength*(cfg.reduceFlash?.05:.20);
  c.fillStyle=['#68b9ff','#ffa6d6','#ce7bff','#a9f7ee','#ffc991','#67f0ff',
    '#f4507f','#8b70ff','#e3fbff','#fa7047','#eee1ae','#bf82ff'][stage]||'#e3baff';
  c.fillRect(0,0,1280,720);
  c.restore();
  if(stage===0||stage===4||stage===9){
    c.save();c.globalAlpha=strength*.75;c.strokeStyle=stage===9?'#ffae4a':'#bde7ff';
    c.shadowBlur=20;c.shadowColor='#9bbaff';c.lineWidth=4;c.beginPath();
    let x=950;for(let y=0;y<580;y+=65){c.lineTo(x,y);x+=(Math.sin(y*1.2+t*9)>0?43:-51);}
    c.stroke();c.restore();
  }else if(stage===2||stage===7||stage===11){
    v37DrawOrbit(t,610,270,270,'#f4dcffbd',7);
  }else if(stage===5||stage===8){
    v37DrawRain(t,'#f7ffffbb',60,1.15);
  }else v37DrawLights(t,'#ffe5fa',43,true);
}

const v37PrevDrawArena=drawArena;
drawArena=function(t){
  // Newly added stages use the *clean native painting at exact 16:9*.
  // Earlier parallax repeated a fixed screenshot and shifted scenery behind
  // the actual collision ledges, creating detached / doubled platforms.
  const painting=stage>=4&&stage<12?v28StageArt[stage]:null;
  if(painting?.naturalWidth){
    c.drawImage(painting,0,0,1280,720);
  }else v37PrevDrawArena(t);
  v37SceneFrames++;
  v37EventScheduler(t);
  v37DrawAmbientFx(t);
};

function v37Boot(){
  document.body.classList.add('v37');
  $('v32Gacha')?.setAttribute('hidden','');
  // The last approved menu contains seven cards. All seven are DOM buttons,
  // superimposed on the photo-matched backdrop, with working keyboard nav.
  const nav=$('mainCmdRail');
  nav?.setAttribute('aria-label','Menú principal: siete opciones');
  let guide=$('v37GuideBtn');
  if(!guide){
    guide=document.createElement('button');guide.id='v37GuideBtn';
    guide.textContent='? GUÍA';guide.title='Controles y cómo jugar';
    guide.onclick=v31OpenGuide;
    $('screen-main')?.append(guide);
  }
  const char=$('screen-char'),layout=char?.querySelector('.charLayout');
  if(layout&&!$('v37AnimeTabs')){
    const tabs=document.createElement('nav');tabs.id='v37AnimeTabs';
    tabs.setAttribute('aria-label','Filtrar luchadores por anime');
    for(const entry of V37_ANIME_TABS){
      const b=document.createElement('button');b.className='v37AnimeTab';
      b.type='button';b.dataset.anime=entry.key;b.textContent=entry.label;
      b.onclick=()=>{
        v37CurrentFilter=entry.key;
        v32AnimeFilter=entry.key==='OTROS'?'TODOS':entry.key;
        rosterPage=0;renderCharScreen();playSfx('uiMove');
      };
      tabs.append(b);
    }
    if(typeof layout.before==='function')layout.before(tabs);
    else char.prepend(tabs);
  }
  const hint=document.createElement('div');hint.id='v37SkillHint';
  const mastery=$('charMasteryCard');
  if(typeof mastery?.before==='function')mastery.before(hint);
  else mastery?.parentElement?.append(hint);
  const masteryRail=document.createElement('div');masteryRail.id='v37MasteryRail';
  const fill=document.createElement('div');fill.id='v37MasteryFill';masteryRail.append(fill);
  $('resXpNote')?.after(masteryRail);
  const worldEvent=document.createElement('div');worldEvent.id='v37WorldEvent';
  worldEvent.setAttribute('role','status');worldEvent.setAttribute('aria-live','polite');
  $('arenaWrap')?.append(worldEvent);
  const originalPrev=$('rosterPagePrev')?.onclick;
  const originalNext=$('rosterPageNext')?.onclick;
  // V32's original paging used ALL universes even when the filtered tab was
  // active. These controls now use the actual filtered list.
  function pageStep(delta){
    const subset=v37CurrentFilter==='TODOS'?roster:
      v37CurrentFilter==='OTROS'?roster.filter(r=>!['Re:Zero','Jujutsu Kaisen','Naruto'].includes(r.anime)):
      roster.filter(r=>r.anime===v37CurrentFilter);
    const pages=Math.max(1,Math.ceil(subset.length/ROSTER_PAGE_SIZE));
    const next=Math.max(0,Math.min(pages-1,rosterPage+delta));
    if(next!==rosterPage){rosterPage=next;renderCharScreen();playSfx('uiMove');}
  }
  $('rosterPagePrev').onclick=()=>pageStep(-1);
  $('rosterPageNext').onclick=()=>pageStep(1);
  window.v37Debug=()=>({version:V37_VERSION,roster:roster.length,stages:stages.length,
    repairedWaguri:v36Patched.has(0),repairedAll:v36Patched.size,
    environmentalFrames:v37SceneFrames,eventCount:v37EventCount,
    activeEvent:v37Event?.name||null,animeFilter:v37CurrentFilter,
    menuButtons:nav?.querySelectorAll('.cmdItem').length,
    stagePicturesReady:v28StageArt.slice(4,12).filter(im=>im?.naturalWidth).length,
    audioTracks:Object.keys(V36_AUDIO_DATA).length});
  // No new sprite sheets for the original 25; we only repair original pixels.
}

const V38_WAGURI_ATLAS='[asset redacted]';
V36_PATCHED_ATLASES['0']=V38_WAGURI_ATLAS;
const V38_UI_ASSETS={'rem': '[asset redacted]', 'agnes': '[asset redacted]', 'sukuna': '[asset redacted]', 'naruto': '[asset redacted]', 'gojo': '[asset redacted]'};
/* Anime Rift V40 · clean compositing, real independent sprite frames, precise
 * platform painting and a lean interface. 25 legacy attack timelines untouched. */
const V38_VERSION='038';
let v38MenuFrames=0;
const v38StageReport=[];

function v38Image(className,asset,section){
  const img=document.createElement('img');
  img.className=className;img.src=V38_UI_ASSETS[asset];img.alt='';
  img.setAttribute('aria-hidden','true');img.decoding='async';img.draggable=false;
  section.appendChild(img);return img;
}

// Only the *originally painted* stone/wood/ice platforms should appear. V35
// cut the platforms from the bitmap and rendered those slices again as moving
// layers (different 1.085 crop), which created detached/doubled platforms.
function v38AlignNativePlatforms(){
  const scale=1280/1440;
  for(let n=0;n<8;n++){
    const index=n+4,st=stages[index];if(!st)continue;
    const native=V35_FLOATING_PLATFORM_CROPS[n];
    const platforms=[[0,593,1280]];
    for(const [x,y,w] of native)
      platforms.push([Math.round(x*scale),Math.round(y*scale),Math.round(w*scale)]);
    st.plats=platforms;
    st.tags=[V34_EXTRA_STAGES[n].tag,'5 PASARELAS NATIVAS · COLISIONES ALINEADAS'];
    v28BasePlats[index]=platforms.map(p=>p.slice());
    v28PlatformDelta[index]=platforms.map(()=>({dx:0,dy:0}));
    // Fixed architectural ledges; wind, weather, lights and story events move.
    // Keeping moving physics on a painted stationary ledge was misleading.
    v28Motions[index]={};
    v38StageReport.push({id:index,name:st.name,platforms:platforms.length,
      aligned:true,motion:false});
  }
}

const v38BeforeArena=drawArena;
drawArena=function(t){
  const native=stage>=4&&stage<12?v35OriginalArenas[stage-4]:null;
  if(native?.naturalWidth){
    c.save();c.imageSmoothingEnabled=true;c.drawImage(native,0,0,1280,720);c.restore();
    v37SceneFrames++;v37EventScheduler(t);v37DrawAmbientFx(t);
  }else v38BeforeArena(t);
};
const v38BeforePlatforms=drawPlatforms;
drawPlatforms=function(){
  if(stage>=4&&stage<12&&v35OriginalArenas[stage-4]?.naturalWidth){
    // Every visible platform is already in the background at this coordinate.
    return;
  }
  return v38BeforePlatforms();
};

function v38Boot(){
  document.body.classList.add('v38');
  document.documentElement.style.setProperty('--v38-version','038');
  const title=$('titleTapZone');
  const main=$('screen-main');
  if(title){
    v38Image('v38TitleHero v38HeroSukuna','sukuna',title);
    v38Image('v38TitleHero v38HeroNaruto','naruto',title);
    v38Image('v38TitleHero v38HeroRem','rem',title);
    v38Image('v38TitleHero v38HeroGojo','gojo',title);
    v38Image('v38TitleHero v38HeroAgnes','agnes',title);
    const start=document.createElement('div');
    start.id='v38TitleHint';start.textContent='TOCA PARA COMENZAR';title.append(start);
    // A click anywhere remains the same trusted gesture wired to the title.
  }
  if(main){
    v38Image('v38MainHero v38HeroRem','rem',main);
    v38Image('v38MainHero v38HeroAgnes','agnes',main);
  }
  // Restore six clean, fully interactive buttons instead of a raster menu.
  const nav=$('mainCmdRail');
  nav?.querySelector('[data-nav="credits"]')?.remove();
  nav?.setAttribute('aria-label','Menú principal: seis opciones');
  const guide=$('v37GuideBtn');if(guide)guide.remove();
  $('mainTickerDesc')?.remove();

  // No anime filters or extra selection bar. The actual roster is all 67.
  $('v37AnimeTabs')?.remove();
  v37CurrentFilter='TODOS';v32AnimeFilter='TODOS';
  rosterPage=0;
  const animeFilter=$('v32UniverseFilter');
  if(animeFilter){animeFilter.value='TODOS';animeFilter.setAttribute('aria-hidden','true');}

  // V38 only substitutes Waguri's original sprite pixels, keeping the same
  // cell coordinates and the 48 original animation cells. The other 66 retain
  // their previously checked sheets and action definitions.
  v38AlignNativePlatforms();

  // Training controls no longer clutter the scoreboard or damage percentages.
  const train=$('trainBar');
  if(train){
    const toggle=document.createElement('button');toggle.id='v38TrainToggle';
    toggle.type='button';toggle.textContent='⚙ ENTRENAMIENTO';
    toggle.title='Mostrar u ocultar herramientas de entrenamiento';
    toggle.setAttribute('aria-expanded','false');
    toggle.onclick=()=>{
      const open=train.classList.toggle('expanded');
      toggle.setAttribute('aria-expanded',String(open));
      toggle.textContent=open?'✕ CERRAR OPCIONES':'⚙ ENTRENAMIENTO';
    };
    train.prepend(toggle);
  }
  // The old hidden WebGL/canvas menu painters were still consuming 30–60fps
  // underneath the new art. They are retired; CSS composites the new sprites.
  v34PaintMenu=function(){v38MenuFrames++;v34MenuRaf=requestAnimationFrame(v34PaintMenu);};
  window.v38Debug=()=>({version:V38_VERSION,roster:roster.length,
    stages:stages.length,staticMenuCharacters:0,independentTitleHeroes:title?.querySelectorAll('.v38TitleHero').length||0,
    independentMainHeroes:main?.querySelectorAll('.v38MainHero').length||0,
    menuButtons:nav?.querySelectorAll('.cmdItem').length||0,
    animeTabs:!!$('v37AnimeTabs'),waguriAtlasReady:v36Patched.has(0),
    portraitFrames:frames[0]?.idle?.length||0,
    platformAudit:v38StageReport,
    realSoundtrackTracks:Object.keys(V36_AUDIO_DATA).length,
    eventNames:V37_STAGE_EVENTS.length,
    musicMode:v34MusicMode});
}

/* V40 final-phase-one patch.
   We change only the title screen while keeping ALL V38 game systems. */
const V40_VERSION='040';
let v40TitleDraws=0;
const v40OriginalMenuCanvas=drawDuelCanvas;
drawDuelCanvas=function(target,t,title=false){
  if(target==='titleSceneCv')v40TitleDraws++;
  return v40OriginalMenuCanvas(target,t,title);
};
function v40Boot(){
  document.body.classList.add('v40');
  // V38 adds five title portraits over the V33 stage. Remove ONLY these;
  // V38's two main-menu portraits and its six ornate buttons must stay.
  document.querySelectorAll('#screen-title .v38TitleHero,#screen-title #v38TitleHint')
    .forEach(node=>node.remove());
  $('titleSceneCv')?.setAttribute('aria-hidden','true');

  // Favor smooth 30-fps rendering on a phone's first run, without overriding
  // existing player graphics preferences or deleting decorative animations.
  const phone=/Android|iPhone|iPod|Mobile/i.test(navigator.userAgent||'')||
    (window.matchMedia?.('(pointer:coarse)')?.matches&&window.innerWidth<930);
  if(phone){
    document.body.classList.add('v40-mobile');
    if(!localStorage.getItem(CFG_KEY)){
      cfg.fpsCap=30;cfg.shadows=false;cfg.quality='auto';
    }
  }
  const nav=$('mainCmdRail');
  window.v40Debug=()=>({
    version:V40_VERSION,title:'V33 canvas only',rest:'V38',
    titleDraws:v40TitleDraws,
    extraTitlePortraits:document.querySelectorAll('#screen-title .v38TitleHero').length,
    mainPortraits:document.querySelectorAll('#screen-main .v38MainHero').length,
    menuButtons:nav?.querySelectorAll('.cmdItem').length||0,
    mobileMode:!!phone,frameCap:cfg.fpsCap,
    roster:roster.length,stages:stages.length,
    originalWaguriFrames:frames[0]?.idle?.length||0,
    audioTracks:Object.keys(V36_AUDIO_DATA).length
  });
}

const V41_KAIEN_SRC=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
/* Anime Rift V41 — authored story content. Every named fighter has a unique
   challenge and aftermath; the chapter sequence is intentionally linear. */
const V41_CHAPTERS = [
 {title:'El jardín de la bruja',world:'RE:ZERO',stage:3,opening:'El primer portal se abre sobre jardines donde hasta el viento parece recordar a alguien. Kaien reconoce el olor de la lluvia, pero no el cielo.',closing:'Cuatro voluntades distintas han intentado detenerlo. Kaien descubre que su hoz parece despertar cuando alguien se niega a rendirse.',fighters:[
  ['Subaru Natsuki','No entiendo de dónde saliste, pero no voy a dejar que te acerques a los demás sin saber qué quieres.','Tú tampoco sabes por qué estás aquí, ¿verdad? Se te nota en la cara.'],
  ['Rem','La hoz que llevas tiene una presencia peligrosa. Si representas una amenaza para la mansión, tendré que detenerte.','No percibo crueldad en tus ojos. Aun así, protege esa arma con cuidado.'],
  ['Emilia','Ojalá pudiéramos hablar sin pelear. Pero parece que ese portal va a seguir abriéndose hasta que tomemos una decisión.','Vayas donde vayas, no olvides que elegir también significa hacerse responsable.'],
  ['Reinhard','No cuestiono tu derecho a buscar respuestas. Sí cuestionaré cualquier poder capaz de herir a inocentes. Muéstrame tu resolución.','Tu técnica es imperfecta, pero tu determinación no. Espero que sigas siendo dueño de tus decisiones.']
 ]},
 {title:'La flor que resiste',world:'KAORU HANA',stage:1,opening:'Después de tanta magia, Kaien cae en un barrio tranquilo. Por un momento piensa que el combate lo ha dejado atrás. Una presencia decide lo contrario.',closing:'Una pelea breve puede enseñar más que un ejército. No toda fuerza nace del deseo de herir.',fighters:[
  ['Waguri','¡Espera! Con esa hoz enorme no puedes andar asustando a todo el vecindario. Si no vas a escucharme, tendré que hacerte entrar en razón.','Eres mucho menos aterrador cuando bajas los hombros. Come algo antes de marcharte, ¿sí?']
 ]},
 {title:'Una voz entre cinco',world:'QUINTESSENTIAL QUINTUPLETS',stage:1,opening:'La grieta se abre junto a una escuela. Hay música en una ventana y un desafío inesperado al otro lado del patio.',closing:'La timidez también puede ocultar una valentía inmensa. Kaien se lleva la melodía consigo.',fighters:[
  ['Miku Nakano','No suelo enfrentarme así a nadie… pero si atraviesas ese portal sin escucharme, voy a arrepentirme.','Me temblaban las manos. Supongo que ser valiente no significa dejar de tener miedo.']
 ]},
 {title:'Palabras bajo la nieve',world:'ROSHIDERE',stage:8,opening:'Nieve luminosa cubre una ciudad imposible. Una muchacha observa la hoz con una mezcla de curiosidad y desconfianza.',closing:'Kaien entiende algo sencillo: unas palabras dichas con honestidad pueden sobrevivir incluso al hielo.',fighters:[
  ['Alya Kujou','Ni siquiera te has presentado y ya estás empuñando un arma. ¿Así saludan en tu mundo?','No voy a admitir que me impresionaste… aunque podrías aprender a conversar primero.']
 ]},
 {title:'Ruido en el silencio',world:'BOCCHI THE ROCK!',stage:0,opening:'La guitarra resuena entre anuncios de neón. Kaien no sabe si aquel temblor viene del amplificador o de la chica que lo sostiene.',closing:'La ciudad guarda un acorde torpe y sincero. Kaien, por primera vez, casi sonríe.',fighters:[
  ['Bocchi','¡N-no quiero pelear! ¡Pero la gente está mirando y si huyo van a recordarlo para siempre! ¡Aaaah!','¡Sigo viva! D-digo… ¡bien! Supongo que esto cuenta como un concierto extremo.']
 ]},
 {title:'El disfraz de la valentía',world:'MY DRESS-UP DARLING',stage:1,opening:'Las luces de un festival iluminan a una cosplayer que confunde el acero real con un accesorio demasiado convincente.',closing:'Una sonrisa deja de parecer extraña. Kaien vuelve a su camino sin comprender por qué le importa.',fighters:[
  ['Marin Kitagawa','¡Tu diseño está brutal! Pero esa cosa es una hoz de verdad, ¿cierto? Bueno… ¡veamos qué tan bueno eres!','¡Eso fue épico! En serio, deberías dejar que alguien te arregle un poquito ese flequillo.']
 ]},
 {title:'La fórmula del caos',world:'UMAMUSUME',stage:6,opening:'Un laboratorio aparece suspendido entre árboles rojizos. Agnes observa la grieta como si acabara de ganar una lotería científica.',closing:'Entre explosiones y ecuaciones, el poder de la hoz aumenta. El experimento todavía no tiene explicación.',fighters:[
  ['Agnes Tachyon','¡Sujeto extraordinario! Tu arma presenta anomalías dimensionales deliciosamente absurdas. Una prueba de combate será… imprescindible.','¡Magnífico! Tus parámetros mejoran en tiempo real. ¡Hasta mi hipótesis está emocionada!']
 ]},
 {title:'Voces de otro cielo',world:'VOCALOID',stage:0,opening:'Dos voces atraviesan pantallas de neón. Cada nota dibuja un arco de luz alrededor de la hoz.',closing:'El eco de dos canciones perdura después de que se apagan las luces.',fighters:[
  ['Kasane Teto','¡No puedes entrar al escenario sin ritmo! Si aguantas mi espiral, quizá te deje pasar al siguiente verso.','¡Ja! Tienes un ritmo rarísimo, pero la energía no te falta.'],
  ['Hatsune Miku','En este escenario hasta las batallas tienen melodía. ¿Escuchas el pulso de tus propios pasos?','Una canción puede cruzar muchos mundos. Ojalá encuentres la tuya, Kaien.']
 ]},
 {title:'El peso de un nombre',world:'DEATH NOTE',stage:0,opening:'Cuatro siluetas aguardan entre edificios mojados. Hay demasiadas preguntas y una libreta que nadie deja de observar.',closing:'Kaien deja atrás un juicio en el que nadie parecía inocente de sus propias certezas.',fighters:[
  ['Misa Amane','¡Qué estilo tan oscuro! Pero si estás metido en los planes de Light, primero tendrás que pasar por mí.','¡Qué pesado! Al menos ahora sé que esa hoz no era de utilería.'],
  ['L Lawliet','Un viajero sin documentos, con una anomalía en la mano. La probabilidad de que ocultes algo es considerable.','Tu expresión no cambió al ganar. Curioso. Eso descarta varias de mis primeras teorías.'],
  ['Ryuk','Je, je… no eres un shinigami, pero esa hoz me resulta interesante. Vamos a entretenernos un rato.','Hacía tiempo que no me divertía así. Qué pena que no trajiste manzanas.'],
  ['Light Yagami','Un poder sin leyes ni dueño conocido pone en riesgo cualquier orden. Decidiré si mereces conservarlo.','No comprendo tu ventaja… ni por qué la hoja responde solo a ti. Esto aún no termina.']
 ]},
 {title:'Ajedrez sin tablero',world:'CLASSROOM OF THE ELITE',stage:9,opening:'La siguiente arena es una escuela donde todos calculan lo que el otro hará. Kaien camina sin ocultar su arma.',closing:'Los planes ajenos no pudieron predecir una voluntad que aún no conoce su objetivo.',fighters:[
  ['Suzune Horikita','La disciplina implica pensar antes de actuar. Demuestra que puedes controlar esa fuerza.','La improvisación también es una forma de estrategia… cuando uno está preparado.'],
  ['Arisu Sakayanagi','Cada combate es una partida. Me intriga saber si tu hoz es reina, torre… o una pieza nueva.','He perdido una partida interesante. No me arrepiento de haber movido primero.'],
  ['Kakeru Ryuen','¿Así que el misterioso de la hoz cree que puede pasar por aquí? Vamos a quitarte esa confianza.','Tsk. Pegas duro. Pero lo que me fastidia es que ni siquiera celebras.'],
  ['Kiyotaka Ayanokoji','No tengo razones para odiarte. Tengo razones suficientes para comprobar tus límites.','Has aprendido de tus peleas anteriores. Eso importa más que el arma que llevas.']
 ]},
 {title:'Un hechizo y una promesa',world:'KONOSUBA',stage:2,opening:'Una hechicera bloquea el paso en una llanura de ruinas, recitando su propio título con una seriedad inquebrantable.',closing:'La explosión apaga el paisaje por un instante y deja a Kaien preguntándose cuánta magia podrá soportar su hoz.',fighters:[
  ['Megumin','¡Contempla el poder supremo de mi magia! Si desafías a una archimaga, prepárate para una explosión legendaria.','¡Mi hechizo fue perfecto! Lo de que siguieras de pie… eso fue un detalle inesperado.']
 ]},
 {title:'El tiempo de los inmortales',world:'FRIEREN',stage:6,opening:'Una maga y su aprendiz aguardan bajo una luna roja. Allí los segundos parecen más largos.',closing:'Kaien no sabe cuánto tiempo ha pasado desde que tomó la hoz. Las palabras de Frieren lo acompañan en silencio.',fighters:[
  ['Fern','No ataque primero. Mi maestra dice que lo peligroso es subestimar al rival.','Su técnica ha mejorado durante el combate. Eso requiere una concentración admirable.'],
  ['Frieren','He visto armas que conservan recuerdos de quienes las llevaron. La tuya parece guardar algo mucho más antiguo.','No necesitas descubrir toda la verdad hoy. Pero un día tendrás que mirar dentro de esa hoja.']
 ]},
 {title:'Fantasmas en movimiento',world:'DANDADAN',stage:0,opening:'Energías paranormales se cruzan como cables. Cada retador tiene una teoría diferente sobre el extraño viajero.',closing:'Entre gritos, velocidad y fuerzas invisibles, la soledad de Kaien se siente por un momento menos pesada.',fighters:[
  ['Aira Shiratori','¡Sé reconocer una presencia sobrenatural! Y esa hoz es sospechosísima. ¡Prepárate!','¡No he terminado de investigar! Aunque admito que te mueves bien.'],
  ['Jiji Enjoji','¡Oye, ese instrumento da miedo! ¿Seguro que no vienes de un cuento de terror?','¡Qué salvajada! Apuesto a que Momo no va a creerme.'],
  ['Okarun','El peligro aumenta cuando algo desconocido reacciona a otro poder desconocido. ¡Tengo que intervenir!','Tus movimientos son rápidos… pero lo que más impresiona es que no te paralizas.'],
  ['Momo Ayase','Mira, yo no me fío de los tipos que aparecen de la nada. Si quieres pasar, ¡muéstrame qué intenciones tienes!','No eres un monstruo. Al menos, no por lo que haces con esa arma.']
 ]},
 {title:'La respiración del acero',world:'DEMON SLAYER',stage:6,opening:'Cinco espadachines sienten en la hoz el rastro de un ser de otro mundo. Kaien sostiene su arma sin intentar justificarse.',closing:'Kaien sale con cortes en la camisa y una nueva certeza: proteger algo también puede convertirte en un adversario feroz.',fighters:[
  ['Nezuko Kamado','¡Mmm! ¡Mmm!','Sus ojos pierden la tensión. Nezuko retrocede al ver que Kaien guarda la hoja.'],
  ['Zenitsu Agatsuma','¡¿Por qué siempre me toca lo más peligroso?! ¡Esa hoja es más grande que yo!','¡Sobreviví! No vuelvan a ponerme delante de ese muchacho.'],
  ['Shinobu Kocho','Qué curiosa hoja. Su estructura no se parece a ninguna espada que conozca. ¿Me permites observar su filo en movimiento?','El veneno no siempre está en el metal. A veces está en quien cree tener razón.'],
  ['Tanjiro Kamado','Tu olor es triste, pero no malvado. Aun así, debes demostrar que puedes frenar tu ataque a tiempo.','No sé qué has perdido, Kaien. Pero no dejes que esa soledad decida por ti.'],
  ['Kyojuro Rengoku','¡Magnífico espíritu de combate! ¡Enfrenta mis llamas sin olvidar por qué avanzas!','¡Tu voluntad arde con fuerza! ¡Conserva esa luz incluso si el mundo se oscurece!']
 ]},
 {title:'El sonido de las cadenas',world:'CHAINSAW MAN',stage:9,opening:'Los motores rugen en una ciudad en llamas. La hoz vibra al escuchar el ruido metálico de un adversario imprevisible.',closing:'Kaien descubre que la brutalidad sin cálculo puede romper las defensas más cuidadosas.',fighters:[
  ['Denji','¡Ey, compañero de armas raras! ¡La mía hace más ruido que la tuya! ¿Lo comprobamos?','¡Qué fastidio! Bueno, al menos no me cortaste la merienda.']
 ]},
 {title:'La emoción de la fuerza',world:'MOB PSYCHO 100',stage:2,opening:'Una ciudad parece plegarse por obra de poderes psíquicos. Kaien siente que el aire pesa antes de cada encuentro.',closing:'Las emociones que Kaien ha escondido durante tanto tiempo empiezan a filtrarse en su energía violeta.',fighters:[
  ['Arataka Reigen','¡Joven! Soy un especialista en sucesos inexplicables. Primero comprobaremos tus habilidades con una técnica secreta.','Ejem… el verdadero talento es saber cuándo detenerse. Esa parte todavía la estás aprendiendo.'],
  ['Teruki Hanazawa','Tu presencia deforma el aire a tu alrededor. No voy a permitir que causes una catástrofe.','Tengo que admitirlo: tus movimientos ya no son los de un principiante.'],
  ['Shigeo Kageyama','No quiero lastimarte. Pero tampoco quiero que nadie salga herido por ese poder.','Tener una gran fuerza no obliga a usarla siempre. Puedes elegir.']
 ]},
 {title:'Lo que significa ser héroe',world:'MY HERO ACADEMIA',stage:9,opening:'Dos estudiantes entrenan entre edificios dañados. La palabra héroe provoca en Kaien un recuerdo incompleto.',closing:'El recuerdo del héroe que mató al monstruo sigue sin rostro claro. Kaien no sabe si agradecerle o temerle.',fighters:[
  ['Deku','¡Esa hoz tiene un alcance enorme! Si te enfrento sin pensar, quedaré fuera en segundos.','Anoté tres mejoras de tu técnica. Tú también deberías estudiar cómo peleas.'],
  ['Bakugo','¡Deja de mirarme con esa cara tranquila! ¡Voy a hacer que te tomes esto en serio!','¡Tch! ¡La próxima vez no vas a tener tanta suerte!']
 ]},
 {title:'La espada sin magia',world:'BLACK CLOVER',stage:10,opening:'Un espadachín que anula la magia encuentra una resonancia imposible en el acero de Kaien.',closing:'Una energía que parecía inagotable puede ser silenciada. Kaien entiende el valor de su técnica sin recurrir al poder.',fighters:[
  ['Asta','¡Yo tampoco nací con un poder increíble! ¡Muéstrame cuánto te has esforzado para llegar aquí!','¡Eso es! ¡No dejes que ninguna espada, ni siquiera tu hoz, luche por ti!']
 ]},
 {title:'Horizontes sin cadenas',world:'ONE PIECE',stage:5,opening:'El océano ruge bajo un barco imposible. Cinco viajeros consideran la hoz una amenaza y una curiosidad.',closing:'El horizonte queda abierto. Kaien empieza a comprender que la libertad no exige una explicación para cada paso.',fighters:[
  ['Nami','¡No sé qué precio tiene esa hoz, pero no voy a dejar que destruyas nuestro barco!','¡Me debes una reparación! …Aunque admito que no rompiste nada importante.'],
  ['Nico Robin','Los objetos antiguos tienen historias. El tuyo parece haber atravesado algo peor que el tiempo.','Quizá algún día entiendas el pasado de tu arma. Espero que estés preparado para escucharlo.'],
  ['Sanji','No se entra en el territorio de mis amigos blandiendo una hoja. Te enseñaré mejores modales.','No peleas por placer. Eso te distingue de muchos que he conocido.'],
  ['Roronoa Zoro','Esa hoja tiene un filo extraño. Vamos a ver si sabes controlarlo cuando te aprietan.','Tienes futuro, espadachín. Aunque deberías aprender a distinguir la izquierda de la derecha.'],
  ['Monkey D. Luffy','¡Una hoz gigante! ¡Qué genial! ¡Quiero ver qué tan fuerte eres!','¡Jajaja! ¡Estuvo buenísimo! ¡Si algún día vuelves, peleamos otra vez!']
 ]},
 {title:'La sombra del nombre',world:'NARUTO',stage:1,opening:'Un bosque de pétalos recibe a Kaien. Seis ninjas lo empujan a aprender movimientos que nunca había imaginado.',closing:'Las sombras que cruzaron el bosque dejan señales en la hoz. La voluntad de Kaien sigue siendo suya.',fighters:[
  ['Sakura Haruno','Con esa arma puedes herir a cualquiera a muchos metros. Demuestra que sabes medir tu fuerza.','Tienes lesiones pequeñas por todas partes. ¡No confundas resistencia con invulnerabilidad!'],
  ['Kakashi Hatake','Tu postura no pertenece a ninguna escuela que conozca. Probemos qué haces frente a un adversario impredecible.','Aprendes rápido. Recuerda que la experiencia no sirve si ignoras a tu compañero de batalla.'],
  ['Naruto Uzumaki','¡No sé de dónde vienes, pero nadie llega hasta aquí sin tener una razón! ¡Voy a sacártela en combate!','Oye… no tienes que cargarlo todo solo. Recuérdalo cuando vuelvas a caminar.'],
  ['Sasuke Uchiha','El poder que llevas no es tuyo por nacimiento. Tendrás que probar que eres capaz de dominarlo.','Confiar demasiado en una sola arma te hará vulnerable. Aprende a ver más allá del filo.'],
  ['Itachi Uchiha','Una verdad incompleta puede ser una prisión. No permitas que tu recuerdo del héroe sea la única versión.','Hay silencios que protegen y silencios que destruyen. Algún día distinguirás uno del otro.'],
  ['Madara Uchiha','Tu fuerza ha crecido, pero sigues atado a una simple pregunta. ¡Que el combate te muestre su inutilidad!','No me has vencido por saber más. Has vencido porque no dejaste de avanzar.']
 ]},
 {title:'Maldiciones y decisiones',world:'JUJUTSU KAISEN',stage:7,opening:'La energía maldita rodea las columnas de una academia. La hoja reacciona de forma violenta ante cuatro combatientes.',closing:'La hoz resiste la presión de fuerzas terribles. Kaien siente que su transformación está cerca de completarse.',fighters:[
  ['Yuji Itadori','No me importa de dónde salió tu arma. Me importa lo que hagas con ella cuando alguien necesite ayuda.','Si eres capaz de elegir por ti mismo, entonces no estás perdido.'],
  ['Maki Zenin','El arma no te convierte en un luchador. Tus pies, tus manos y tu decisión sí. Muéstrame tu técnica.','Ya veo. Has dejado de apoyarte en la hoja como si fuera una muleta.'],
  ['Gojo Satoru','Vaya, vaya. Ese filo parece no estar muy de acuerdo con las reglas del espacio. ¿Jugamos a comprobarlo?','Tienes una cara tremenda para alguien que acaba de sobrevivir a mi entrenamiento.'],
  ['Sukuna','Un insecto que arrastra el arma de algo más grande. ¡Enséñame cuánto de ese poder eres capaz de soportar!','La hoja no es el amo, mocoso. Recuerda quién debe decidir cuándo cortar.']
 ]},
 {title:'La memoria del filo',world:'BLEACH',stage:8,opening:'La niebla se rompe bajo cuatro presencias espirituales. La hoz parece haber esperado este lugar durante años.',closing:'Kaien resiste el reflejo oscuro de su arma. Una nueva técnica se inscribe en el acero.',fighters:[
  ['Orihime Inoue','No quiero hacerte daño. Pero tu arma está temblando… y eso me preocupa.','Lo importante es que puedas detenerte antes de hacer daño a quien no lo merece.'],
  ['Rukia Kuchiki','Toda hoja necesita un nombre y una responsabilidad. ¿Conoces alguna de las dos?','Entonces comienza por la responsabilidad. El nombre puede esperar.'],
  ['Ichigo Kurosaki','Deja de ocultar lo que sientes detrás de esa cosa. En combate, eso puede costarte todo.','Ahora sí peleaste de verdad. No confundas control con indiferencia.'],
  ['Sosuke Aizen','Qué interesante. Te desplazas entre mundos sin entender la mano que mueve las piezas.','La certeza es una debilidad deliciosa. Mejor para ti que todavía tengas dudas.']
 ]},
 {title:'Los segundos prestados',world:'DATE A LIVE',stage:11,opening:'Una ciudad se congela en mitad de la noche. El tic-tac de un reloj acompaña cada paso de Kaien.',closing:'La pelea termina, pero el reloj sigue sonando dentro de la grieta.',fighters:[
  ['Kurumi Tokisaki','Ara, ara… un joven solitario con una hoz ajena. ¿Cuántos segundos estarías dispuesto a perder por una respuesta?','Qué interesante. Tu tiempo corre de forma distinta desde que atravesaste el primer portal.']
 ]},
 {title:'El ejército de las sombras',world:'SOLO LEVELING',stage:10,opening:'Sombras vivas cruzan un coliseo. Dos cazadores evalúan un poder que ningún sistema de rangos podría medir.',closing:'El eco de un ejército se apaga. Kaien descubre que incluso una presencia solitaria puede llenar una arena.',fighters:[
  ['Cha Hae-in','Tus pasos revelan cansancio, pero no vacilación. Voy a comprobar si puedes seguir así bajo presión.','La fuerza no solo consiste en golpear más fuerte. Hoy has demostrado saberlo.'],
  ['Sung Jinwoo','Un arma heredada de un monstruo puede darte poder. Lo difícil es impedir que determine quién eres.','La oscuridad no exige obediencia. Has elegido caminar entre ella sin arrodillarte.']
 ]},
 {title:'Un golpe imposible',world:'ONE PUNCH MAN',stage:9,opening:'En una ciudad silenciosa, un hombre con capa espera frente a un puesto de ofertas cerrado.',closing:'No toda batalla necesita durar horas para cambiar a alguien. Kaien respira y guarda silencio.',fighters:[
  ['Saitama','¿Eh? ¿Otra persona con un arma enorme? Bueno, terminemos rápido, que tengo cosas que comprar.','Oh. Eso sí estuvo entretenido. Supongo que llegaré tarde al supermercado.']
 ]},
 {title:'Más allá del límite',world:'DRAGON BALL',stage:10,opening:'El cielo se enciende. Cinco guerreros observan el aura de una hoz que ha cruzado demasiados universos.',closing:'Kaien alcanza el borde del último portal. Siente cientos de presencias al otro lado. Ninguna parece dispuesta a esperar.',fighters:[
  ['Trunks del Futuro','He visto mundos destruidos por fuerzas que nadie quiso detener a tiempo. Necesito saber de qué lado lucharás.','La prudencia no es cobardía. Recuerda eso cuando encuentres al verdadero responsable.'],
  ['Gohan','Tu crecimiento es impresionante, pero no descuides aquello por lo que estás luchando.','La fuerza sin propósito puede hacerte perder lo que querías proteger.'],
  ['Vegeta','¡No te atrevas a creer que ese truco de portales te pone a la altura de un saiyajin!','Admito tu progreso. ¡Pero jamás confundas superar un límite con no tener ninguno!'],
  ['Goku','¡Oye, esa energía es nueva para mí! ¡Veamos hasta dónde podemos llevarla!','¡Buen combate! Todavía puedes mejorar muchísimo. Esa es la parte divertida.'],
  ['Broly','¡¡GRAAAAH!!','La furia retrocede. La hoz vibra como si hubiera reconocido un poder familiar.']
 ]},
 {title:'COLISIÓN MULTIVERSAL',world:'EL ÚLTIMO UMBRAL',stage:2,opening:'El último portal no conduce a un mundo. Conduce al lugar donde todas las grietas coinciden. Rostros conocidos vuelven, pero sus movimientos son más rápidos y sus golpes más precisos.',closing:'Las grietas se cierran una a una. La hoz queda silenciosa… solo por un segundo. En el filo aparece un símbolo que Kaien había visto donde cayó el monstruo.',fighters:[]}
];
const V41_FINAL_NAMES=['Sukuna','Madara Uchiha','Sung Jinwoo','Asta','Gojo Satoru','Broly','Ichigo Kurosaki','Reinhard','Sosuke Aizen','Naruto Uzumaki','Goku','Vegeta','Frieren','Kakashi Hatake','Saitama','Monkey D. Luffy'];
const V41_ABILITY_NAMES=['CORTE DIMENSIONAL','ESPÍRITU ERRANTE','HOZ VENENOSA','ONDA DE QUIETUD','CORO DE ALMAS','DOMINIO: FRACTURA ABSOLUTA'];
/* Rotate through the twelve ORIGINAL V40 painted stages. Every universe gets
   one thematic arena, retained for all of its rivals; no generic map is used. */
const V41_STAGE_ROUTE=[
  0,1,10,8,0,3,6,0,9,4,2,6,0,1,9,2,10,4,5,1,7,8,11,10,9,3,2
];
V41_CHAPTERS.forEach((ch,i)=>{ch.stage=V41_STAGE_ROUTE[i]});

// Kaien's inner monologue changes with each universe. The scythe belonged to
// the god-level creature slain by his world's celebrated, secretive hero.
// No revelation here overrides the unresolved mystery reserved for phase 2.
const V41_CHAPTER_VOICE=[
  ['Yo estaba caminando solo. Un segundo después, la hoz tiró de mi brazo y el mundo desapareció. Si esto es un sueño, duele demasiado.','No conozco a nadie aquí. Pero he aprendido a sostener la hoz sin dejar que me arrastre.'],
  ['No hay monstruos ni castillos. Hay gente viviendo tranquila. ¿Por qué la grieta me trajo precisamente hasta ellos?','No todo desafío nace del odio. Creí que solo existían enemigos y aprendí a escuchar.'],
  ['Una escuela, una canción y un arma que no encaja en ninguna de las dos. Debo parecer una pesadilla ambulante.','Quizá todavía pueda recordar algo bello sin que el filo me lo arrebate.'],
  ['En mi mundo nunca nevó así. Las huellas desaparecen detrás de mí, como si este lugar se negara a admitir que existo.','Puedo elegir lo que digo, aunque no eligiera dónde aparecer.'],
  ['Oigo una guitarra descompasada. Pensaba que el silencio me protegía; ahora ni siquiera sé si lo extraño.','He aprendido que el miedo también puede hacerte caminar hacia delante.'],
  ['Entre disfraces y luces, soy el único que vino con un arma real. No puedo fingir que eso no importa.','Alguien vio algo interesante en mí antes de ver un peligro. Es una sensación extraña.'],
  ['Si esa científica descubre qué hace la hoz, quizá encuentre una pista sobre el héroe que la dejó abandonada.','He mejorado, sí. Pero ni una fórmula puede decirme por qué fui elegido.'],
  ['Dos voces nacen de la misma electricidad que ilumina esta ciudad. Mi arma responde a su ritmo como un corazón ajeno.','Cuando todo quede oscuro, quizá recuerde que hubo música en algún lugar.'],
  ['Una libreta, un nombre, una sentencia. No permitiré que nadie decida mi historia con tinta.','Conocer la verdad no es lo mismo que tener derecho a gobernar la vida de otro.'],
  ['Aquí calculan cada palabra. Yo ni siquiera sé cuál será mi próximo destino. Soy una pieza que no aparece en su tablero.','No revelé mis secretos porque no los tengo. Tal vez eso fue lo único que no pudieron prever.'],
  ['La magia vuelve a perseguirme. La hoz vibró antes de que apareciera la grieta; parece anticipar incluso los desastres.','Si sobrevivo a una explosión, sobreviviré también a la duda.'],
  ['Hay algo familiar en esta calma tan larga. La hoja parece recordar a su anterior dueño mucho mejor que yo.','No quiero que mi tiempo se mida solo por los rivales que caen ante mí.'],
  ['Una sombra corre por la pared sin dueño. En mi mundo también huía de las miradas; aquí hasta los fantasmas me encuentran.','He dejado de correr cuando siento que me observan. Todavía me cuesta cuando alguien me entiende.'],
  ['Cinco espadachines. Cada uno ve un monstruo diferente en mi hoz. Yo también me pregunté si el anterior dueño seguía dentro.','Un filo no necesita odio para ser peligroso. A partir de hoy tendré más cuidado.'],
  ['El metal de sus armas suena como el mío, pero el mío está callado. Demasiado callado para lo que está ocurriendo.','La fuerza sin dirección hace ruido. Yo necesito aprender a decidir antes de cortar.'],
  ['No puedo ver ese poder, pero lo siento alrededor del cuello. Mi transformación responde al miedo que intento esconder.','Si las emociones empujan el filo, debo aprender a sostener mis emociones.'],
  ['En mi mundo hubo un héroe. Mató al monstruo que llevaba esta hoz. Nunca supe qué quiso hacer con su victoria.','El nombre de héroe no responde por sí solo a ninguna pregunta.'],
  ['Una espada sin magia frente a mi hoz imposible. Si pierdo su poder por un instante, ¿qué quedará de mí?','Sigo siendo yo incluso cuando la hoja deja de brillar. Eso debería haberlo sabido desde el principio.'],
  ['El mar se extiende más lejos de lo que alcanzan las grietas. ¿Cómo puede existir tanta libertad y ninguna salida para mí?','No necesito un destino escrito para seguir caminando.'],
  ['Estos guerreros cargan historias más pesadas que mi arma. No tengo a nadie esperando mi regreso; no sé si eso es libertad.','El poder creció otra vez. Ahora debo impedir que crezca más rápido que mi juicio.'],
  ['La presión maldita aprieta el aire. Mi hoz quiere responder sola, como si recordara un enemigo que yo nunca conocí.','La transformación despertó, pero aún puedo detener el brazo antes de que caiga.'],
  ['Dicen que las armas pueden tener alma. Si la mía habla, temo reconocer una voz que no debería conocer.','Una historia ajena no tiene por qué convertirse en mi sentencia.'],
  ['El reloj dejó de avanzar. La grieta no. Empiezo a sospechar que quien me mueve entre mundos conoce mis pasos futuros.','Cada segundo que recupero me pertenece, incluso si otros eligieron el camino.'],
  ['Un ejército de sombras. Yo sigo solo, y sin embargo ya no soy el mismo que encontró una hoz entre las ruinas.','La soledad me enseñó a resistir. Ahora debo aprender a no esconderme detrás de ella.'],
  ['Un hombre parece no temer nada. Yo he pasado tantos mundos intentando fingir precisamente eso.','Tal vez la fuerza más difícil sea saber cuándo dejar de demostrarla.'],
  ['He cruzado universos enteros para aprender lo poco que sabía. Siento la última grieta delante de mí; no pienso obedecerla sin preguntar.','El filo vibra como aquel día, junto al cadáver del monstruo. Del otro lado me esperan respuestas… o una trampa.']
];

// Unique back-and-forth for each of the 67 rival encounters. Order per entry:
// Kaien's answer, the rival's second line, Kaien's reflection after victory.
const V41_FIGHT_VOICE={
 'Subaru Natsuki':['No conozco tu mansión ni a tus amigos. Solo recuerdo caminar por mi ciudad y despertar aquí con esta hoz.','Entonces entenderás por qué no puedo confiar en alguien que apareció de la nada. ¡Vamos, explícate peleando!','Has peleado por personas que te esperan. Yo no tengo esa excusa. Aun así, no quise herirte.'],
 'Rem':['Esa presencia también me asusta. La encontré junto al cuerpo de un monstruo al que derrotó un héroe.','Una historia así hace tu arma más inquietante, no menos. Vigilaré cada movimiento.','Proteges tu hogar incluso cuando te cuesta. Quisiera entender esa clase de lealtad.'],
 'Emilia':['Intenté hablar en los otros mundos. Las grietas solo se abren cuando termina una pelea.','Entonces luchemos sin odio. Prométeme que te detendrás cuando uno de los dos no pueda más.','Me pediste una promesa mientras levantaba el filo. La cumplí. Eso también debe contar.'],
 'Reinhard':['No elegí a quien llevaba la hoz antes que yo. Pero puedo elegir qué hago con ella.','Las palabras son un buen comienzo. Ahora deja que tus acciones sostengan ese juramento.','No sé si merezco este poder. Sé que todavía puedo decidir no abusar de él.'],
 'Waguri':['Lo siento. La hoja es más grande que la puerta de tu casa y no se puede esconder en un bolsillo.','Pues al menos aprende a caminar sin apuntarle con ella a todo el mundo, ¿sí?','Casi había olvidado cómo sonaba una regañada por algo tan normal. Gracias… supongo.'],
 'Miku Nakano':['No tienes que demostrar nada porque haya gente mirando. Yo tampoco quería aparecer aquí.','Lo sé, pero esta vez quiero ser la persona que no se marcha antes de intentarlo.','Tartamudeaste antes de atacar y aun así lo hiciste. Yo debería dejar de usar el silencio como refugio.'],
 'Alya Kujou':['Es una presentación terrible. Me llamo Kaien y no tengo idea de cómo volver a casa.','Mucho mejor. Ahora procura mostrar la misma educación cuando esquives mis ataques.','No entendí todo lo que dijiste en voz baja, pero creo que no fue un insulto.'],
 'Bocchi':['Si prefieres, podemos esperar. Las manos te tiemblan más que el amplificador.','¡No! Si esperamos me voy a imaginar mil finales horribles. ¡Es peor!','Dijiste que el público te asustaba más que mi hoz. Hay valor en seguir tocando así.'],
 'Marin Kitagawa':['No es un accesorio. Todavía tiene marcas de la criatura que la llevaba antes.','¡Entonces es muchísimo más increíble… y muchísimo más peligrosa! No te descuides.','Pensaste primero en cómo me veía, no en lo extraño que soy. Eso me desconcertó.'],
 'Agnes Tachyon':['¿Puedes estudiar la grieta sin arrancarme la hoz del brazo? Preferiría conservarlo.','¡Un excelente consentimiento experimental! Ahora observa cómo reaccionan tus reflejos a la presión.','Tus números no explicaron el viaje. Al menos confirmaron que mi cuerpo sí puede mejorar.'],
 'Kasane Teto':['No sigo ningún compás. Solo intento que el filo no marque el ritmo por mí.','Entonces voy a improvisarte una melodía imposible de ignorar. ¡A ver si sigues el paso!','El último golpe coincidió con la última nota. No fue intencional… creo.'],
 'Hatsune Miku':['Nunca aprendí música. Antes de la grieta, casi todos mis días eran silenciosos.','La música también se aprende escuchando. Intenta oír el intervalo antes del siguiente ataque.','Por un instante dejé de contar golpes y empecé a escuchar. No esperaba que funcionara.'],
 'Misa Amane':['No conozco a Light. Y preferiría que nadie escribiera mi nombre en esa libreta.','¡Pues deja de actuar como un sospechoso misterioso! ¡Defiéndete!','Me juzgaste antes de conocerme. Me temo que yo hice lo mismo con tu entusiasmo.'],
 'L Lawliet':['Si tuviera un plan, sería más fácil responderte. La verdad es que no recuerdo haber cruzado el primer portal.','La ausencia de un plan también es información. Voy a observar cómo reaccionas cuando tu estrategia falle.','Me interrogaste con cada movimiento. Por primera vez pensé antes de responder con la hoz.'],
 'Ryuk':['¿Eres de la especie del monstruo que murió en mi mundo? La hoja se ha puesto fría.','Je, je. No te daré esa respuesta gratis. Primero quiero ver cuánto entretiene ese juguete.','Te reíste de todo el combate. No sé si eso te hace libre o simplemente cruel.'],
 'Light Yagami':['Un héroe también llamó monstruo a alguien antes de matarlo. No confío ciegamente en ninguna sentencia.','Un poder sin control necesita reglas. La pregunta es quién tiene derecho a escribirlas.','Tu idea del orden parecía otra clase de jaula. No pienso entrar en ella.'],
 'Suzune Horikita':['He sobrevivido improvisando. Si tengo una debilidad, es que nunca pude entrenar con alguien.','Entonces empieza por aprender a reconocer tus hábitos antes de que un rival los aproveche.','Contaste mis errores con precisión. No fue agradable, pero me será útil.'],
 'Arisu Sakayanagi':['No soy una pieza nueva. Soy una persona a la que empujaron dentro de tu tablero.','En toda partida las piezas creen moverse por voluntad propia. Demuéstrame lo contrario.','Una victoria no demuestra quién mueve las piezas. Esa pregunta se volvió más difícil.'],
 'Kakeru Ryuen':['No vine a quitarte nada. Lo único que llevo lo recogí de unas ruinas.','Entonces veamos si tienes el coraje de conservarlo cuando alguien intente arrebatártelo.','Intentaste provocarme hasta que perdiera el control. No te di ese gusto.'],
 'Kiyotaka Ayanokoji':['Si me observas tanto, dime algo: ¿peleas por necesidad o porque quieres descubrir una debilidad?','Ambas posibilidades son compatibles. Lo interesante será cuál de las dos revelas tú.','No me dijiste si ganaste información. Quizá tu silencio fue la respuesta.'],
 'Megumin':['Si esa explosión alcanza el portal, quizá no pueda regresar. ¿De verdad necesitas tanta magia?','¡Una gran explosión jamás es innecesaria! ¡Prepárate para contemplar mi obra maestra!','Jamás había visto a alguien sonreír tanto después de agotar todo su poder.'],
 'Fern':['Tus movimientos son demasiado precisos. Me costará acercarme si no dejo de lanzarme sin pensar.','Bien observado. La prudencia será tan importante como la velocidad.','Me enseñaste a esperar el instante correcto en vez de perseguir cada abertura.'],
 'Frieren':['¿Una hoja puede guardar recuerdos? Fue de un monstruo que murió antes de que pudiera preguntarle nada.','Hay objetos que tardan siglos en revelar sus historias. No confundas silencio con ausencia.','Por primera vez pensé en la hoz como algo que existía mucho antes que yo.'],
 'Aira Shiratori':['Si conoces a los espíritus, quizá puedas decirme por qué la hoja responde cuando nadie la toca.','¡Lo sabía! ¡Definitivamente necesitamos una prueba exorcista en condiciones!','No sé si me limpiaste de un espíritu. Sí sé que ahora escucho la hoja con más atención.'],
 'Jiji Enjoji':['En mi ciudad también daban miedo las historias de monstruos. Nunca pensé terminar llevando su arma.','¡Pues eso es justamente el comienzo de una película de terror! ¡Vamos, protagonista!','Hasta cuando estabas asustado encontraste un chiste. Yo he olvidado hacer eso.'],
 'Okarun':['Mi arma atravesó demasiados portales sin perder su forma. Tal vez no obedezca las reglas de tus energías.','Entonces analizaré sus patrones en movimiento. ¡No pienso quedarme quieto!','Cambiaste de velocidad varias veces. Si no me adapto, el siguiente rival me alcanzará.'],
 'Momo Ayase':['No necesito que confíes en mí. Solo que apartes a la gente antes de que empecemos.','Eso al menos suena responsable. Ahora veamos si puedes sostenerlo bajo presión.','Me juzgaste por cómo protegí a los demás. Fue más justo que juzgarme por la hoz.'],
 'Nezuko Kamado':['No sé si estás protegiendo a alguien o intentando protegerte de mí. Bajaré la hoja primero.','¡Mmm…!','No hubo necesidad de explicar nada. Te bastó ver que podía detenerme.'],
 'Zenitsu Agatsuma':['Yo también tengo miedo. La diferencia es que ya no puedo fingir que no estoy aquí.','¡¿Y eso se supone que me anime?! ¡No, no, no! ¡Vamos a acabar con esto!','Gritaste todo el tiempo, pero oí cuándo decidiste dejar de huir.'],
 'Shinobu Kocho':['No sé si el veneno de esta hoja es suyo o mío. Apenas estoy aprendiendo a usarla.','Entonces no debería molestarte que ponga a prueba tu control. Por seguridad, naturalmente.','Tu sonrisa no me engañó. Aprendí a observar el peligro detrás de los gestos tranquilos.'],
 'Tanjiro Kamado':['No perdí a una persona. Perdí mi lugar en el mundo, y no sé si es lo mismo.','Eso también duele. Pero el dolor no te obliga a convertirte en alguien cruel.','Dijiste que olía a tristeza. Quizá tienes razón sobre algunas cosas que aún niego.'],
 'Kyojuro Rengoku':['Si mi fuerza crece, también crece la posibilidad de herir a quien no deba. ¿Cómo lo soportas?','¡Con convicción! ¡Que cada golpe responda a una decisión firme y honesta!','No eres ruidoso para ocultar miedo. Eres ruidoso porque crees en lo que dices.'],
 'Denji':['La tuya también hace un ruido horrible. Por primera vez mi hoz parece la opción discreta.','¡Jajaja! ¡Entonces que gane la herramienta más peligrosa!','No sé cómo sigues peleando con tanta hambre. Yo apenas puedo ignorar el cansancio.'],
 'Arataka Reigen':['Si eres experto en fenómenos, ¿puedes decirme por qué viajé sin abrir un portal?','¡Por supuesto! Aunque primero necesito comprobar un pequeño detalle de tus reflejos.','No sé si eres el especialista que afirmas, pero me hiciste pensar antes de golpear.'],
 'Teruki Hanazawa':['Esa presión en el aire viene de mí y no sé cómo detenerla del todo.','Entonces vamos a ponerle un límite antes de que lo haga alguien menos paciente.','No dominé tu poder; aprendí que el mío tampoco es una excusa para perder la calma.'],
 'Shigeo Kageyama':['He guardado tantas emociones que ahora salen cuando muevo la hoz. No me gusta.','No necesitas esconderlas. Necesitas reconocerlas antes de que lastimen a alguien.','Tu quietud pesaba más que cualquier golpe. Voy a recordar eso cuando me falte control.'],
 'Deku':['Antes era incapaz de atravesar a un enemigo con un corte limpio. Ahora temo haber aprendido demasiado rápido.','Entonces pensemos en cómo defender a otros sin depender siempre de tu golpe más fuerte.','Anotaste incluso mis pasos en falso. Nunca nadie se había tomado el tiempo de estudiarme así.'],
 'Bakugo':['Puedes gritar todo lo que quieras. Yo voy a escuchar el ruido de tus explosiones antes de moverme.','¡Pues escucha bien, porque no vas a tener tiempo de pensar cuando empiece!','Tu fuerza castiga cualquier distracción. No volveré a entrar en una pelea creyéndome invulnerable.'],
 'Asta':['He dependido de un arma que ni siquiera me pertenecía. ¿Y si un día deja de responderme?','¡Entonces tendrás que seguir luchando con todo lo que has aprendido! ¡Eso nadie te lo quita!','Me hiciste pelear por mí mismo, no por la hoja. Necesitaba recordar la diferencia.'],
 'Nami':['No voy a tocar tu barco. Si corto algo, será el camino por donde apareció la grieta.','¡Pues apunta bien! ¡Cada tabla de esta cubierta cuesta dinero!','He recorrido ciudades enteras sin preocuparme por lo que rompía al aterrizar. Debería cambiar eso.'],
 'Nico Robin':['La hoja perteneció a una criatura antigua. Nadie me explicó qué era, ni por qué quedó abandonada.','Las ruinas rara vez cuentan toda su historia. A menudo ocultan lo que sus vencedores prefirieron callar.','Preguntaste por el monstruo antes que por el héroe. Quizá estuve mirando el recuerdo equivocado.'],
 'Sanji':['No necesito una lección de etiqueta con una patada en la cara. Pero entiendo que estés protegiendo a los tuyos.','¡Entonces aprende a anunciarte sin esa hoja levantada! ¡Defiéndete!','Tus movimientos me obligaron a cuidar la distancia. También tus palabras.'],
 'Roronoa Zoro':['Mi hoja curva quiere arrastrarme en cada giro. No sé si una espada sería más sencilla.','La forma importa menos que el agarre. Si el arma dicta tu paso, ya estás perdiendo.','Me corregiste el peso del cuerpo sin detenerte a explicarlo. Creo que entendí.'],
 'Monkey D. Luffy':['No entiendo cómo sonríes frente a algo que podría cortar tu barco por la mitad.','¡Porque va a ser una pelea increíble! ¡Ven, no te quedes ahí parado!','No peleaste para demostrar quién mandaba. Solo porque querías luchar. Qué extraño se siente.'],
 'Sakura Haruno':['Dejé de contar mis heridas después del séptimo portal. No fue una buena idea.','¡En eso estamos de acuerdo! ¡Una lesión ignorada puede costarte el siguiente combate!','Tienes razón. Aguantar golpes no sirve de nada si luego no puedo levantar el brazo.'],
 'Kakashi Hatake':['Nadie me entrenó. Aprendí solo, golpeando cosas que casi siempre golpeaban más fuerte.','Entonces vamos a comprobar si puedes aprender observando al rival en vez de recibir sus ataques.','Cambiaste el ritmo cada vez que pensé comprenderlo. Tengo que anticipar, no solo reaccionar.'],
 'Naruto Uzumaki':['No tengo un motivo heroico. Quiero entender quién me trajo aquí y encontrar mi camino de vuelta.','¡Eso ya es un motivo! ¡Pero no tienes por qué convertirlo en una carga que lleves solo!','No prometí volver ni quedarme. Solo admití que quizá no pueda resolverlo todo en silencio.'],
 'Sasuke Uchiha':['La tomé del suelo después de la muerte de un monstruo. No pretendía robar su fuerza.','La intención con que la tomaste no cambia el riesgo de depender de ella.','Casi perdí el control cuando quisiste quitarme la hoz. Debo examinar esa reacción.'],
 'Itachi Uchiha':['El héroe de mi mundo mató al monstruo. Todos celebraron, pero él nunca explicó lo que hizo después.','Una verdad contada por un solo vencedor siempre deja preguntas sin responder.','Tus palabras me hicieron recordar que nadie vio realmente lo que ocurrió al final.'],
 'Madara Uchiha':['No sé si la grieta obedece a alguien. Sé que cada vez soy más fuerte y eso empieza a preocuparme.','El poder sin ambición es una contradicción. Quiero ver cuánto tardas en descubrir tu deseo.','Intentaste convertir mi incertidumbre en vergüenza. La mantendré conmigo hasta hallar la verdad.'],
 'Yuji Itadori':['Mi hoz puede romper la arena. Me preocupa no saber si seré capaz de detenerla cuando haya alguien cerca.','Entonces entrenemos precisamente eso. Si vas a usarla, tienes que responder por cada corte.','Pude levantar el filo sin bajarlo contra ti. Un control pequeño, pero real.'],
 'Maki Zenin':['No conozco una escuela de armas. La curvatura de la hoz me obliga a improvisar.','Improvisar no es excusa para tener los pies mal colocados. Corrígelo antes de que te derribe.','Me hiciste entrenar el equilibrio. Ni una grieta dimensional puede sustituir la técnica.'],
 'Gojo Satoru':['Tu espacio parece doblarse alrededor de mí. Curioso: mi hoz también corta lugares donde no debería haber nada.','¡Esa es la parte divertida! Veamos cuál de nuestras reglas se rompe primero.','Nunca había peleado contra alguien que se reía mientras alteraba la distancia. Sobreviví por muy poco.'],
 'Sukuna':['Esta hoja perteneció a algo que llamaban monstruo. Si esperas que me convierta en él, vas a decepcionarte.','¡Qué arrogancia! Ni siquiera sabes si esa cosa sigue dormida dentro de tu arma.','No negaré que la hoja quiso seguir cortando. Esta vez fui yo quien la detuvo.'],
 'Orihime Inoue':['Cuando duermo, el filo emite una luz morada. No sé si pide ayuda o intenta advertirme.','Una señal extraña no siempre significa maldad. Pero debes escucharla sin cederle el control.','Peleaste para protegerme de mi propia fuerza. No voy a olvidar ese gesto.'],
 'Rukia Kuchiki':['Solo sé que fue de un monstruo derrotado por un héroe. Nunca aprendí su verdadero nombre.','Empieza por conocer la responsabilidad que llevas en las manos. El nombre vendrá después.','Tus palabras me hicieron pensar que la hoz podría tener una historia distinta de su dueño.'],
 'Ichigo Kurosaki':['He pasado tantos mundos sin hablar con nadie de verdad. En combate resulta más fácil ocultarlo.','Eso no es control. Si no reconoces lo que te empuja, terminarás golpeando a ciegas.','Me obligaste a dejar de fingir indiferencia. Resulta más agotador que mover la hoja.'],
 'Sosuke Aizen':['Si alguien decide los destinos, tuvo que conocerme antes de que encontrara la hoz. ¿Quién gana con ello?','Esa es una pregunta más interesante que preguntar dónde está la salida.','No voy a aceptar una respuesta solo porque suene elegante. He visto demasiadas trampas.'],
 'Kurumi Tokisaki':['Todo el tiempo que llevo viajando parece prestado. A veces olvido cómo sonaba mi ciudad.','Entonces cuida tus segundos. No sabrás cuántos tienes hasta que empiecen a faltar.','Oí el reloj incluso cuando terminó la pelea. Quizá no sea un sonido del lugar.'],
 'Cha Hae-in':['He mejorado mi fuerza, pero mi cuerpo aún se cansa. No sé cuánto más durará esta cadena.','Por eso voy a exigirte ritmo, defensa y paciencia. Un cazador cansado comete errores.','Me hiciste medir mis respiraciones. Resistir no puede consistir en ignorar el dolor.'],
 'Sung Jinwoo':['Tú caminas acompañado de sombras. Yo llevo la sombra de una criatura que ni siquiera conocí.','La oscuridad no te convierte en su heredero. Tus elecciones sí te definirán.','No me ofreciste una respuesta fácil. Me mostraste que hasta las sombras pueden obedecer límites.'],
 'Saitama':['He oído hablar de guerreros invencibles. Después de todo este viaje, esperaba algo más solemne.','¿Solemne? Solo quería comprar antes de que cerraran. Bueno, ya que estás aquí…','Pensé que el poder final tendría un discurso. Tenía una bolsa de compras. Quizá yo también exagero.'],
 'Trunks del Futuro':['He visto una grieta abrirse en un cielo sano y cerrarse sobre una ciudad destruida. No sé quién decide eso.','Entonces no permitas que el miedo te haga ignorar las señales de peligro.','Fuiste el primero en preguntarme qué haría si tuviera que proteger un mundo que no es el mío.'],
 'Gohan':['He acumulado poder sin entenderlo. A veces temo que estoy entrenando para una orden que todavía no recibí.','Entonces descubre primero tus principios. Ninguna fuerza debería reemplazarlos.','Me hablaste de estudiar el poder antes de soltarlo. Me habría gustado aprenderlo en mi propio mundo.'],
 'Vegeta':['No reclamo ser mejor que nadie. De hecho, hasta hace poco mi mayor habilidad era estar solo.','¡Entonces demuéstrame que esa soledad no te volvió débil! ¡Deja de dudar!','Tú llamas orgullo a algo que yo llamo resistencia. Tal vez ambos estemos escondiendo algo.'],
 'Goku':['No sé cuánto falta para el último portal. Cada pelea hace que la hoja se sienta más ligera.','¡Eso suena a que estás mejorando! ¡Muéstrame cuánto aprendiste en los otros mundos!','Peleaste como si el futuro no te diera miedo. Quisiera recuperar un poco de eso.'],
 'Broly':['Tu energía hace vibrar la hoz. Es la misma sensación que tuve donde murió su primer dueño.','¡¡GRAAAAH!!','No sé qué reconoció el arma en tu furia. Pero si el monstruo tenía ese poder, entiendo por qué lo temían.']
};

/*
  ANIME RIFT 041 — THE RIFT CHRONICLES
  Entirely isolated battle controller. Legacy V40 duel, menus and controls
  remain untouched. All narration and character dialogue in v41_story_data.js.
*/

/* Anime Rift V67: all 118 fighters belong to a story encounter.
   Installed BEFORE the original V41_FIGHTS flat-map is evaluated. */
const V67_LEGACY_ENCOUNTERS=V41_CHAPTERS.slice(0,-1)
  .flatMap(ch=>ch.fighters.map(f=>f[0]));

const V67_MISSING_FIGHTERS=[
  // name, chapter, opening challenge, rival's defeat, Kaien's answer,
  // rival's counterargument, Kaien's final thought.
  ['Ram',0,'Si Rem te dejó pasar, yo necesito comprobar si fue un error. No confíes en que un abanico solo dé aire.','Ahora entiendo por qué mi hermana no te consideró un enemigo.','No quiero enfrentar a otra persona que intenta proteger a su familia.','Entonces demuestra que eres capaz de detenerte antes de herirla.','Su desconfianza no era desprecio. Era una forma de cuidar a alguien.'],
  ['Beatrice',0,'Este portal perturbó siglos de silencio. No lo cerrarás agitando una hoz, supongo.','La grieta no se cerró, pero tu voluntad tampoco cedió.','La hoja responde a tu biblioteca. ¿Tienes algún libro que explique eso?','Ningún libro te librará de decidir por ti mismo, de hecho.','Hasta los libros dejan preguntas abiertas. Quizá eso no sea un fracaso.'],
  ['Echidna',0,'Traes un arma antigua y una pregunta sin dueño. Podría ofrecerte respuestas a cambio de un pequeño experimento.','Qué frustración. Has preferido la incertidumbre a una certeza conveniente.','No aceptaré un trato sin conocer el precio de mis recuerdos.','Entonces pelea. Las decisiones peligrosas revelan más que las palabras.','Una respuesta perfecta puede ser la peor trampa de todas.'],
  ['Nijika Ijichi',4,'La banda no puede ensayar mientras ese portal haga temblar los amplificadores. ¡Sígueme el ritmo y sácalo de aquí!','¡Oye, eso casi fue una improvisación! Al menos no rompiste la batería.','No sé distinguir un redoble de un aviso de peligro.','Pues hoy aprenderás ambas cosas. ¡Uno, dos, tres, cuatro!','Me enseñaste a entrar a tiempo, incluso cuando llegué de otro mundo.'],
  ['Ryo Yamada',4,'Un sonido extraño merece una respuesta extraña. Tu hoz tiene ritmo; vamos a buscar su bajo.','Supongo que ya tenemos material para una canción bastante inquietante.','¿Es normal que tu música haga vibrar una grieta?','No, pero tampoco suelo tocar ante viajeros armados.','Su silencio tenía un ritmo. Ahora entiendo por qué escuchaba antes de atacar.'],
  ['Ikuyo Kita',4,'¡Una aparición dimensional en pleno ensayo! ¡Esto sería una historia increíble si no diera tanto miedo!','¡Sobrevivimos y nadie canceló el concierto! Qué emoción.','No quisiera arruinar la presentación de tus amigas.','Entonces tendrás que moverte más rápido que mi guitarra.','Convertiste el miedo en entusiasmo. Yo también debería intentarlo.'],
  ['Oguri Cap',6,'No entiendo de portales, pero sí de correr hasta que las piernas no responden. ¡Te alcanzaré!','Fue una carrera magnífica. Ahora necesito comer. Mucho.','Un combate no tiene por qué ser una carrera.','Todo viaje es una carrera cuando tienes una meta.','Su constancia me recordó que la velocidad no sirve sin dirección.'],
  ['T.M. Opera O',6,'¡El escenario reclama a su protagonista! Que tu hoja siga mi magnífica trayectoria.','El público ha visto un duelo digno de una gran ópera.','No pensaba entrar en ninguna función.','Toda decisión importante merece un escenario. ¡Actúa!','Hasta su exageración escondía trabajo y disciplina.'],
  ['Meisho Doto',6,'L-lo siento. ¡No quiero chocar contigo! Pero el portal va a derrumbarse sobre la pista.','¡Lo conseguí! Estaba segura de que iba a caerme.','Podemos detenernos si necesitas respirar.','N-no. Si me detengo ahora, nunca sabré si podía hacerlo.','Tropezar no significa que el camino termine.'],
  ['Near',8,'Si la grieta sigue una regla, un objeto fuera de lugar bastará para descubrirla. Tú eres ese objeto.','La pieza que faltaba sigue sin mostrar su cara. Interesante.','No quiero ser la ficha que alguien mueve.','Entonces cambia el tablero y observa quién responde.','Sus juguetes ordenaban pistas que yo ni siquiera había visto.'],
  ['Mello',8,'No pienso esperar a que otro resuelva tu misterio. Las respuestas se arrancan bajo presión.','Esta partida me costó más de lo esperado.','Hacer explotar las pistas no te ayudará a comprenderlas.','Tal vez no. Pero te obligará a revelar las tuyas.','La impaciencia puede abrir una puerta y destruir lo que había detrás.'],
  ['Rokusuke Koenji',9,'No necesito conocer tus motivos para demostrarte la diferencia entre una postura perfecta y una improvisación.','He de admitir que tu presencia resulta menos aburrida de lo que pensé.','Si eres tan bueno, ¿por qué necesitas retarme?','Para que alguien aprecie lo extraordinario cuando lo tiene delante.','La confianza puede impulsar un paso o volverlo torpe.'],
  ['Kazuma Sato',10,'¡Eh, espera! Si una hoz gigante sale de un portal, yo exijo primero una recompensa de misión.','Sobreviví. Eso debería contar como una victoria administrativa.','No tengo monedas ni una misión que ofrecerte.','Entonces al menos no me obligues a gastar otra resurrección.','Su cautela parecía cobardía, pero sabía cuándo retirarse.'],
  ['Aqua',10,'¡Esa energía oscura necesita purificación inmediata! Y quizá un aplauso cuando termine.','¡Te salvé! Bueno, quizá solo te golpeé un poquito.','Mi arma no es una maldición que puedas lavar.','Eso lo decidirá una diosa cuando termine de pelear.','No toda luz significa que alguien entiende lo que ilumina.'],
  ['Darkness',10,'Tu hoja parece peligrosa. Excelente. Mantente firme y no contengas tus golpes.','Qué lamentable… otra vez he sobrevivido.','No voy a lastimarte solo porque me lo pidas.','Entonces demuéstrame si puedes atravesar mi defensa sin perder el control.','Resistir también es una técnica, aunque sus motivos sean incomprensibles.'],
  ['Stark',11,'No tengo ganas de medir fuerzas, pero si esa grieta alcanza a mis compañeros tendré que levantar el hacha.','Yo estaba temblando. ¿Se notó mucho?','A mí me tiemblan las manos antes de un combate importante.','Entonces está bien tener miedo. Vamos a hacerlo de todas formas.','No fui valiente por no sentir miedo, sino por seguir moviéndome.'],
  ['Übel',11,'Una hoja que corta dimensiones… Me pregunto qué pasaría si imaginara que también puedo cortarla.','Tu defensa era más real de lo que parecía.','No puedes partir lo que ni yo entiendo.','No necesito entenderlo si puedo imaginar el filo.','Pensar como el adversario también puede ser un peligro.'],
  ['Himmel',11,'Si vas a llevar un arma por tantos mundos, procura que cada persona que te encuentre conserve una razón para sonreír.','La memoria de una victoria vale poco sin la gente que protegiste.','No sé si llegaré a ser alguien digno de una historia.','Empieza haciendo algo bueno por la persona que tienes delante.','Hay héroes que no necesitan un destino grandioso para ser recordados.'],
  ['Evil Eye',12,'¡Ese juguete oscuro está cantando! Quiero probar cuánto tarda en romperse.','¡Jajaja! Esto fue mucho más divertido que asustar a los demás.','No voy a dejar que juegues con la vida de nadie.','Entonces ven a detenerme si te atreves.','El peligro no siempre explica por qué quiere hacer daño.'],
  ['Giyu Tomioka',13,'El silencio de tu hoja no me tranquiliza. Muéstrame si controlas cada corte.','Tu respiración aún se interrumpe cuando dudas.','Tu espada parece agua que nunca pierde el camino.','Solo si el cuerpo y la intención se mueven juntos.','Su técnica no necesitó un discurso para enseñarme paciencia.'],
  ['Akaza',13,'Tienes fuerza, pero peleas como si pidieras perdón por cada golpe. Ven, muéstrame tu verdadero límite.','Tus manos siguen temblando. Eso te hace interesante.','No confundiré fuerza con permiso para destruir.','Entonces demuéstralo sin debilitarte.','Pude responder a su presión sin aceptar sus reglas.'],
  ['Muzan Kibutsuji',13,'Esa hoz recuerda a algo que no debió sobrevivir. Entrégamela o desaparecerás con tu secreto.','La herida cerrará. La curiosidad por tu hoja no.','No entrego mi voluntad a quien amenaza a desconocidos.','Toda voluntad se quiebra cuando comprende su lugar.','Ahora sé que la amenaza puede llevar una voz serena.'],
  ['Reze',14,'Sonríes poco para alguien con un arma tan llamativa. Ven; quiero saber qué haces cuando todo explota.','Casi me hiciste olvidar el siguiente movimiento. Casi.','No voy a seguirte hasta una trampa.','Entonces mira bien dónde pisas.','Su calma antes del estallido me enseñó a temer al silencio.'],
  ['Makima',14,'¿Y si tu viaje no fue un accidente, Kaien? Quizá solo necesitas a alguien que te diga qué hacer.','No obedeciste. Eso te convierte en un problema interesante.','Prefiero perderme a entregar mis decisiones.','Eso dicen todos antes de comprender sus límites.','La voz más tranquila puede ser la cadena más fuerte.'],
  ['Aki Hayakawa',14,'No sé qué contrato alimenta esa arma, pero voy a comprobar si la controlas antes de dejarte pasar.','Al menos no desperdiciaste cada movimiento.','No he firmado ningún contrato, solo cargué con las consecuencias.','Entonces tus decisiones son lo único que puedes ofrecer.','Un golpe medido vale más que cien lanzados por rabia.'],
  ['Ritsu Kageyama',15,'Sé cómo se siente que el poder te supere. No dejaré que el tuyo alcance a mi hermano.','Aún puedes aprender a apagarlo antes del desastre.','Quiero encontrar el interruptor de esta transformación.','Empieza por reconocer cuándo dejas de escucharte.','Nunca había pensado en el control como una forma de cuidado.'],
  ['Sho Suzuki',15,'¡Vaya, un viajero con una hoja imposible! Si me alcanzas, admitiré que sabes usarla.','Casi consigo que te precipitaras. Tendré que ser más rápido.','Tu fuego cambia de dirección antes de que lo vea.','Porque una pelea no se gana corriendo en línea recta.','Aprendí a buscar intenciones detrás de los movimientos.'],
  ['Shoto Todoroki',16,'Si el hielo te cierra una salida y el fuego la otra, ¿qué eliges?','Has buscado una tercera ruta. Bien pensado.','Buscaré una abertura que no lastime a nadie.','Entonces observa el terreno antes de atacar.','La fuerza se vuelve útil cuando permite elegir.'],
  ['Tomura Shigaraki',16,'Los héroes siempre llegan tarde. Veamos si tu bonita hoja es capaz de salvar algo cuando el suelo desaparezca.','Esta ciudad todavía tiene demasiadas cosas que romper.','No permitiré que conviertas a otros en parte de tu rabia.','Entonces ven y trata de detenerla.','No todas las batallas se ganan con un corte más profundo.'],
  ['Stain',16,'¿Llevas esa arma para parecer un héroe o para justificar la violencia que te gusta ejercer?','No escuché una respuesta perfecta. Vi acciones que tendré que recordar.','No me llaman héroe. Aún estoy decidiendo qué debo proteger.','La indecisión también puede condenar a alguien.','Tener razón no da derecho a decidir el valor de todas las vidas.'],
  ['Yuno',17,'Si la magia del viento puede mover el acero, también puede decidir hacia dónde terminará tu golpe.','Tu equilibrio mejoró justo antes del final.','Quisiera que mi hoz dejara de arrastrar mis pasos.','No luches contra el aire; aprende a colocarte dentro de él.','El control no es oponerse siempre a la fuerza.'],
  ['Noelle Silva',17,'¡Mi magia no va a fallar porque una hoja desconocida atraviese el campo!','No fue una pelea tan desastrosa como esperaba.','El agua cambia de forma sin perder su dirección.','¡Claro que sí! Y yo también puedo aprender a hacerlo.','La precisión cuesta más que una explosión de poder.'],
  ['Yami Sukehiro',17,'Si no puedes cortar el miedo que te detiene, tu hoz seguirá pesando más que tú.','Te atreviste a ir un paso más allá de tu límite.','Mi límite no está en el filo, sino en lo que pienso perder.','Entonces deja de negociar con el miedo y supera esa barrera.','Una decisión tomada a tiempo corta más que una hoja perfecta.'],
  ['Obito Uchiha',19,'Los mundos son más frágiles de lo que aparentan. ¿A quién buscarías si pudieras reescribir el tuyo?','Sigues defendiendo un mundo que casi no recuerdas.','No cambiaré a otros para recuperar algo que perdí.','Esa respuesta suele ser fácil antes de conocer el precio.','No quiero una realidad construida sobre la voluntad de otro.'],
  ['Megumi Fushiguro',20,'Una herramienta maldita atrae sombras. Antes de que se descontrolen, quiero ver cómo respondes a las mías.','Tus decisiones pesan incluso cuando nadie te observa.','No elegí esta hoz, pero sí puedo elegir dónde apunta.','Entonces demuéstralo cuando las sombras te cierren la salida.','La responsabilidad empieza cuando nadie está mirando.'],
  ['Nobara Kugisaki',20,'¡Tanta pose con esa arma! Muéstrame si también soportas un buen contraataque.','No eres un simple fanfarrón. Eso sí te lo concedo.','No estoy intentando impresionar a nadie.','¡Entonces deja de pelear como si pidieras permiso!','Su confianza volvió cada movimiento más difícil de leer.'],
  ['Yuta Okkotsu',20,'Hay algo acompañando a tu hoja. No sé si puedes verlo, pero quiero comprobar si intenta protegerte.','No es una maldición sencilla. Tampoco creo que seas su dueño.','A veces siento que el arma recuerda a alguien más.','Entonces no la confundas con una respuesta a todo.','Hasta un poder unido a ti puede necesitar límites.'],
  ['Toji Fushiguro',20,'Los poderes raros suelen confiar demasiado en sí mismos. Te mostraré qué sucede cuando no alcanzan.','Te faltó velocidad al principio. Al final me sorprendiste.','Si la hoz se apaga, seguiré usando mis manos y mis piernas.','Perfecto. Entonces deja de depender de ella.','La técnica existe incluso cuando desaparece el brillo.'],
  ['Tohka Yatogami',22,'Esa grieta está interrumpiendo algo importante. Primero la cerraré, después podremos hablar.','Tu espada no es la única que carga recuerdos difíciles.','No quiero que ninguno de nosotros pierda otro hogar.','Entonces peleemos para protegerlos, no para olvidarlos.','Encontré una razón para guardar la hoja antes de abrir otro portal.'],
  ['Origami Tobichi',22,'Anomalía dimensional confirmada. Evaluaré tu capacidad ofensiva antes de permitir el acceso.','Los resultados no encajan en mis simulaciones.','No deseo convertirme en una amenaza que deba ser eliminada.','Entonces controla exactamente cuánto daño puedes causar.','Una cifra nunca cuenta toda la historia de alguien.'],
  ['Igris',23,'…','El caballero inclina la espada sin pronunciar palabra.','Tu silencio se parece al de alguien que conocí hace mucho.','El acero responde con un desafío preciso y sin vacilaciones.','Su lealtad no necesitaba voz; sus movimientos la explicaban.'],
  ['Beru',23,'¡El monarca no necesita otro guerrero oscuro! ¡Arrodíllate o lucha!','¡No esperaba tanta tenacidad de un viajero solitario!','No vine a quitarle el lugar a nadie.','Entonces defiende el que dices merecer.','Una criatura temible también puede proteger algo importante.'],
  ['Genos',24,'Detecto energía dimensional no clasificada. Necesito medirla antes de que comprometa a civiles.','Los sensores fallaron justo cuando empezaste a improvisar.','Tu cuerpo es un arsenal; yo solo tengo una hoja.','La herramienta no excusa una estrategia deficiente.','La preparación y el juicio pueden valer más que la potencia.'],
  ['Garou',24,'¿Otro aspirante a héroe? A ver cuánto tarda en romperse tu estilo improvisado.','Tu técnica cambia cuando te ves superado. Eso sí me interesa.','No me llamo héroe ni monstruo.','Entonces decide quién eres cuando los golpes empiecen a doler.','No permitiré que un adversario defina mi nombre.'],
  ['Taro Sakamoto',26,'No hagas ruido. Hay clientes al otro lado de esa puerta y tu portal está arruinando las compras.','La tienda sigue en pie. Eso es lo importante.','Si bajo el arma, ¿podemos hablar de cómo cerrar esto?','Primero demuéstrame que sabes moverte sin poner a nadie en peligro.','Hasta una sartén puede ser letal en las manos adecuadas.'],
  ['Shin Asakura',26,'Puedo leer tus intenciones, pero tu hoz responde un segundo antes que tú. Eso no me gusta.','Tu mente se volvió más clara cuando decidiste proteger la tienda.','Yo tampoco entiendo por qué el arma se adelanta a mis decisiones.','Entonces piensa primero qué estás dispuesto a hacer.','Por primera vez traté de escucharme antes de atacar.'],
  ['Nagumo',26,'Un encargo, una grieta y un viajero armado. Qué combinación tan entretenida. ¿Jugamos a adivinar mi siguiente movimiento?','Te debo una revancha; esta vez no bastaron los trucos.','Deja de cambiar de postura cuando intento leerte.','¿Y arruinar la diversión? Tendrás que aprender a adaptarte.','No reconocí su siguiente ataque, pero sí la intención que lo precedió.'],
  ['Rudo',27,'En mi mundo lo que otros tiran todavía puede tener valor. Esa hoja abandonada quizás signifique algo más.','La recogiste para sobrevivir. Yo también habría hecho lo mismo.','No sé si esta arma me eligió o si simplemente estaba allí.','Entonces deja que tus acciones decidan cuánto vale.','Algo roto puede servir para construir, no solo para destruir.'],
  ['Enjin',27,'Aquí cada objeto puede convertirse en un arma. No me impresionará una hoja brillante sin imaginación.','Ya veo. Tu verdadero recurso no era la hoz sino tus decisiones.','He aprendido a usar el filo, pero todavía no a entenderlo.','Entonces empieza por escuchar qué historia lleva encima.','Su paraguas parecía absurdo hasta que comprendí su técnica.'],
  ['Zanka',27,'Si quieres cruzar el abismo, primero aprende a defenderte de un bastón que no se detiene.','La siguiente vez no te dejaré leer mis pasos.','No puedo confiar en atacar desde lejos cada vez.','Por eso voy a obligarte a pelear cerca.','Mi defensa mejoró cuando dejé de perseguir cada golpe.'],
  ['Riyo',27,'Quiero comprobar si esa hoja enorme puede seguir el ritmo de dos filos pequeños.','La diferencia de tamaño no decidió el resultado.','Tus tijeras cambian de dirección demasiado rápido.','¡Claro! Una sola trayectoria sería aburridísima.','No gané por fuerza: esperé al momento en que abrió la guardia.']
];

V41_CHAPTERS.splice(V41_CHAPTERS.length-1,0,
  {title:'La tienda entre los disparos',world:'SAKAMOTO DAYS',stage:23,
   opening:'Kaien llega a una calle tranquila donde una pequeña tienda sigue abierta. Un encargo clandestino ha rastreado la energía de su hoz hasta los estantes.',
   closing:'La grieta se aleja de la tienda. Kaien comprende que una vida pacífica también se defiende con una determinación feroz.',fighters:[]},
  {title:'Lo que el mundo desecha',world:'GACHIAKUTA',stage:4,
   opening:'El suelo de la ciudad se abre hacia un abismo lleno de objetos olvidados. La hoz late como si reconociera el lugar donde terminan las cosas que nadie quiso conservar.',
   closing:'Entre ruinas y herramientas rescatadas, Kaien descubre que el pasado de un objeto no determina el uso que alguien decida darle.',fighters:[]}
);
V41_CHAPTER_VOICE.push(
  ['Una tienda normal en medio del caos. Hace mucho que no veo a alguien que simplemente quiera llegar a casa al final del día.','He aprendido que proteger una vida sencilla requiere una fuerza extraordinaria.'],
  ['Aquí arrojan lo que no comprenden. Una criatura murió y alguien abandonó su hoz; quizá toda mi historia empezó también en un vertedero.','No puedo cambiar el origen de esta hoja, pero sí lo que haga con ella a partir de ahora.']
);

for(const [name,chapter,challenge,aftermath,kaien,reply,reflection] of V67_MISSING_FIGHTERS){
  const ch=V41_CHAPTERS[chapter];if(!ch)throw Error('Missing world for '+name);
  ch.fighters.push([name,challenge,aftermath]);
  if(V41_FIGHT_VOICE[name])throw Error('Duplicate dialogue for '+name);
  V41_FIGHT_VOICE[name]=[kaien,reply,reflection];
}
// End-of-world rivals receive a second phase. Arrange each arc around its
// climax while preserving all opponents and their individual dialogue.
const V67_ARC_BOSSES={0:'Reinhard',4:'Bocchi',6:'Agnes Tachyon',8:'Light Yagami',
  9:'Kiyotaka Ayanokoji',10:'Megumin',11:'Frieren',12:'Momo Ayase',
  13:'Muzan Kibutsuji',14:'Makima',15:'Shigeo Kageyama',16:'Tomura Shigaraki',
  17:'Yami Sukehiro',19:'Madara Uchiha',20:'Sukuna',22:'Tohka Yatogami',
  23:'Sung Jinwoo',24:'Saitama',26:'Nagumo',27:'Riyo'};
for(let i=0;i<V41_CHAPTERS.length-1;i++){
  const ch=V41_CHAPTERS[i],boss=V67_ARC_BOSSES[i];if(!boss)continue;
  const j=ch.fighters.findIndex(f=>f[0]===boss);
  if(j<0)throw Error('Missing climax fighter '+boss);
  ch.fighters.push(...ch.fighters.splice(j,1));
}

// Each anime chapter uses a fitting original painted arena. V45's expanded
// illustrated stages (12-21) and V46's new four maps (22-25) now appear in
// story as well as versus mode; no consecutive chapters repeat a battlefield.
const V67_STAGE_ROUTE=[3,1,22,8,23,0,6,0,7,22,2,18,23,14,9,24,21,20,13,19,12,15,7,17,4,16,23,4,2];
V41_CHAPTERS.forEach((ch,i)=>{ch.stage=V67_STAGE_ROUTE[i];});

// Explicit, world-specific boss remarks for the phase-two cinematic.
const V67_BOSS_WORDS=[
  ['Mi hoja está dejando de vibrar… quizá por primera vez me escucha.','Entonces mantén esa promesa incluso cuando tengas la victoria cerca.'],
  ['Una ciudad tranquila merece seguir siéndolo.','¡Pues demuestra que sabes pelear sin destruirla!'],
  ['El portal responde a cada nota.','Entonces escucha el silencio que viene después.'],
  ['La nieve ya cubre nuestras huellas.','Todavía podemos decidir por dónde continuar.'],
  ['¿Y si mi ritmo no encaja con el tuyo?','¡Entonces improvisaremos hasta encontrarlo!'],
  ['Se ve demasiado real para ser un disfraz.','Por eso debemos escoger con cuidado qué queremos representar.'],
  ['No puedo calcular la distancia hasta el siguiente mundo.','Entonces concéntrate en la zancada que tienes delante.'],
  ['El ritmo de la grieta ya cambió.','¡Ahora viene el estribillo que no podrás olvidar!'],
  ['No aceptaré que una libreta decida si debo existir.','Entonces demuestra que el resultado no estaba escrito.'],
  ['Ya no juego para ganar la aprobación de nadie.','Veamos si sostienes esa decisión cuando pierdas el control.'],
  ['Todavía queda magia después de esa explosión.','¡Por supuesto! ¡He guardado lo mejor para el final!'],
  ['El filo guarda recuerdos que no son míos.','No dejes que te impidan crear los tuyos.'],
  ['Las sombras me rodean, pero sigo aquí.','Entonces levanta la vista y elige por dónde salir.'],
  ['No voy a devolverle la vida a un monstruo con esta hoz.','La sangre y el miedo revelarán si puedes cumplirlo.'],
  ['La ciudad está en ruinas. Basta de pruebas.','Alguien siempre termina obedeciendo. Veremos si eres diferente.'],
  ['Esta fuerza no puede decidir por mí.','Entonces mírala de frente y enséñale a detenerse.'],
  ['No llevo esta hoja para llamarme héroe.','Entonces veamos qué salvas cuando todo empiece a caer.'],
  ['Mi arma no determina el valor de mis decisiones.','¡Entonces supera ese límite con tus propios pasos!'],
  ['No necesito un destino para seguir navegando.','¡Pues no te quedes quieto esperando uno!'],
  ['No modificaré mi pasado a costa de otros.','Entonces prepárate para defender tu presente.'],
  ['La energía maldita quiere continuar incluso cuando yo me detengo.','¡Ja! Tu voluntad será lo primero que rompa.'],
  ['Si las armas guardan alma, también deberían aprender a escuchar.','Entonces pon a prueba la tuya sin abandonar tu conciencia.'],
  ['Cada segundo que recupero vale más que un corte.','Veamos cuántos segundos puedes proteger.'],
  ['Las sombras ya no parecen tan solitarias.','Eso es porque has aprendido a avanzar acompañado de tus decisiones.'],
  ['No necesito ser invencible.','Entonces deja de pelear como si debieras demostrarlo.'],
  ['He cruzado muchos mundos, pero todavía tengo miedo.','Incluso con miedo, aún puedes superar tu límite.'],
  ['Nadie debería poner en peligro esta tienda.','Entonces demuestra que eres capaz de contenerte.'],
  ['De esta ciudad me llevaré algo que no estaba roto.','¡Entonces pelea por conservarlo hasta el final!']
];

if(V41_CHAPTERS.length!==29||V41_CHAPTER_VOICE.length!==28||V67_MISSING_FIGHTERS.length!==51||
   V67_LEGACY_ENCOUNTERS.length!==67)throw Error('V67 story chapter migration mismatch');

const V41_SAVE_KEY='anime-rift-v67-story-1';
const V41_FIGHTS=V41_CHAPTERS.slice(0,-1).flatMap((chapter,chapterIndex)=>chapter.fighters.map((f,fighterIndex)=>({chapterIndex,fighterIndex,name:f[0],challenge:f[1],aftermath:f[2]})));
const V41_FINALE_INDEX=V41_CHAPTERS.length-1;
const V41_BASE_UNLOCKS=[0,0,5,10,15,23];
const V41_STAT_LABELS=[['Fuerza','+2% daño por punto'],['Defensa','−1,2% daño recibido'],['Velocidad','+0,8% movimiento'],['Dominio','−1% tiempos de recarga']];
const V41_PC_KEYS={a:'left',arrowleft:'left',d:'right',arrowright:'right',w:'jump',arrowup:'jump',' ':'jump',
  s:'down',arrowdown:'down',j:'attack',f:'guard',shift:'dash',m:'ult',k:'transform',
  z:'skill1',x:'skill2',c:'skill3',v:'skill4',b:'skill5',n:'skill6'};
const V41_IMG=V41_KAIEN_SRC.map(src=>{const img=new Image();img.src=src;return img});
const V41_CLIPS={idle:[0,1,2,3,4,5],run:[0,1,2,3,4,5],jump:[0,1,2,3,4,5],guard:[12,13,14],attack:[3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18],one:[2,3,4,5,6,7,8,9,10,11],two:[3,4,5,6,7,8,9,10,11],ult:[4,5,6,7,8,9,10,11,12,13,14,15,16,17],transform:[0,1,2,3,4,5,6,7,8,9,10,11],hurt:[6,7,8],ko:[12,13,14,15]};
let v41Save=v41Load(),v41Selected=0,v41Scene='hub',v41Fight=null,v41Raf=0,v41Last=0;
let v41DialogLines=[],v41DialogAt=0,v41DialogStarted=0,v41DialogDone=null,v41DialogFull='',v41Held={},v41Pressed={},v41TouchPointers=new Map(),v41PreviewTime=0;
let v41Uid=0,v41HudAt=0,v41AudioTick=0,v41PendingReward=0;
let v55ReplayIndex=null;
let v41StickPointer=null,v41StickUpLatch=false,v41MobileSlots=[0,1];

/* Replacement for V41's numeric checkpoint loader.
   The old key is deliberately left intact as a recovery snapshot. */
function v41Load(){
  let found=null,legacy=false;
  try{found=JSON.parse(localStorage.getItem(V41_SAVE_KEY)||'null')}catch(_){}
  if(!found){
    try{found=JSON.parse(localStorage.getItem('anime-rift-v41-story-1')||'null');legacy=!!found}catch(_){}
  }
  const count=V41_FIGHTS.length;
  const stats={};
  for(const k of ['Fuerza','Defensa','Velocidad','Dominio'])
    stats[k]=Math.max(0,Math.min(25,Math.floor(Number(found?.stats?.[k])||0)));
  let progress=0,earned=0;
  if(legacy){
    const oldCount=V67_LEGACY_ENCOUNTERS.length;
    const oldProgress=Math.max(0,Math.min(oldCount,Math.floor(Number(found?.progress)||0)));
    earned=oldProgress;
    if(oldProgress>=oldCount){
      // A finished V66 save keeps the old 67 wins and starts with the newly
      // unlocked Sakamoto Days and Gachiakuta saga, not the old final battle.
      progress=V41_FIGHTS.findIndex(item=>item.chapterIndex===26);
    }else{
      const nextName=V67_LEGACY_ENCOUNTERS[oldProgress];
      progress=V41_FIGHTS.findIndex(item=>item.name===nextName);
    }
    if(progress<0)progress=0;
  }else if(found){
    progress=Math.max(0,Math.min(count,Math.floor(Number(found.progress)||0)));
    earned=Math.max(0,Math.min(progress,Math.floor(Number(found.earned)||0)));
  }
  let spent=Object.values(stats).reduce((a,b)=>a+b,0);
  if(spent>earned){
    for(const k of ['Dominio','Velocidad','Defensa','Fuerza']){
      const n=Math.min(stats[k],spent-earned);stats[k]-=n;spent-=n;
    }
  }
  return {schema:67,progress,earned,stats,legacyFinale:legacy&&!!found?.finale,
    finale:!legacy&&!!found?.finale&&progress===count};
}

function v41Write(){try{localStorage.setItem(V41_SAVE_KEY,JSON.stringify(v41Save))}catch(e){console.warn('No se pudo guardar el modo historia:',e)}}
function v41Spent(){return Object.values(v41Save.stats).reduce((a,b)=>a+b,0)}
function v41Remaining(){return Math.max(0,(v41Save.earned??v41Save.progress)-v41Spent())}
function v41IsUnlocked(n){return v41Save.progress>=n}
function v41ChapterOf(progress){if(progress>=V41_FIGHTS.length)return V41_FINALE_INDEX;return V41_FIGHTS[progress].chapterIndex}
function v41Stat(k){return v41Save.stats[k]||0}
function v41Damage(base){return base*(1+v41Stat('Fuerza')*.02)*(v41Fight?.hero?.transformed>0?1.25:1)}
function v41DamageTaken(base){return base*(1-v41Stat('Defensa')*.012)}
function v41Cooldown(t){return t*(1-v41Stat('Dominio')*.01)}
function v41SkillUnlocked(i){return v41Save.progress>=V41_FIGHTS.filter(f=>f.chapterIndex<V41_BASE_UNLOCKS[i]).length}
function v41TransformUnlocked(){return v41Save.progress>=V41_FIGHTS.filter(f=>f.chapterIndex<20).length}
function v41RosterId(name){return roster.findIndex(r=>r.name===name)}
function v41Esc(s){return String(s).replace(/[&<>"']/g,a=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[a]))}

function v41Boot(){
  document.body.classList.add('v41');
  const card=document.querySelector('#screen-mode .modeCard.locked:last-child');
  if(card){
    card.id='modeStoryCard';card.classList.remove('locked');card.removeAttribute('aria-disabled');
    card.setAttribute('role','button');card.setAttribute('tabindex','0');
    card.innerHTML='<div><div class="modeHead"><span class="modeTitle">✦ MODO HISTORIA</span><span class="liveBadge">29 CAPÍTULOS</span></div><p class="modeDesc">Sigue a Kaien entre 28 universos y una colisión multiversal. Desbloquea técnicas, mejora estadísticas y descubre el misterio de la hoz.</p></div><div class="modeControls"><button class="fgBtn small cta" id="v41ModeStoryBtn" style="margin-left:auto">ABRIR CRÓNICAS ›</button></div>';
    card.addEventListener('click',()=>v41OpenHub());
    card.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();v41OpenHub()}});
    // Retire the old non-functional multiplayer teaser from this screen. The
    // three cards left (CPU, training, story) are all real destinations.
    document.querySelector('#screen-mode .modeCard.locked')?.remove();
    card.style.gridColumn='1 / -1';
  }
  const root=document.createElement('section');root.className='screen';root.id='screen-story';root.setAttribute('aria-label','Modo historia: Crónicas de la Grieta');
  root.innerHTML=`<div class="v41-wall"></div><div class="v41-stars"></div>
  <div class="v41-hub"><header class="v41-head"><button class="v41-btn dark" id="v41Back">‹ VOLVER</button><div><small>ANIME RIFT · LA SAGA DE KAIEN</small><h2>CRÓNICAS DE LA GRIETA</h2></div></header>
  <div class="v41-body"><div class="v41-panel"><h3>✧ Universos</h3><div id="v41Chapters" class="v41-chapter-list" aria-label="Capítulos"></div></div>
    <div class="v41-panel v41-center"><div class="v41-preview"><canvas id="v41HeroPreview" width="280" height="320" aria-label="Kaien animado"></canvas></div><div id="v41ChapterCopy" class="v41-chapter-copy"></div></div>
    <div class="v41-panel v41-stats"><h3>✧ Evolución de Kaien</h3><div id="v41Points" class="v41-points"></div><div id="v41StatRows"></div><div id="v41Skills" class="v41-skills"></div><button class="v41-btn dark" id="v41ResetStats">REPARTIR DE NUEVO</button></div></div>
  <footer class="v41-foot"><span id="v41FooterProgress">Un viaje empieza con una grieta.</span><strong>J · ATAQUE | 1–6 · TÉCNICAS | U · DEFINITIVA | T · TRANSFORMAR</strong></footer></div>
  <div class="v41-battle-area"><canvas id="v41Arena" width="1280" height="720" aria-label="Combate del modo historia"></canvas>
   <div class="v41-hud"><div class="v41-hud-top"><div class="v41-hpbox"><label>✦ KAIEN <span id="v41PlayerName"></span></label><div class="v41-hpbar"><i id="v41PlayerHp"></i></div><small id="v41PlayerValue"></small></div><div class="v41-midtag" id="v41FightTag">CRÓNICAS</div><div class="v41-hpbox enemy"><label id="v41EnemyName">RIVAL</label><div class="v41-hpbar"><i id="v41EnemyHp"></i></div><small id="v41EnemyValue"></small></div></div>
   <div class="v41-hotbar" id="v41Hotbar"></div><div class="v41-pause"><button id="v41PauseBtn">Ⅱ PAUSA</button></div></div>
   <div id="v41Banner" class="v41-banner" hidden></div>
   <div id="v41Mobile" class="v41-mobile-controls" aria-label="Controles táctiles del combate clásico"></div>
  </div>
  <div class="v41-dialogue" id="v41Dialogue"><button class="v41-dialogue-skip" id="v41Skip">OMITIR DIÁLOGO »</button><div class="v41-dialogue-box" id="v41DialogueBox" role="button" tabindex="0" aria-label="Continuar diálogo"><div class="v41-portrait-frame"><canvas id="v41Portrait" width="160" height="160"></canvas></div><div><div id="v41Speaker" class="v41-speaker"></div><p class="v41-line" id="v41Line" aria-live="polite"></p><div class="v41-next-indicator">TOCAR / ENTER PARA SEGUIR ⟡</div></div></div></div>
  <div class="v41-overlay" id="v41Overlay"><div class="v41-modal" id="v41Modal"></div></div>`;
  // Reuse the exact SVG icons and button hierarchy of VS CPU. Only the
  // handlers differ: those must control Kaien, not the inactive VS CPU actor.
  const classicPad=document.getElementById('touch'),storyPad=root.querySelector('#v41Mobile');
  if(classicPad&&storyPad){
    storyPad.innerHTML=classicPad.innerHTML.replace(/\bid="([^"]+)"/g,(_,id)=>`id="v41_${id}"`);
    // Legacy V32 may add three character-specific skills to this same pad.
    // Kaien uses exactly the six universal VS CPU buttons; never clone dead
    // extra buttons into story mode.
    storyPad.querySelectorAll('[data-v32skill]').forEach(button=>button.remove());
    const icons={v41_iconOne:'<path d="M4 18L19 5M8 5l11 14M4 18l5-1-4-4z"/>',
      v41_iconTwo:'<path d="M12 20c-8-5-10-10-4-13 1-5 9-5 10 0 7 4 3 9-6 13zM9 11h.1M15 11h.1"/>',
      v41_iconUlt:'<path d="M12 2v20M3 12h18M5 5l14 14M19 5L5 19"/>'};
    for(const [id,svg] of Object.entries(icons)){const el=storyPad.querySelector('#'+id);if(el)el.innerHTML=svg;}
  }
  document.body.append(root);
  document.getElementById('v41Back').onclick=()=>{v41Leave();goScreen('mode',{back:true})};
  document.getElementById('v41ResetStats').onclick=()=>{v41Save.stats={Fuerza:0,Defensa:0,Velocidad:0,Dominio:0};v41Write();v41RenderHub()};
  document.getElementById('v41Chapters').onclick=ev=>{const row=ev.target.closest('[data-chapter]');if(row){v41Selected=Number(row.dataset.chapter);v41RenderHub()}};
  document.getElementById('v41StatRows').onclick=ev=>{const btn=ev.target.closest('[data-stat]');if(btn)v41SpendStat(btn.dataset.stat)};
  document.getElementById('v41ChapterCopy').onclick=ev=>{if(ev.target.closest('#v41StartBtn'))v55LaunchChapter()};
  document.getElementById('v41DialogueBox').onclick=()=>v41AdvanceDialogue();
  document.getElementById('v41DialogueBox').onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();v41AdvanceDialogue()}};
  document.getElementById('v41Skip').onclick=()=>v41FinishDialogue();
  document.getElementById('v41PauseBtn').onclick=()=>v41Pause();
  document.getElementById('v41Hotbar').onclick=ev=>{const button=ev.target.closest('button[data-action]');if(button)v41Action(button.dataset.action)};
  document.getElementById('v41Modal').onclick=ev=>{
    const b=ev.target.closest('button[data-modal]');if(!b)return;
    const act=b.dataset.modal;
    if(act==='hub')v41OpenHub();else if(act==='resume')v41Resume();else if(act==='retry')v41Retry();else if(act==='next')v41StartNext();
  };
  v41WireInput();v41RenderHub();
  window.v41Debug=()=>({version:'041',totalChapters:V41_CHAPTERS.length,totalFights:V41_FIGHTS.length,roster:roster.length,
    missingFighters:V41_FIGHTS.filter(f=>v41RosterId(f.name)<0).map(f=>f.name),missingFinal:V41_FINAL_NAMES.filter(f=>v41RosterId(f)<0),
    progress:v41Save.progress,points:v41Remaining(),stats:{...v41Save.stats},finale:v41Save.finale,scene:v41Scene,
    alive:v41Fight?.enemies.filter(f=>f.hp>0).length||0,finalRemaining:v41Fight?.pending?.length||0,
    heroHp:v41Fight?.hero?.hp||null,hudButtons:document.querySelectorAll('#v41Hotbar button').length,
    renderedImages:V41_IMG.filter(im=>im.naturalWidth>0).length});
}
function v41SpendStat(stat){if(!(stat in v41Save.stats)||v41Remaining()<1||v41Save.stats[stat]>=25)return;
  v41Save.stats[stat]++;v41Write();v41RenderHub();try{playSfx('uiOk')}catch(_){}}
function v41OpenHub(){v41Leave();v41Scene='hub';v41Selected=v41Save.finale?V41_FINALE_INDEX:v41ChapterOf(v41Save.progress);goScreen('story',{instant:true});
  document.getElementById('screen-story').classList.remove('in-battle');v41RenderHub();v41RunLoop();try{v34SetBgm('menu')}catch(_){}}
function v41Leave(){v55ReplayIndex=null;v41Fight=null;v41Scene='hub';v41Held={};v41Pressed={};v41TouchPointers.clear();v41ResetStick();v41HideDialogue();v41HideModal();document.getElementById('screen-story')?.classList.remove('in-battle')}
function v41RenderHub(){
  const selected=V41_CHAPTERS[v41Selected];if(!selected)return;
  const chap=v41ChapterOf(v41Save.progress),finished=v41Save.finale;
  document.getElementById('v41Chapters').innerHTML=V41_CHAPTERS.map((c,i)=>{
    const count=V41_FIGHTS.filter(f=>f.chapterIndex===i).length,done=finished||i<chap,unlock=done||i===chap;
    return `<button data-chapter="${i}" class="v41-chap ${done?'done':''} ${i===chap?'unlocked':''} ${unlock?'':'locked'}" aria-current="${i===v41Selected?'true':'false'}"><span><strong>${String(i+1).padStart(2,'0')} · ${v41Esc(c.title)}</strong><small>${v41Esc(c.world)} · ${i===V41_FINALE_INDEX?'OLEADAS EXPERTAS':count+' COMBATES'}</small></span><b>${done?'✦':unlock?'✧':'⌑'}</b></button>`}).join('');
  const current=chap===v41Selected;
  const next=V41_FIGHTS[v41Save.progress];
  document.getElementById('v41ChapterCopy').innerHTML=`<span class="v41-eyebrow">CAPÍTULO ${String(v41Selected+1).padStart(2,'0')} / 29 · ${v41Esc(selected.world)}</span>
    <h3>${v41Esc(selected.title)}</h3><p>${v41Esc(selected.opening)}</p>
    ${current&&!finished?`<p><strong>PRÓXIMO RETO:</strong> ${v41Esc(next?.name||'Dieciséis adversarios expertos')}</p>`:''}
    <button class="v41-btn gold v41-next" id="v41StartBtn" ${v55CanStartChapter(v41Selected)?'':'disabled'}>${v55IsReplayChapter(v41Selected)?(v41Selected===V41_FINALE_INDEX?'REPETIR BATALLA FINAL  ↻':'REPETIR CAPÍTULO  ↻'):current&&!finished?'CONTINUAR LA HISTORIA  ✧':'CAPÍTULO BLOQUEADO'}</button>`;
  document.getElementById('v41Points').textContent=`✦ PUNTOS DISPONIBLES: ${v41Remaining()} · VICTORIAS: ${v41Save.progress}/${V41_FIGHTS.length}`;
  document.getElementById('v41StatRows').innerHTML=V41_STAT_LABELS.map(([k,desc])=>`<div class="v41-stat"><div><span>${k.toUpperCase()}</span><small>${desc}</small></div><div><b>${v41Save.stats[k]}/25</b><button data-stat="${k}" aria-label="Aumentar ${k}" ${v41Remaining()>0&&v41Save.stats[k]<25?'':'disabled'}>+</button></div></div>`).join('');
  document.getElementById('v41Skills').innerHTML=`<strong style="color:#ffe3a9">TÉCNICAS DEL VIAJERO</strong>`+
    V41_ABILITY_NAMES.map((name,i)=>`<span class="${v41SkillUnlocked(i)?'open':''}">${i+1}. ${v41SkillUnlocked(i)?'✦':'◆'} ${name}</span>`).join('')+
    `<span class="${v41TransformUnlocked()?'open':''}">T · ${v41TransformUnlocked()?'✦':'◆'} TRANSFORMACIÓN VIOLETA</span><span class="open">U · ✦ CORTE FINAL · 50 DAÑO BASE</span>`;
  document.getElementById('v41FooterProgress').textContent=v41Save.finale?'El último portal se cerró. El misterio todavía vive.':`Kaien · ${v41Save.progress} victorias · ${v41Remaining()} puntos libres · Vida base: 500`;
}
function v41RunLoop(){if(v41Raf)return;v41Last=0;v41Raf=requestAnimationFrame(v41Frame)}
function v41ShowModal(title,body,buttons){
  document.getElementById('v41Modal').innerHTML=`<div style="color:#ffe5ae;font:900 12px system-ui,sans-serif;letter-spacing:.2em">CRÓNICAS DE LA GRIETA</div><h3>${v41Esc(title)}</h3><p>${v41Esc(body)}</p><div>${buttons.map(([txt,id,main])=>`<button class="v41-btn ${main?'gold':'dark'}" data-modal="${id}">${v41Esc(txt)}</button>`).join('')}</div>`;
  document.getElementById('v41Overlay').classList.add('open');
}
function v41HideModal(){document.getElementById('v41Overlay')?.classList.remove('open')}
function v41ShowDialogue(lines,done){
  v41Scene='dialogue';v41DialogLines=lines;v41DialogAt=0;v41DialogDone=done;
  document.getElementById('v41Dialogue').classList.add('open');v41HideModal();v41SetDialogueLine();
}
function v41SetDialogueLine(){
  const row=v41DialogLines[v41DialogAt];if(!row){v41FinishDialogue();return}
  document.getElementById('v41Speaker').textContent=row[0];v41DialogFull=row[1];v41DialogStarted=performance.now();
  document.getElementById('v41Line').textContent='';
}
function v41AdvanceDialogue(){if(v41Scene!=='dialogue')return;
  const shown=document.getElementById('v41Line');if(shown.textContent.length<v41DialogFull.length){shown.textContent=v41DialogFull;return}
  v41DialogAt++;if(v41DialogAt>=v41DialogLines.length)v41FinishDialogue();else v41SetDialogueLine();
}
function v41FinishDialogue(){if(v41Scene!=='dialogue')return;
  const done=v41DialogDone;v41DialogDone=null;v41HideDialogue();if(typeof done==='function')done();
}
function v41HideDialogue(){document.getElementById('v41Dialogue')?.classList.remove('open')}
function v41PreDialogue(item){
  const chapter=V41_CHAPTERS[item.chapterIndex];const intro=item.fighterIndex===0;
  const voice=V41_FIGHT_VOICE[item.name],chVoice=V41_CHAPTER_VOICE[item.chapterIndex];
  const lines=[];
  if(intro){lines.push(['NARRADOR',chapter.opening]);lines.push(['KAIEN',chVoice[0]]);}
  lines.push([item.name,item.challenge]);
  lines.push(['KAIEN',voice[0]]);
  lines.push([item.name,voice[1]]);
  return lines;
}
function v41PostDialogue(item){
  const chapter=V41_CHAPTERS[item.chapterIndex];
  const lines=[[item.name,item.aftermath],['KAIEN',V41_FIGHT_VOICE[item.name][2]]];
  if(item.fighterIndex===chapter.fighters.length-1){
    lines.push(['NARRADOR',chapter.closing]);
    lines.push(['KAIEN',V41_CHAPTER_VOICE[item.chapterIndex][1]]);
    if([4,9,14,19,22].includes(item.chapterIndex))lines.push(['KAIEN',{
      4:'La energía del filo responde a mis movimientos. Puedo hacer que vuelva a mí.',
      9:'Si sigo golpeando sin pensar, perderé. Necesito espacio… y un momento de silencio.',
      14:'Una chispa llama a otra. Tal vez no tenga que enfrentar a todos por separado.',
      19:'El filo está cambiando. O quizá soy yo quien ha empezado a cambiar.',
      22:'Escucho cada grieta al mismo tiempo. Puedo sentir los cortes antes de que ocurran.'}[item.chapterIndex]]);
  }
  return lines;
}

function v55CanStartChapter(index){return index<=v41ChapterOf(v41Save.progress)||v41Save.finale;}
function v55IsReplayChapter(index){return !!v41Save.finale||index<v41ChapterOf(v41Save.progress);}
function v55LaunchChapter(){
  if(!v55CanStartChapter(v41Selected))return;
  if(v55IsReplayChapter(v41Selected)){
    if(v41Selected===V41_FINALE_INDEX){v55ReplayIndex=V41_FIGHTS.length;v41BeginFinal();return;}
    v55ReplayIndex=V41_FIGHTS.findIndex(item=>item.chapterIndex===v41Selected);
    if(v55ReplayIndex<0){v55ReplayIndex=null;return;}
  }else v55ReplayIndex=null;
  v41StartNext();
}

function v41StartNext(){
  if(v55ReplayIndex===null&&v41Save.finale)return;
  v41HideModal();
  const replay=v55ReplayIndex!==null;
  const index=replay?v55ReplayIndex:v41Save.progress;
  if(index>=V41_FIGHTS.length){v41BeginFinal();return;}
  const item=V41_FIGHTS[index],ch=V41_CHAPTERS[item.chapterIndex];
  const fighter=v41CreateEnemy(item.name,905,500,false,ch.stage);
  v41Fight=v41NewBattle(ch.stage,500,[fighter],item);
  v41Fight.replay=replay;
  document.getElementById('screen-story').classList.add('in-battle');
  v41BuildHotbar();v41Hud();v41ShowDialogue(v41PreDialogue(item),()=>v41BeginFight());
  v41RunLoop();
}
function v41NewBattle(stageId,maxHp,enemies,item){
  const ground=stageId>=4?593:570;
  return {
    stage:stageId,item,final:!item,sceneClock:0,elapsed:0,ground,
    hero:{x:235,y:ground,prevY:ground,vx:0,vy:0,face:1,grounded:true,jumps:0,drop:0,
      hp:maxHp,maxHp,invuln:0,guard:false,guardHp:100,guardLock:0,guardStart:-99,
      stun:0,pct:0,launch:0,slow:0,dash:0,dashCd:0,move:0,
      animation:'idle',animTime:0,attackTime:0,combo:0,comboHits:0,comboTime:0,lastAttack:-10,
      cooldowns:[0,0,0,0,0,0],charges:3,recharge:[],
      ultMeter:0,transformMeter:0,transformed:0,transformTime:0,domainUsed:false,scytheAway:false},
    enemies,fx:[],sparks:[],hazard:null,hazardAt:11,threatCount:0,pending:[],spawnIn:0,
    shake:0,flash:0,enemyAttackGate:0,enemySpellGate:0,musicClock:0,
    score:{damage:0,hits:0,combo:0,maxCombo:0,seconds:0},
    victory:false,defeat:false,winDelay:0,spawned:enemies.length,defeated:0
  };
}
function v41CreateEnemy(name,x,hp,expert,stageId){
  const id=v41RosterId(name);const r=roster[Math.max(0,id)];
  // Fighters 25–66 use one 816x1104 atlas per character. V40 lazy-loads
  // these atlases when selected in the classic character screen; story mode
  // must request each opponent's atlas too or the portrait may be missing.
  if(id>=25&&typeof v32EnsureAtlas==='function')v32EnsureAtlas(id);
  return {id:Math.max(0,id),r,name,uid:++v41Uid,expert,hp,maxHp:hp,x,y:stageId>=4?593:570,prevY:stageId>=4?593:570,
    vx:0,vy:0,speed:0,face:-1,move:0,grounded:true,jumps:0,guard:false,guardHp:100,guardLock:0,flash:0,
    stun:0,slow:0,invuln:0,dash:0,dashDir:-1,dashCd:0,anim:0,kind:0,chainStep:0,
    combo:0,comboTime:0,chainReset:0,pct:0,launch:0,energy:0,shield:0,afterimages:[],sqX:1,sqY:1,landFx:0,
    cd:.18+Math.random()*.15,skillCds:[0,1.2,1.8],uses:[0,0,0,0],windup:0,attackTime:0,spell:2+Math.random()*2,poison:0,poisonTimer:0,
    aiThink:.15+Math.random()*.19,guardTimer:0,guardStart:-99,attackKind:0,
    attack: null,buffer:null,aim:{x:-1,y:0},drop:0,aiTime:Math.random()*6,delta:0};
}
function v41BeginFinal(){
  const stageId=V41_CHAPTERS[V41_FINALE_INDEX].stage;
  for(const name of V41_FINAL_NAMES){const id=v41RosterId(name);if(id>=25)v32EnsureAtlas(id)}
  const initial=V41_FINAL_NAMES.slice(0,3).map((name,i)=>v41CreateEnemy(name,785+i*168,350,true,stageId));
  v41Fight=v41NewBattle(stageId,1000,initial,null);
  v41Fight.pending=V41_FINAL_NAMES.slice(3);
  v41Fight.total=V41_FINAL_NAMES.length;
  document.getElementById('screen-story').classList.add('in-battle');
  v41BuildHotbar();v41Hud();
  const lines=[
    ['NARRADOR',V41_CHAPTERS[V41_FINALE_INDEX].opening],
    ['KAIEN','Dieciséis presencias… No. Algunas ni siquiera han llegado todavía.'],
    ['SUKUNA','¿Creíste que sobrevivir a un combate te daba derecho a escapar de todos los demás?'],
    ['GOJO SATORU','Oye, Kaien. Aquí no tendrás un respiro entre oponentes. Más te vale usar todo lo aprendido.'],
    ['KAIEN','Mil latidos o uno solo. Esta vez no voy a huir de mi propia fuerza.'],
    ['NARRADOR','La vida de Kaien asciende a 1000. Cada oponente experto tiene 350. Cada rival derrotado recupera 25 de vida de Kaien.']
  ];
  v41ShowDialogue(lines,()=>v41BeginFight());v41RunLoop();
}
function v41BeginFight(){
  v41Scene='fight';v41Held={};v41Pressed={};v41HideModal();v41Hud();
  v41ResetStick();
  v41Announce('¡LUCHA!');
  try{ensureAudio();v34SetBgm('battle');if(typeof v36PlayBattleClip==='function')v36PlayBattleClip('start')}catch(_){}
}
function v41Announce(text){const el=document.getElementById('v41Banner');if(!el)return;
  el.textContent=text;el.hidden=false;el.style.animation='none';void el.offsetHeight;el.style.animation='v41Banner 1.5s ease-out both';
  setTimeout(()=>{if(el.textContent===text)el.hidden=true},1500);
}
function v41Pause(){if(v41Scene!=='fight')return;
  v41Scene='pause';v41Held={};v41ResetStick();
  v41ShowModal('PAUSA','La grieta seguirá aquí cuando regreses. Puedes continuar, repetir este combate o volver al mapa de capítulos.',
    [['CONTINUAR','resume',true],['REINTENTAR','retry',false],['CAPÍTULOS','hub',false]]);
}
function v41Resume(){if(v41Scene!=='pause')return;v41HideModal();v41Scene='fight';v41Last=0}
function v41Retry(){if(!v41Fight)return;const final=v41Fight.final;v41HideModal();if(final)v41BeginFinal();else v41StartNext()}
function v41EndVictory(){
  const f=v41Fight;if(!f||f.victory||f.defeat)return;
  f.victory=true;v41Scene='victory';v41Held={};f.winDelay=1.1;
  // Durable checkpoint at the actual victory, before the cinematic can be
  // interrupted by a tab close, low battery or phone app suspension.
  if(f.replay&&f.item){
    if(V41_FIGHTS[v55ReplayIndex]===f.item){
      v55ReplayIndex++;
      const next=V41_FIGHTS[v55ReplayIndex];
      if(!next||next.chapterIndex!==f.item.chapterIndex){f.replayFinished=true;v55ReplayIndex=null;}
    }
  }
  if(!f.replay&&!f.final&&f.item){
    const current=V41_FIGHTS[v41Save.progress];
    if(current&&current.chapterIndex===f.item.chapterIndex&&current.fighterIndex===f.item.fighterIndex){
      v41Save.progress++;v41Save.earned=(v41Save.earned||0)+1;f.rewardGranted=true;v41Write();
    }
  }
  v41Announce(f.final?'¡COLISIÓN SUPERADA!':'¡VICTORIA!');
  try{v34SetBgm('victory');playSfx('ko')}catch(_){}
}
function v41FinishVictory(){
  const f=v41Fight;if(!f||v41Scene!=='victory')return;
  if(f.replay&&f.item){
    v41ShowDialogue(v41PostDialogue(f.item),()=>{
      v41Scene='results';
      if(f.replayFinished)v41ShowModal('CAPÍTULO REPETIDO',
        'Completaste otra vez este universo. Tus estadísticas, puntos y progreso original permanecen intactos.',
        [['CAPÍTULOS','hub',true]]);
      else v41ShowModal('COMBATE SUPERADO',
        'Victoria en la repetición. Puedes seguir con el siguiente rival del mismo capítulo.',
        [['SIGUIENTE COMBATE','next',true],['CAPÍTULOS','hub',false]]);
    });return;
  }
  if(f.final){
    v41ShowDialogue([
      ['NARRADOR',V41_CHAPTERS[V41_FINALE_INDEX].closing],
      ['KAIEN','Todos regresaron a su mundo. Pero el símbolo del filo… ese símbolo estaba junto al monstruo.'],
      ['NARRADOR','El héroe de aquel día conserva sus intenciones en secreto. La respuesta aguarda en otra historia.'],
      ['KAIEN','Si alguien me trajo aquí, todavía no ha terminado. Yo tampoco.']
    ],()=>{v41Save.finale=true;v41Write();v41Scene='results';v41ShowModal('FIN DE LA SAGA',`Superaste ${V41_FINAL_NAMES.length} adversarios de élite en una sola batalla. Kaien alcanzó la última grieta, pero el verdadero origen de su viaje sigue sin resolverse.`,[['VOLVER A CAPÍTULOS','hub',true]])});
    return;
  }
  v41ShowDialogue(v41PostDialogue(f.item),()=>{
    v41Scene='results';
    const isEnd=v41ChapterOf(v41Save.progress)!==f.item.chapterIndex;
    const nextChapter=V41_CHAPTERS[v41ChapterOf(v41Save.progress)];
    const nextArena=stages[nextChapter.stage]?.name||'nuevo escenario';
    const skills=[['HOZ VENENOSA',5],['ONDA DE QUIETUD',10],['CORO DE ALMAS',15],['TRANSFORMACIÓN VIOLETA',20],['DOMINIO: FRACTURA ABSOLUTA',23]];
    const unlock=skills.find(([,chapter])=>isEnd&&chapter===f.item.chapterIndex+1);
    const msg=`Derrotaste a ${f.item.name}. Daño causado: ${Math.round(f.score.damage)} · Golpes acertados: ${f.score.hits}. ${isEnd?`¡Capítulo superado! Próximo universo: ${nextChapter.world}. El mapa cambiará a ${nextArena}. `:''}${unlock?'Nueva técnica: '+unlock[0]+'. ':''}Vida restaurada para el siguiente combate: 500. ${f.rewardGranted?'+1 punto de mejora.':'Combate ya registrado.'}`;
    v41ShowModal(isEnd?'CAPÍTULO COMPLETADO':'COMBATE SUPERADO',msg,[['SIGUIENTE COMBATE','next',true],['MEJORAR KAIEN','hub',false]]);
  });
}
function v41EndDefeat(){
  const f=v41Fight;if(!f||f.victory||f.defeat)return;f.defeat=true;v41Scene='defeat';v41Held={};
  try{v34SetBgm('defeat');playSfx('ko')}catch(_){}
  const chapter=f.final?'la colisión multiversal':V41_CHAPTERS[f.item.chapterIndex].title;
  v41ShowModal('DERROTA',`Kaien cayó en ${chapter}. Conservas tus victorias, estadísticas y técnicas. El próximo intento empezará con la vida completa.`,
    [['REVANCHA','retry',true],['CAPÍTULOS','hub',false]]);
}
function v41BuildHotbar(){
  const labels=[['attack','J','ATAQUE'],...V41_ABILITY_NAMES.map((s,i)=>['skill'+(i+1),'ZXCVBN'[i],['CORTE','ESPÍRITU','HOZ','ONDA','ALMAS','DOMINIO'][i]]),['ult','M','DEFINITIVA'],['transform','K','FORMA']];
  document.getElementById('v41Hotbar').innerHTML=labels.map(([action,key,label])=>`<button data-action="${action}" title="${v41Esc(label)}"><strong>${key}</strong><small>${label}</small></button>`).join('');
  v41MobileSlots=[0,1];v41UpdateMobilePad();
}
function v41Hud(){
  const f=v41Fight;if(!f)return;const h=f.hero;
  document.getElementById('v41PlayerName').textContent=h.transformed>0?'· DESPERTAR':'';
  document.getElementById('v41PlayerHp').style.width=(Math.max(0,h.hp)/h.maxHp*100)+'%';
  document.getElementById('v41PlayerValue').textContent=`${Math.ceil(Math.max(0,h.hp))} / ${h.maxHp} HP · ULT ${Math.floor(h.ultMeter)}% · FORMA ${h.transformed>0?'ACTIVA '+Math.ceil(h.transformed)+'s':Math.floor(h.transformMeter)+'%'}`;
  const primary=f.enemies.filter(e=>e.hp>0).sort((a,b)=>Math.abs(a.x-h.x)-Math.abs(b.x-h.x))[0];
  document.getElementById('v41EnemyName').textContent=primary?(f.final?`EXPERTO · ${primary.name}`:primary.name):'RIVALES DERROTADOS';
  document.getElementById('v41EnemyHp').style.width=primary?(primary.hp/primary.maxHp*100)+'%':'0%';
  document.getElementById('v41EnemyValue').textContent=primary?`${Math.ceil(Math.max(0,primary.hp))} / ${primary.maxHp} HP${f.final?' · '+f.enemies.filter(e=>e.hp>0).length+' EN ARENA':''}`:'SIN ENEMIGOS';
  document.getElementById('v41FightTag').textContent=f.final?`FINAL · ${f.defeated}/${f.total} · ${stages[f.stage]?.name||'UMBRAL'}`:`CAP. ${String(f.item.chapterIndex+1).padStart(2,'0')} · ${f.item.fighterIndex+1}/${V41_CHAPTERS[f.item.chapterIndex].fighters.length} · ${stages[f.stage]?.name||'ARENA'}`;
  for(const b of document.querySelectorAll('#v41Hotbar button')){
    const a=b.dataset.action,m=a.match(/^skill([1-6])$/),i=m?Number(m[1])-1:-1;
    const locked=i>=0&&!v41SkillUnlocked(i),cool=i===2&&h.scytheAway?0:i===0&&h.charges<3?(h.charges?0:h.recharge[0]||0):i>=0?h.cooldowns[i]:0;
    const ready=i===2&&h.scytheAway?true:i===0?h.charges>0:i===5?h.transformed>0&&!h.domainUsed:i>=0?h.cooldowns[i]<=0:a==='ult'?h.ultMeter>=100:a==='transform'?v41TransformUnlocked()&&h.transformMeter>=100:a==='attack'?true:!h.scytheAway;
    b.disabled=locked||!ready||v41Scene!=='fight';
    b.classList.toggle('cooldown',!ready);b.classList.toggle('ready',ready&&!locked);
    b.classList.toggle('transform-ready',a==='transform'&&ready);
    const label=b.querySelector('small');if(label){if(i===0)label.textContent=`CORTE ${h.charges}/3`;
      else if(i===2&&h.scytheAway)label.textContent='RECOGER';else if(cool>0)label.textContent=cool.toFixed(1)+'s';else if(locked)label.textContent='BLOQ.';
      else if(a==='ult')label.textContent=`${Math.floor(h.ultMeter)}%`;
      else if(a==='transform')label.textContent=h.transformed>0?`${Math.ceil(h.transformed)}s`:`${Math.floor(h.transformMeter)}%`;
      else label.textContent=i>=0?['CORTE','ESPÍRITU','HOZ','ONDA','ALMAS','DOMINIO'][i]:'ATAQUE';}
  }
  v41UpdateMobilePad();
}

// The six VS CPU buttons are kept. Hold POWER 1 / POWER 2 to rotate among
// the unlockable odd/even techniques; hold ULTI for transformation.
function v41CycleMobilePower(slot){
  const options=(slot===0?[0,2,4]:[1,3,5]).filter(i=>v41SkillUnlocked(i));
  if(options.length<2)return false;
  v41MobileSlots[slot]=options[(options.indexOf(v41MobileSlots[slot])+1)%options.length];
  v41UpdateMobilePad();return true;
}
function v41UpdateMobilePad(){
  const pad=document.getElementById('v41Mobile');if(!pad)return;
  for(let slot=0;slot<2;slot++){
    const b=pad.querySelector(`[data-k="${slot===0?'one':'two'}"]`);if(!b)return;
    const skill=v41MobileSlots[slot],label=b.querySelector('small');
    if(label)label.textContent=skill===2&&v41Fight?.hero?.scytheAway?'RECOGER HOZ':`PODER ${skill+1}`;
    const h=v41Fight?.hero,ready=v41SkillUnlocked(skill)&&(!h||(skill===2&&h.scytheAway?true:skill===0?h.charges>0:h.cooldowns[skill]<=0));
    b.classList.toggle('cool',!!h&&!ready);
    b.title='Pulsar: usar técnica · Mantener: cambiar técnica';
  }
  const ulti=pad.querySelector('[data-k="ult"]'),h=v41Fight?.hero;
  if(ulti){ulti.classList.toggle('ultReady',!!h&&h.ultMeter>=100);ulti.classList.toggle('cool',!!h&&h.ultMeter<100);
    ulti.title='Pulsar: definitiva · Mantener: transformación';}
}
function v41StickMove(x,y){
  const dead=typeof cfg?.stickDeadzone==='number'?cfg.stickDeadzone:.2;
  const left=x< -Math.max(.16,dead),right=x>Math.max(.16,dead);
  v41Held.left=left;v41Held.right=right;v41Held.down=y>.67;
  if(y<-.56&&!v41StickUpLatch){v41Pressed.jump=true;v41StickUpLatch=true;}
  if(y>-.28)v41StickUpLatch=false;
  const knob=document.getElementById('v41_knob'),stick=document.getElementById('v41_stick');
  if(knob&&stick){const radius=stick.getBoundingClientRect().width*.33;
    knob.style.transform=`translate(calc(-50% + ${x*radius}px),calc(-50% + ${y*radius}px))`;}
}
function v41ResetStick(){
  v41StickPointer=null;v41StickUpLatch=false;
  v41Held.left=false;v41Held.right=false;v41Held.down=false;
  const knob=document.getElementById('v41_knob');if(knob)knob.style.transform='translate(-50%,-50%)';
}

function v41WireInput(){
  window.addEventListener('keydown',ev=>{
    if(curScreen!=='story')return;
    if(v41Scene==='dialogue'){
      if(['Enter',' ','Escape'].includes(ev.key)){ev.preventDefault();ev.stopImmediatePropagation();
        if(ev.key==='Escape')v41FinishDialogue();else v41AdvanceDialogue()};return;
    }
    if(ev.key==='Escape'||ev.key.toLowerCase()==='p'){
      ev.preventDefault();ev.stopImmediatePropagation();if(v41Scene==='fight')v41Pause();else if(v41Scene==='pause')v41Resume();return;
    }
    if(v41Scene!=='fight')return;
    const action=V41_PC_KEYS[ev.key.toLowerCase()];if(!action)return;
    ev.preventDefault();ev.stopImmediatePropagation();
    if(!v41Held[action]){v41Pressed[action]=true;if(!['left','right','down','jump','guard'].includes(action))v41Action(action)}
    v41Held[action]=true;
  },true);
  window.addEventListener('keyup',ev=>{if(curScreen!=='story')return;
    const action=V41_PC_KEYS[ev.key.toLowerCase()];if(action){v41Held[action]=false;ev.preventDefault();ev.stopImmediatePropagation()}
  },true);
  const stick=document.getElementById('v41_stick');
  if(stick){
    const move=ev=>{
      const rect=stick.getBoundingClientRect(),r=rect.width*.33;
      let x=((ev.clientX-rect.left-rect.width/2)/r)*(cfg.stickSens||1);
      let y=((ev.clientY-rect.top-rect.height/2)/r)*(cfg.stickSens||1);
      const mag=Math.hypot(x,y);if(mag>1){x/=mag;y/=mag;}
      v41StickMove(x,y);
    };
    stick.addEventListener('pointerdown',ev=>{if(v41Scene!=='fight'||v41StickPointer!==null)return;
      ev.preventDefault();try{ensureAudio();stick.setPointerCapture(ev.pointerId)}catch(_){}
      v41StickPointer=ev.pointerId;move(ev);
    });
    stick.addEventListener('pointermove',ev=>{if(ev.pointerId===v41StickPointer)move(ev)});
    const stop=ev=>{if(ev.pointerId===v41StickPointer)v41ResetStick()};
    for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,stop);
  }
  document.querySelectorAll('#v41Mobile button[data-k]').forEach(button=>{
    const k=button.dataset.k,active=new Map();
    button.addEventListener('pointerdown',ev=>{
      if(v41Scene!=='fight')return;ev.preventDefault();try{ensureAudio();button.setPointerCapture(ev.pointerId)}catch(_){}
      const state={long:false,timer:0};active.set(ev.pointerId,state);
      button.classList.add('held');
      if(k==='block')v41Held.guard=true;
      else if(k==='attack'||k==='dash')v41Action(k);
      else if(k==='one'||k==='two'||k==='ult')state.timer=setTimeout(()=>{
        if(!active.has(ev.pointerId)||v41Scene!=='fight')return;
        state.long=true;
        if(k==='ult')v41Action('transform');
        else v41CycleMobilePower(k==='one'?0:1);
      },560);
    });
    const end=(ev,commit)=>{
      const state=active.get(ev.pointerId);if(!state)return;
      clearTimeout(state.timer);active.delete(ev.pointerId);
      if(!active.size){button.classList.remove('held');if(k==='block')v41Held.guard=false;}
      if(commit&&!state.long&&v41Scene==='fight'){
        if(k==='one'||k==='two')v41Action('skill'+(v41MobileSlots[k==='one'?0:1]+1));
        else if(k==='ult')v41Action('ult');
      }
    };
    button.addEventListener('pointerup',ev=>end(ev,true));
    button.addEventListener('pointercancel',ev=>end(ev,false));
    button.addEventListener('lostpointercapture',ev=>end(ev,false));
  });
  document.getElementById('v41Arena').addEventListener('pointerdown',ev=>{
    if(v41Scene==='fight'&&ev.pointerType==='mouse'&&ev.button===0){v41Action('attack')}});
}

function v41Action(action){
  if(v41Scene!=='fight'||!v41Fight)return false;const f=v41Fight,h=f.hero;
  if(action==='transform')return v41Transform();
  if(h.stun>0||h.launch>0)return false;
  if(action==='attack')return v41BasicAttack();
  if(action==='ult')return v41Ultimate();
  if(action==='dash')return v41Dash();
  if(action.startsWith('skill'))return v41Ability(Number(action.slice(-1))-1);
  if(action==='jump'){v41Pressed.jump=true;return true}
  return false;
}
function v41Energy(h,damage){h.ultMeter=Math.min(100,h.ultMeter+damage*.48+1);h.transformMeter=Math.min(100,h.transformMeter+damage*.35+1)}
function v41BasicAttack(){
  const f=v41Fight,h=f.hero;if(h.attackTime>.07||h.stun>0)return false;
  const now=f.elapsed;h.combo=now-h.lastAttack<.82?(h.combo+1)%3:0;h.lastAttack=now;
  h.animation='attack';h.animTime=.34;h.attackTime=.27;h.vx+=h.face*30;
  const damage=v41Damage((h.scytheAway?[6,7,9]:[8,10,14])[h.combo]);let hits=0;
  for(const e of f.enemies)if(e.hp>0&&Math.abs(h.x-e.x)<(h.scytheAway?108:148)&&Math.abs(h.y-e.y)<104&&Math.sign(e.x-h.x)===h.face){v41HitEnemy(e,damage,{knock:h.face*100,fin:h.combo===2});hits++}
  if(!window.AnimeRiftM1)v41FxPush({kind:'arc',x:h.x+h.face*65,y:h.y-76,face:h.face,life:.22,maxLife:.22,r:70,color:h.scytheAway?'#a7f0ff':'#dab8fa'});
  if(hits){f.score.combo++;f.score.maxCombo=Math.max(f.score.combo,f.score.maxCombo)}else f.score.combo=0;
  try{playSfx(hits?'hit':'swing')}catch(_){}
  return true;
}
function v41Ability(i){
  if(i<0||i>=6)return false;
  if(!v41SkillUnlocked(i)){v41Announce('HABILIDAD BLOQUEADA · AVANZA EN LA HISTORIA');return false;}
  const f=v41Fight,h=f.hero;if(h.attackTime>.14&&i!==3)return false;
  if(i===0){
    if(h.charges<=0)return false;h.charges--;h.recharge.push(v41Cooldown(4));
    h.animation='one';h.animTime=.53;h.attackTime=.18;
    v41FxPush({kind:'slash',x:h.x+h.face*50,y:h.y-75,vx:h.face*690,life:.95,maxLife:.95,face:h.face,damage:v41Damage(14),radius:49,hit:new Set()});
    v41Announce(h.charges===0?'¡RECARGANDO CORTES!':'CORTE DIMENSIONAL');
  }else if(i===1){
    if(h.cooldowns[i]>0)return false;h.cooldowns[i]=v41Cooldown(9);h.animation='two';h.animTime=.63;
    v41FxPush({kind:'spirit',x:h.x+h.face*40,y:h.y-118,vx:h.face*155,vy:-75,life:7,maxLife:7,damage:v41Damage(25),radius:36,hit:new Set(),phase:Math.random()*6});
    v41Announce('ESPÍRITU ERRANTE');
  }else if(i===2){
    if(h.scytheAway){
      const weapon=f.fx.find(fx=>fx.kind==='scythe');
      if(weapon&&(weapon.landed||weapon.stuckTo)&&Math.abs(h.x-weapon.x)<110&&Math.abs(h.y-74-weapon.y)<135){
        f.fx.splice(f.fx.indexOf(weapon),1);h.scytheAway=false;
        v41Announce('¡HOZ RECUPERADA!');try{playSfx('shield')}catch(_){}return true;
      }
      v41Announce('ACÉRCATE A TU HOZ PARA RECOGERLA');return false;
    }
    if(h.cooldowns[i]>0)return false;h.cooldowns[i]=v41Cooldown(11);h.scytheAway=true;
    h.animation='attack';h.animTime=.63;
    v41FxPush({kind:'scythe',x:h.x+h.face*35,y:h.y-79,vx:h.face*650,life:3600,maxLife:3600,damage:v41Damage(20),radius:45,hit:new Set(),returning:false,stuckTo:null,landed:false,dot:0});
    v41Announce('HOZ VENENOSA');
  }else if(i===3){
    if(h.cooldowns[i]>0)return false;h.cooldowns[i]=v41Cooldown(13);h.animation='two';h.animTime=.68;
    v41FxPush({kind:'wave',x:h.x,y:h.y-65,life:.54,maxLife:.54,r:0,hit:new Set(),damage:v41Damage(10)});
    v41Announce('ONDA DE QUIETUD');
  }else if(i===4){
    if(h.cooldowns[i]>0)return false;h.cooldowns[i]=v41Cooldown(18);h.animation='two';h.animTime=.8;
    for(let n=0;n<6;n++)v41FxPush({kind:'spirit',x:h.x+Math.cos(n*1.047)*54,y:h.y-100+Math.sin(n*1.047)*35,vx:Math.cos(n*1.047)*90,vy:Math.sin(n*1.047)*70,life:6.5,maxLife:6.5,damage:v41Damage(8),radius:29,hit:new Set(),phase:n*1.047});
    v41Announce('CORO DE ALMAS');
  }else{
    if(h.transformed<=0||h.domainUsed)return false;h.domainUsed=true;h.animation='ult';h.animTime=1.2;
    v41FxPush({kind:'domain',x:640,y:350,life:4,maxLife:4,tick:0,wave:0,damage:v41Damage(12)});
    v41Announce('DOMINIO: FRACTURA ABSOLUTA');
    try{v36PlayBattleClip('domain')}catch(_){}
  }
  try{playSfx(['rift','star','heavy','shield','star','ult'][i])}catch(_){}
  return true;
}
function v41Ultimate(){
  const f=v41Fight,h=f.hero;if(h.ultMeter<100||h.attackTime>.16)return false;
  h.ultMeter=0;h.animation='ult';h.animTime=1.1;h.attackTime=.52;
  v41FxPush({kind:'ultimate',x:h.x+h.face*180,y:h.y-120,life:.9,maxLife:.9,face:h.face});
  const critical=Math.random()<.3;let any=false;for(const e of f.enemies)if(e.hp>0&&Math.abs(e.x-h.x)<570&&Math.abs(e.y-h.y)<290&&Math.sign(e.x-h.x)===h.face){v41HitEnemy(e,v41Damage(critical?100:50),{knock:h.face*200});any=true}if(critical)v41Announce('✦ ¡GOLPE CRÍTICO DEL UMBRAL! ✦');
  f.shake=Math.max(f.shake,18);f.flash=.18;v41Announce('✦ CORTE DEL UMBRAL ✦');
  try{playSfx('ult');v36PlayBattleClip('ult')}catch(_){}
  return any;
}
function v41Transform(){
  const h=v41Fight.hero;
  if(!v41TransformUnlocked()){
    v41Announce('FORMA VIOLETA BLOQUEADA · AVANZA EN LA HISTORIA');return false;
  }
  if(h.transformed>0){
    v41Announce('FORMA VIOLETA ACTIVA · '+Math.ceil(h.transformed)+'s');return false;
  }
  if(h.transformMeter<100){
    v41Announce('FORMA '+Math.floor(h.transformMeter)+'% · NECESITAS 100%');return false;
  }
  h.transformMeter=0;h.transformed=20;h.domainUsed=false;h.animation='transform';h.animTime=1.2;h.attackTime=.7;
  v41FxPush({kind:'transform',x:h.x,y:h.y-95,life:1.3,maxLife:1.3});
  v41Fight.shake=11;v41Announce('DESPERTAR VIOLETA');
  try{playSfx('rift');v36PlayBattleClip('transform')}catch(_){}
  return true;
}
function v41Dash(){
  const h=v41Fight.hero;if(h.dashCd>0||h.stun>0||h.guard)return false;
  h.dash=.16;h.dashCd=.85;h.invuln=.19;h.vx=h.face*850;h.animation='run';h.animTime=.25;
  v41FxPush({kind:'afterimage',x:h.x,y:h.y,life:.27,maxLife:.27});
  try{playSfx('dash')}catch(_){}
  return true;
}
function v41FxPush(fx){v41Fight?.fx.push(fx)}

function v41HitEnemy(enemy,raw,opt={}){
  const f=v41Fight;if(!f||enemy.hp<=0)return;
  if(enemy.invuln>0)return;
  const guarding=(enemy.guard&&enemy.stun<=0&&enemy.guardLock<=0)||enemy.shield>0;
  if(enemy.guard&&enemy.guardLock<=0&&f.elapsed-(enemy.guardStart||-99)<.145){
    enemy.energy=Math.min(100,enemy.energy+14);enemy.guardHp=Math.min(100,enemy.guardHp+15);
    f.hero.vx=-f.hero.face*240;f.hero.stun=Math.max(f.hero.stun,.22);
    f.shake=9;v41Announce('¡BLOQUEO PERFECTO!');
    v41FxPush({kind:'enemyArc',x:enemy.x,y:enemy.y-70,r:78,color:'#ffe28a',life:.3,maxLife:.3,face:enemy.face});
    try{playSfx('parry')}catch(_){}return;
  }
  if(enemy.guard&&enemy.shield<=0){
    enemy.guardHp=Math.max(0,enemy.guardHp-raw*1.45);
    if(enemy.guardHp<=0){enemy.guard=false;enemy.guardTimer=0;enemy.guardLock=2;enemy.stun=.92;
      enemy.vy=-180;enemy.vx=f.hero.face*180;f.shake=14;v41Announce('¡GUARDIA ROTA!');
      try{playSfx('break')}catch(_){}return;}
  }
  // Classic duel's 0.56 HP multiplier, 1.5 impact-percent gain and 3-hit launch.
  const impact=raw*(guarding?.22:1);
  const damage=Math.max(1,Math.round(impact*.56));
  enemy.hp=Math.max(0,enemy.hp-damage);
  enemy.pct+=impact*1.5;
  enemy.flash=.16;enemy.stun=Math.max(enemy.stun,guarding?.08:(opt.stun||.21));
  if(!guarding){f.hero.comboHits=f.hero.comboTime>0?f.hero.comboHits+1:1;f.hero.comboTime=2;
    const scale=1/Math.max(.65,enemy.r?.weight||1);
    enemy.vx=f.hero.face*(95+enemy.pct*1.55)*scale;
    enemy.vy=(-110-enemy.pct*.48)*scale;
    if(enemy.pct>=100&&f.hero.comboHits>=3&&(opt.fin||f.hero.comboHits%3===0)){
      enemy.launch=.42;enemy.vx=f.hero.face*48;enemy.vy=-(720+Math.min(340,(enemy.pct-100)*2.1));
      enemy.stun=.22;f.shake=18;f.flash=.22;v41Announce('✦ RIFT BREAK ✦');
      try{playSfx('rift')}catch(_){}
    }else if(opt.knock)enemy.vx+=opt.knock*.2;
  }else enemy.vx=f.hero.face*52;
  if(opt.poison){enemy.poison=Math.max(enemy.poison,5);enemy.poisonTimer=0}
  f.score.damage+=damage;f.score.hits++;v41Energy(f.hero,damage);
  f.shake=Math.max(f.shake,damage>=40?12:2);
  for(let i=0;i<Math.min(7,Math.ceil(damage/6));i++)f.sparks.push({x:enemy.x,y:enemy.y-65,vx:(Math.random()-.5)*210,vy:(Math.random()-.8)*240,life:.45+Math.random()*.3,col:i%2?'#fbbcff':'#b2ffff'});
  if(enemy.hp<=0){
    enemy.hp=0;enemy.stun=1.4;enemy.anim=0;enemy.vx=0;f.defeated++;
    // Every elimination restores exactly 25 HP, capped by the hero's maximum.
    const restored=Math.min(25,Math.max(0,f.hero.maxHp-f.hero.hp));
    f.hero.hp+=restored;
    if(restored>0){v41Hud();v41Announce('✦ +'+restored+' VIDA ✦');}
    if(f.final){f.spawnIn=Math.min(f.spawnIn||2.1,2.1);v41Announce(`${enemy.name.toUpperCase()} · DERROTADO`)}
    else v41EndVictory();
  }
}
function v41HitHero(damage,attacker,opt={}){
  const f=v41Fight,h=f?.hero;if(!h||h.hp<=0||h.invuln>0||v41Scene!=='fight')return;
  const guard=h.guard&&h.guardLock<=0&&h.stun<=0;
  if(guard&&attacker&&f.elapsed-h.guardStart<.145){
    h.guardHp=Math.min(100,h.guardHp+15);h.ultMeter=Math.min(100,h.ultMeter+14);
    attacker.vx=-attacker.face*240;attacker.stun=Math.max(attacker.stun,.22);
    f.shake=9;v41Announce('¡BLOQUEO PERFECTO!');
    v41FxPush({kind:'enemyArc',x:h.x,y:h.y-70,r:75,color:'#ffe28a',life:.3,maxLife:.3,face:h.face});
    try{playSfx('parry')}catch(_){}return;
  }
  if(guard){h.guardHp=Math.max(0,h.guardHp-damage*1.45);
    if(h.guardHp<=0){h.guard=false;h.guardLock=2;h.stun=.92;
      h.vx=(attacker?.face||-h.face)*180;h.vy=-180;f.shake=14;
      v41Announce('¡GUARDIA ROTA!');try{playSfx('break')}catch(_){}return;}}
  const impact=damage*(guard?.22:1);
  const dealt=Math.max(1,Math.round(v41DamageTaken(impact)*.56));
  h.hp=Math.max(0,h.hp-dealt);h.pct+=impact*1.5;
  // Invulnerability is brief enough for a real three-hit chain (.17s between strikes).
  h.invuln=guard?.035:.07;h.animTime=.25;
  h.stun=Math.max(h.stun,guard?.08:(opt.fin?.28:.21));
  if(!guard){h.animation='hurt';h.vx=(attacker?.face||-h.face)*(95+h.pct*1.55);
    h.vy=-110-h.pct*.48;
    if(attacker){attacker.combo=attacker.comboTime>0?attacker.combo+1:1;attacker.comboTime=2;
      attacker.energy=Math.min(100,attacker.energy+13);
      if(h.pct>=100&&attacker.combo>=3&&(opt.fin||attacker.combo%3===0)){
        h.launch=.42;h.vx=attacker.face*48;h.vy=-(720+Math.min(340,(h.pct-100)*2.1));
        h.stun=.22;f.shake=18;f.flash=.24;v41Announce('✦ RIFT BREAK ✦');
        try{playSfx('rift')}catch(_){}
      }
    }
  }else h.vx=(attacker?.face||-h.face)*52;
  if(opt.frost)h.slow=1.7;
  if(attacker)attacker.energy=Math.min(100,attacker.energy+(guard?6:0));
  f.shake=Math.max(f.shake,guard?2:opt.fin?10:6);
  h.ultMeter=Math.min(100,h.ultMeter+dealt*.75);h.transformMeter=Math.min(100,h.transformMeter+dealt*.8);
  if(h.hp<=0)v41EndDefeat();
}
function v41PlatformActive(f,i){
  if(f.stage!==1||(i!==3&&i!==7))return true;
  const phase=(f.elapsed+i*1.07)%17;
  return !(phase>13.2&&phase<15.2);
}
function v41Platforms(f){
  const all=stages[f.stage]?.plats||[[0,f.ground,1280]];
  return f.stage===1?all.filter((_,i)=>v41PlatformActive(f,i)):all;
}
function v41Physics(unit,dt,platforms){
  const oldY=unit.y;unit.prevY=oldY;
  unit.x=Math.max(24,Math.min(1256,unit.x+unit.vx*dt));
  unit.vy+=1530*dt;
  let nextY=unit.y+unit.vy*dt,landing=Infinity;
  if(unit.vy>=0&&unit.drop<=0){
    for(const [px,py,pw] of platforms){
      if(unit.x+22>=px&&unit.x-22<=px+pw&&oldY<=py+4&&nextY>=py-2&&py<landing)landing=py;
    }
  }
  if(landing<Infinity){unit.y=landing;unit.vy=0;unit.grounded=true;unit.jumps=0}
  else{unit.y=Math.min(nextY,760);unit.grounded=false}
  if(unit.y>735){unit.x=unit.x>640?1080:190;unit.y=280;unit.vy=0;unit.invuln=Math.max(unit.invuln,.7);
    if(unit===v41Fight.hero)v41HitHero(27,null);else unit.hp=Math.max(1,unit.hp-22)}
  unit.drop=Math.max(0,(unit.drop||0)-dt);
}
function v41MoveClassicPlatforms(f,dt){
  // Same moving geometry as V40's four original classic stages (0–3).
  if(f.stage>3||!v28Motions?.[f.stage])return;
  const plats=stages[f.stage].plats,base=v28BasePlats[f.stage],defs=v28Motions[f.stage],t=f.elapsed;
  for(const [key,[ampX,ampY,speed]] of Object.entries(defs)){
    const i=Number(key),plat=plats[i],src=base[i];if(!plat||!src)continue;
    const px=plat[0],py=plat[1];
    plat[0]=src[0]+Math.sin(t*speed+i*1.2)*ampX;
    plat[1]=src[1]+Math.sin(t*speed*.79+i*1.46)*ampY;
    const dx=plat[0]-px,dy=plat[1]-py;
    if(Math.abs(dx)>50||Math.abs(dy)>30)continue;
    for(const unit of [f.hero,...f.enemies]){
      if(unit.hp<=0||!unit.grounded||Math.abs(unit.y-py)>7||unit.x<px-18||unit.x>px+plat[2]+18)continue;
      unit.x+=dx;unit.y+=dy;
    }
  }
}
function v41CpuAttack(e,k){
  if(e.stun>0||e.guard||e.windup>0||e.anim>.08)return false;
  if(k===3&&e.energy<100)return false;
  if(k===0&&e.cd>0)return false;
  if(k===1&&e.skillCds[1]>0)return false;
  if(k===2&&e.skillCds[2]>0)return false;
  const h=v41Fight.hero,dx=h.x-e.x,dy=h.y-e.y,mag=Math.hypot(dx,dy)||1;
  const aim=Math.abs(dy)>95?{x:dx/mag,y:dy/mag}:{x:e.face,y:0};
  e.aim=aim;e.kind=k;e.attackKind=k;e.anim=[.30,.60,.68,1.02][k];
  e.attackTime=e.anim;e.windup=[.09,.21,.24,.44][k];e.attack={k,aim};
  e.uses[k]++;
  if(k===0){
    e.chainStep=e.chainReset>0?(e.chainStep+1)%3:0;e.chainReset=1.12;
    e.cd=e.chainStep===2?.28:.17;e.vx+=e.face*(e.chainStep===2?155:90);
    try{playSfx('swing')}catch(_){}
  }else if(k===3){
    e.energy=0;v41Fight.flash=.18;v41Announce((e.r?.moves?.[2]||'TÉCNICA DEFINITIVA').toUpperCase());
    try{playSfx('ult')}catch(_){}
  }else{
    e.skillCds[k]=k===1?3.2:4.8;
    if(k===2&&e.r?.variant==='rush'){
      e.vx=aim.x*390;if(aim.y<-.2){e.vy=aim.y*440;e.grounded=false;}
    }
    try{playSfx(k===1?(e.r?.element==='ice'?'ice':'star'):(e.r?.variant==='barrier'?'shield':'swing'))}catch(_){}
  }
  return true;
}
function v41CpuResolve(e,k,aim){
  const f=v41Fight,h=f.hero;if(e.hp<=0||h.hp<=0)return;
  const reach=k===0&&window.AnimeRiftM1?window.AnimeRiftM1.reach(e):k===3?390:k===2?210:(e.r?.reach||150);
  const dx=h.x-e.x,dy=h.y-e.y,dist=Math.hypot(dx,dy);
  const dot=dist<20?1:(dx*aim.x+dy*aim.y)/dist;
  const near=k===0?Math.abs(dx)<reach&&Math.abs(dy)<120:
    dist<reach&&dot>(k===3?.20:.25);
  const col=e.r?.col||'#ff8dcf';
  if(k===1){
    const speed=e.r?.element==='ice'?660:650;
    v41FxPush({kind:'enemyBolt',x:e.x+aim.x*44,y:e.y-64+aim.y*40,
      vx:aim.x*speed,vy:aim.y*speed,life:1.48,maxLife:1.48,
      damage:e.r?.element==='ice'?16:14,color:col,frost:e.r?.element==='ice',attacker:e,
      element:e.r?.element||'aura'});
    if(e.id===0)v41FxPush({kind:'enemyBolt',x:e.x+aim.x*44-aim.y*17,
      y:e.y-64+aim.y*40+aim.x*17,vx:aim.x*570-aim.y*38,
      vy:aim.y*570+aim.x*38,life:1.3,maxLife:1.3,damage:11,color:col,attacker:e,element:'heart'});
    return;
  }
  if(k>=2)v41FxPush({kind:'enemySkill',x:e.x,y:e.y-75,r:k===3?215:115,
    face:e.face,life:k===3?.72:.46,maxLife:k===3?.72:.46,
    color:col,element:e.r?.element||'aura'});
  if(k!==0||!window.AnimeRiftM1)v41FxPush({kind:'enemyArc',x:e.x+e.face*65,y:e.y-75,face:e.face,
    r:k===3?180:k===2?99:65,life:.32,maxLife:.32,color:col});
  if(k===2&&e.r?.variant==='barrier'){
    e.shield=1.5;e.guardHp=Math.min(100,e.guardHp+20);e.hp=Math.min(e.maxHp,e.hp+3);
    if(near)v41HitHero(12,e,{fin:true});return;
  }
  if(k===3){f.shake=15;f.flash=.17;
    if(near)v41HitHero(e.id===1?31:29,e,{fin:true,frost:e.r?.element==='ice'});
    return;
  }
  if(near)v41HitHero(k===0&&window.AnimeRiftM1?window.AnimeRiftM1.damage(e):k===0?(e.r?.dmg||14)+(e.chainStep===2?3:0):17,e,
    {fin:k!==0||e.chainStep===2});
}
function v41CpuThink(e,dt){
  const f=v41Fight,h=f.hero;
  const dx=h.x-e.x,adx=Math.abs(dx),dy=h.y-e.y,dir=Math.sign(dx)||-1;
  e.face=dir;e.aiTime+=dt;
  if(e.stun>0){e.vx*=.81;e.guard=false;e.guardTimer=0;return;}
  const threat=f.fx.some(fx=>['slash','scythe','spirit'].includes(fx.kind)&&
    Math.abs(fx.x-e.x)<150&&Math.abs(fx.y-(e.y-65))<120);
  if(threat&&e.guardLock<=0&&e.guardHp>25&&Math.random()<.82){
    if(!e.guard)e.guardStart=f.elapsed;
    e.guard=true;e.guardTimer=Math.max(e.guardTimer,.25);e.move=0;
  }
  if(e.windup>0){e.vx*=.68;return;}
  const ideal=(e.r?.reach||150)*.78;
  let move=adx>ideal?dir:adx<48&&e.anim<=0?-dir*.4:0;
  if(e.dash>0)move=e.dashDir;
  if(e.guard)move=0;
  e.move=move;
  const speed=(e.expert?340:310)+Math.min(45,(f.item?.chapterIndex||0)*1.6);
  if(e.launch<=0){
    if(e.dash>0)e.vx=e.dashDir*760;
    else e.vx+=(move*speed*(e.slow>0?.64:1)-e.vx)*Math.min(1,dt*13);
  }
  if(dy< -86&&e.grounded&&Math.random()<dt*3.2){
    e.vy=-565;e.y-=3;e.grounded=false;e.jumps=1;e.aiTime=0;
  }else if(dy< -150&&!e.grounded&&e.vy>0&&e.jumps<2&&Math.random()<dt*2.5){
    e.vy=-520;e.jumps=2;
  }else if(dy>95&&e.grounded&&e.y<560&&Math.random()<dt*2.5){
    e.drop=.2;e.y+=8;e.vy=200;e.grounded=false;
  }
  e.aiThink-=dt;
  if(e.aiThink>0||e.anim>.08)return;
  e.aiThink=.15+Math.random()*.19;
  e.guard=false;e.guardTimer=0;
  if(h.animTime>.05&&adx<155&&Math.abs(dy)<110&&
      e.guardLock<=0&&e.guardHp>30&&Math.random()<.58){
    e.guardStart=f.elapsed;e.guardTimer=.25;e.guard=true;return;
  }
  if(e.energy>=100&&adx<350&&Math.abs(dy)<145){v41CpuAttack(e,3);return;}
  const specialReady=e.skillCds[2]<=0&&adx<220&&Math.abs(dy)<125;
  // Close range is also valid for a projectile. The previous AI never cast
  // once it reached melee distance, which happened before its first cooldown.
  const projectileReady=e.skillCds[1]<=0&&adx>32&&adx<650&&Math.abs(dy)<145;
  if(specialReady&&(e.uses[2]===0||e.uses[1]>e.uses[2]||Math.random()<.55)){
    v41CpuAttack(e,2);return;
  }
  if(projectileReady&&(e.uses[1]===0||e.uses[1]<=e.uses[2]||Math.random()<.72)){
    v41CpuAttack(e,1);return;
  }
  if(adx<=(e.r?.reach||150)+35&&Math.abs(dy)<115){
    if(specialReady)v41CpuAttack(e,2);
    else v41CpuAttack(e,0);
  }else if(projectileReady){
    v41CpuAttack(e,1);
  }else if(adx>250&&e.dashCd<=0&&Math.random()<.30){
    e.dash=.23;e.dashCd=.55;e.dashDir=dir;e.vx=dir*760;e.invuln=.12;
    v41FxPush({kind:'afterimage',x:e.x,y:e.y,life:.23,maxLife:.23});
  }
}
function v41Update(dt){
  const f=v41Fight,h=f.hero;
  f.elapsed+=dt;f.score.seconds+=dt;
  f.enemyAttackGate=Math.max(0,f.enemyAttackGate-dt);
  f.enemySpellGate=Math.max(0,f.enemySpellGate-dt);
  f.musicClock+=dt;
  if(f.musicClock>=21){
    f.musicClock=0;
    try{
      if(v36ClipCount>=4){v36ClipCount=0;v36LastClipAt=-1e9}
      v36PlayBattleClip('story');
    }catch(_){}
  }
  v41MoveClassicPlatforms(f,dt);
  const platforms=v41Platforms(f);
  const horizontal=(v41Held.right?1:0)-(v41Held.left?1:0);
  const baseSpeed=(h.transformed>0?1.1:1)*(1+v41Stat('Velocidad')*.008)*335;
  if(horizontal)h.face=horizontal;
  h.guardLock=Math.max(0,h.guardLock-dt);
  h.stun=Math.max(0,h.stun-dt);h.launch=Math.max(0,h.launch-dt);
  h.slow=Math.max(0,h.slow-dt);h.comboTime=Math.max(0,h.comboTime-dt);
  const guarded=!!v41Held.guard&&h.grounded&&h.attackTime<=.04&&h.stun<=0&&h.guardLock<=0;
  if(guarded&&!h.guard)h.guardStart=f.elapsed;
  h.guard=guarded;if(!h.guard)h.guardHp=Math.min(100,h.guardHp+dt*16);
  h.move=h.stun>0?0:horizontal;
  if(v41Pressed.jump&&h.stun<=0){if(h.jumps<2){h.vy=-560+(h.jumps?55:0);h.y-=3;h.jumps++;h.grounded=false;h.animation='jump';h.animTime=.25;try{playSfx('jump')}catch(_){}}}
  if(v41Held.down&&v41Pressed.jump&&h.stun<=0){h.drop=.19;h.y+=8;h.vy=180;h.grounded=false}
  if(h.dash>0&&h.stun<=0){h.dash-=dt;h.vx=h.face*860}
  else if(h.stun<=0&&!h.guard&&h.launch<=0){h.vx+=(horizontal*baseSpeed*(h.slow>0?.64:1)-h.vx)*Math.min(1,dt*14)}
  else if(h.stun>0&&h.launch<=0)h.vx*=Math.max(0,1-dt*3);
  else h.vx*=.77;
  if(!horizontal&&h.dash<=0&&h.stun<=0)h.vx*=Math.max(0,1-dt*8);
  h.invuln=Math.max(0,h.invuln-dt);h.attackTime=Math.max(0,h.attackTime-dt);h.animTime=Math.max(0,h.animTime-dt);
  h.dashCd=Math.max(0,h.dashCd-dt);
  for(let i=0;i<6;i++)h.cooldowns[i]=Math.max(0,h.cooldowns[i]-dt);
  for(let i=h.recharge.length-1;i>=0;i--)if((h.recharge[i]-=dt)<=0){h.recharge.splice(i,1);h.charges=Math.min(3,h.charges+1)}
  if(h.transformed>0){h.transformed=Math.max(0,h.transformed-dt);if(h.transformed===0)v41Announce('EL AURA SE EXTINGUE')}
  v41Physics(h,dt,platforms);

  for(const e of f.enemies){
    if(e.hp<=0)continue;
    e.flash=Math.max(0,e.flash-dt);e.stun=Math.max(0,e.stun-dt);e.invuln=Math.max(0,e.invuln-dt);
    e.anim=Math.max(0,e.anim-dt);e.attackTime=Math.max(0,e.attackTime-dt);
    e.guardLock=Math.max(0,e.guardLock-dt);e.guardTimer=Math.max(0,e.guardTimer-dt);
    e.dashCd=Math.max(0,e.dashCd-dt);e.dash=Math.max(0,e.dash-dt);
    e.launch=Math.max(0,e.launch-dt);e.slow=Math.max(0,e.slow-dt);
    e.shield=Math.max(0,e.shield-dt);
    e.comboTime=Math.max(0,e.comboTime-dt);e.chainReset=Math.max(0,e.chainReset-dt);
    e.cd=Math.max(0,e.cd-dt);
    for(let k=0;k<e.skillCds.length;k++)e.skillCds[k]=Math.max(0,e.skillCds[k]-dt);
    e.guard=e.guardTimer>0&&e.guardLock<=0;
    if(!e.guard)e.guardHp=Math.min(100,e.guardHp+dt*16);
    if(e.poison>0){e.poison=Math.max(0,e.poison-dt);e.poisonTimer+=dt;
      if(e.poisonTimer>=1){e.poisonTimer-=1;v41HitEnemy(e,v41Damage(3),{});if(e.hp<=0)continue}}
    if(e.windup>0){
      if(e.stun>0){e.windup=0;e.attack=null;}
      else{e.windup-=dt;
        if(e.windup<=0&&e.attack){const attack=e.attack;e.attack=null;
          v41CpuResolve(e,attack.k,attack.aim)}}
    }
    v41CpuThink(e,dt);
    v41Physics(e,dt,platforms);
  }
  v41UpdateFx(dt);
  for(let i=f.sparks.length-1;i>=0;i--){let s=f.sparks[i];s.life-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=420*dt;if(s.life<=0)f.sparks.splice(i,1)}
  f.shake=Math.max(0,f.shake-40*dt);f.flash=Math.max(0,f.flash-dt);
  v41StageEvents(dt);
  if(f.final&&f.pending.length&&f.spawnIn<=0&&f.enemies.filter(e=>e.hp>0).length<3)f.spawnIn=1.7;
  if(f.final&&f.spawnIn>0){f.spawnIn-=dt;
    if(f.spawnIn<=0&&f.pending.length&&f.enemies.filter(e=>e.hp>0).length<4){
      const name=f.pending.shift(),x=Math.abs(h.x-200)>Math.abs(h.x-1050)?200:1050;
      f.enemies.push(v41CreateEnemy(name,x,350,true,f.stage));f.spawned++;
      v41Announce('¡IRRUPCIÓN! '+name.toUpperCase());f.spawnIn=0;
    }
  }
  if(f.final&&f.pending.length===0&&f.enemies.every(e=>e.hp<=0))v41EndVictory();
  if(f.enemies.length>22)f.enemies=f.enemies.filter(e=>e.hp>0);
  v41Pressed={};
}
function v41Nearest(x,y){
  const living=v41Fight.enemies.filter(e=>e.hp>0);
  if(!living.length)return null;
  return living.reduce((best,e)=>!best||(e.x-x)**2+(e.y-y)**2<(best.x-x)**2+(best.y-y)**2?e:best,null);
}
function v41UpdateFx(dt){
  const f=v41Fight,h=f.hero;
  for(let k=f.fx.length-1;k>=0;k--){
    const fx=f.fx[k];fx.life-=dt;const age=fx.maxLife-fx.life;
    if(fx.kind==='slash'){
      fx.x+=fx.vx*dt;
      for(const e of f.enemies)if(e.hp>0&&!fx.hit.has(e.uid)&&Math.abs(e.x-fx.x)<fx.radius&&Math.abs(e.y-fx.y)<82){
        fx.hit.add(e.uid);v41HitEnemy(e,fx.damage,{knock:fx.face*90})}
    }else if(fx.kind==='spirit'){
      const target=v41Nearest(fx.x,fx.y),speed=350;
      if(target){const dx=target.x-fx.x,dy=target.y-76-fx.y,mag=Math.hypot(dx,dy)||1;
        fx.vx+=(dx/mag*speed-fx.vx)*Math.min(1,dt*4);
        fx.vy+=(dy/mag*speed-fx.vy)*Math.min(1,dt*4);
        if(mag<fx.radius+30){v41HitEnemy(target,fx.damage,{knock:Math.sign(dx)*60});fx.life=0;}}
      fx.x+=fx.vx*dt;fx.y+=fx.vy*dt;
    }else if(fx.kind==='scythe'){
      if(fx.stuckTo&&fx.stuckTo.hp>0){
        fx.x=fx.stuckTo.x+fx.anchor;fx.y=fx.stuckTo.y-77;
        fx.dot=(fx.dot||0)+dt;
        if(fx.dot>=.48){fx.dot-=.48;v41HitEnemy(fx.stuckTo,v41Damage(2),{poison:true,stun:.03});}
      }else if(fx.stuckTo){
        fx.stuckTo=null;fx.landed=true;fx.vx=0;fx.y=f.ground-30;
      }else if(!fx.landed){
        fx.x+=fx.vx*dt;fx.y+=(fx.vy||0)*dt;
        for(const e of f.enemies)if(e.hp>0&&!fx.hit.has(e.uid)&&Math.hypot(e.x-fx.x,e.y-75-fx.y)<fx.radius+28){
          fx.hit.add(e.uid);fx.stuckTo=e;fx.anchor=Math.max(-24,Math.min(24,fx.x-e.x));fx.vx=0;
          v41HitEnemy(e,fx.damage,{poison:true,knock:h.face*85});break;
        }
        if(!fx.stuckTo&&(age>=1.1||fx.x<80||fx.x>1200)){
          fx.landed=true;fx.vx=0;fx.x=Math.max(80,Math.min(1200,fx.x));fx.y=f.ground-30;
        }
      }
      // Recovery requires reaching the weapon, never an automatic return.
      if((fx.landed||fx.stuckTo)&&age>.28&&Math.abs(h.x-fx.x)<64&&Math.abs((h.y-74)-fx.y)<115){
        fx.life=0;h.scytheAway=false;v41Announce('¡HOZ RECUPERADA!');
        try{playSfx('shield')}catch(_){}
      }
    }else if(fx.kind==='wave'){
      fx.r=Math.min(340,age/fx.maxLife*340);
      for(const e of f.enemies)if(e.hp>0&&!fx.hit.has(e.uid)&&Math.hypot(e.x-fx.x,(e.y-65)-fx.y)<fx.r+34){
        fx.hit.add(e.uid);v41HitEnemy(e,fx.damage,{stun:e.expert?.65:1.2,knock:Math.sign(e.x-fx.x)*100})}
    }else if(fx.kind==='domain'){
      fx.tick+=dt;
      if(fx.tick>=.42&&fx.wave<7){fx.tick-=.42;fx.wave++;
        for(const e of f.enemies)if(e.hp>0)v41HitEnemy(e,fx.damage,{stun:e.expert?.08:.15});
        f.shake=Math.max(f.shake,5);f.flash=.06;
        if(fx.wave===7)v41Announce('SIETE CORTES · FIN DEL DOMINIO');}
    }else if(fx.kind==='enemyBolt'){
      fx.x+=fx.vx*dt;fx.y+=(fx.vy||0)*dt;
      if(Math.abs(h.x-fx.x)<35&&Math.abs(h.y-64-fx.y)<60){
        v41HitHero(fx.damage,fx.attacker||null,
          {frost:!!fx.frost});fx.life=0;
      }
    }
    if(fx.life<=0)f.fx.splice(k,1);
  }
  if(h.scytheAway&&!f.fx.some(fx=>fx.kind==='scythe'))h.scytheAway=false;
}
function v41StageEvents(dt){
  const f=v41Fight;if(!f)return;f.hazardAt-=dt;
  if(!f.hazard&&f.hazardAt<=0){f.hazard={x:180+Math.random()*920,life:3,triggered:false};f.hazardAt=13+Math.random()*10}
  const z=f.hazard;if(!z)return;
  z.life-=dt;
  if(z.life<=1.15&&!z.triggered){z.triggered=true;f.flash=.16;f.shake=4;
    if(Math.abs(f.hero.x-z.x)<80)v41HitHero(10,null);
    for(const e of f.enemies)if(e.hp>0&&Math.abs(e.x-z.x)<70)v41HitEnemy(e,8,{});
    f.sparks.push(...Array.from({length:12},(_,i)=>({x:z.x+(Math.random()-.5)*70,y:520-Math.random()*85,vx:(Math.random()-.5)*150,vy:-220-Math.random()*100,life:.8,col:i%2?'#f9a5ff':'#fff0a9'})));
  }
  if(z.life<=0)f.hazard=null;
}

const v41Ctx=()=>document.getElementById('v41Arena')?.getContext('2d',{alpha:false});
function v41Frame(now){
  v41Raf=0;if(curScreen!=='story')return;
  const fps=(cfg.fpsCap===30||document.body.classList.contains('v40-mobile'))?30:60;
  if(v41Last&&now-v41Last<1000/fps-1){v41Raf=requestAnimationFrame(v41Frame);return;}
  const dt=v41Last?Math.min(.05,Math.max(.001,(now-v41Last)/1000)):1/fps;v41Last=now;
  v41PreviewTime+=dt;
  if(v41Scene==='hub')v41DrawPreview(v41PreviewTime);
  else if(v41Fight){
    if(v41Scene==='fight')v41Update(dt);
    else if(v41Scene==='victory'){v41Fight.winDelay-=dt;if(v41Fight.winDelay<=0)v41FinishVictory()}
    v41DrawArena(v41PreviewTime);
    if(v41Scene==='fight'&&now-v41HudAt>100){v41HudAt=now;v41Hud()}
  }
  if(v41Scene==='dialogue'){
    const n=Math.min(v41DialogFull.length,Math.floor((now-v41DialogStarted)/22));
    const textNode=document.getElementById('v41Line');if(textNode&&textNode.textContent.length!==n)textNode.textContent=v41DialogFull.slice(0,n);
    v41DrawDialoguePortrait(v41PreviewTime);
  }
  v41Raf=requestAnimationFrame(v41Frame);
}
function v41SpriteFrame(ctx,img,frame,x,y,scale=1.35,face=1,alpha=1){
  if(!img?.naturalWidth)return false;
  ctx.save();ctx.translate(x,y);ctx.scale(face*scale,scale);ctx.globalAlpha*=alpha;ctx.imageSmoothingEnabled=false;
  ctx.drawImage(img,(frame%6)*136,Math.floor(frame/6)*138,136,138,-68,-138,136,138);
  ctx.restore();return true;
}

// Kaien's nine original unarmed animation sheets; originals remain armed.
const V51_KAIEN_UNARMED=new Map();
for(const [key,uri]of Object.entries({"0":"[asset redacted]","1":"[asset redacted]","2":"[asset redacted]","3":"[asset redacted]","4":"[asset redacted]","8":"[asset redacted]","9":"[asset redacted]","10":"[asset redacted]","11":"[asset redacted]"})){
  const image=new Image();image.src=uri;V51_KAIEN_UNARMED.set(Number(key),image);
}

function v41DrawKaien(ctx,h,t,scale=1.34){
  let img=(h.scytheAway?V51_KAIEN_UNARMED.get(8):null)||V41_IMG[8],seq=V41_CLIPS.idle,frame=0;
  const moving=Math.abs(h.move||0)>.12||Math.abs(h.vx||0)>80;
  if(h.animTime>0){
    const name=h.animation;
    const settings={attack:[0,V41_CLIPS.attack,.34],one:[1,V41_CLIPS.one,.53],two:[2,V41_CLIPS.two,.63],
      ult:[3,V41_CLIPS.ult,1.1],transform:[4,V41_CLIPS.transform,1.2],hurt:[11,V41_CLIPS.hurt,.25]};
    if(settings[name]){const [id,list,duration]=settings[name];img=(h.scytheAway?V51_KAIEN_UNARMED.get(id):null)||V41_IMG[id];seq=list;
      const u=Math.min(.999,Math.max(0,(duration-h.animTime)/duration));frame=seq[Math.floor(u*seq.length)];}
  }else if(!h.grounded){img=(h.scytheAway?V51_KAIEN_UNARMED.get(9):null)||V41_IMG[9];seq=V41_CLIPS.jump;frame=seq[h.vy<0?Math.floor((t*8)%3):3+Math.floor((t*8)%3)]}
  else if(h.guard){img=(h.scytheAway?V51_KAIEN_UNARMED.get(10):null)||V41_IMG[10];seq=V41_CLIPS.guard;frame=seq[Math.floor(t*4)%seq.length]}
  else if(moving){img=(h.scytheAway?V51_KAIEN_UNARMED.get(10):null)||V41_IMG[10];seq=h.scytheAway?[18,19,20,21,22,23]:V41_CLIPS.run;frame=seq[Math.floor(t*11)%seq.length]}
  else{frame=seq[Math.floor(t*4)%seq.length]}
  if(h.transformed>0){
    ctx.save();const glow=.55+Math.sin(t*12)*.17;
    const aura=ctx.createRadialGradient(h.x,h.y-95,8,h.x,h.y-95,116);
    aura.addColorStop(0,'rgba(225,137,255,.24)');
    aura.addColorStop(.65,'rgba(162,55,255,.12)');
    aura.addColorStop(1,'rgba(111,0,255,0)');
    ctx.fillStyle=aura;ctx.fillRect(h.x-120,h.y-215,240,250);
    ctx.shadowColor='#c178ff';ctx.shadowBlur=18;
    ctx.strokeStyle='rgba(202,90,255,'+glow+')';ctx.lineWidth=4;
    ctx.beginPath();ctx.ellipse(h.x,h.y-96,56+Math.sin(t*7)*7,93+Math.sin(t*4)*8,0,0,Math.PI*2);ctx.stroke();
    ctx.strokeStyle='#a7fbff88';ctx.lineWidth=1;
    for(let n=0;n<5;n++){let a=t*1.7+n*1.256;ctx.beginPath();ctx.moveTo(h.x+Math.cos(a)*50,h.y-85+Math.sin(a)*70);
      ctx.lineTo(h.x+Math.cos(a+.21)*78,h.y-90+Math.sin(a+.21)*95);ctx.stroke()}
    ctx.textAlign='center';ctx.font='bold 13px sans-serif';ctx.fillStyle='#f5dcff';
    ctx.fillText('✦ FORMA VIOLETA',h.x,h.y-197);
    ctx.restore();
  }
  if(h.invuln>0&&Math.floor(t*24)%3===0)ctx.globalAlpha=.78;
  // Both transformed and base outfits keep their full, opaque sprite pixels.
  ctx.save();
  if(h.transformed>0)ctx.filter='brightness(1.16) saturate(1.2) drop-shadow(0px 0px 8px #b96aff)';
  const result=v41SpriteFrame(ctx,img,frame,h.x,h.y+3+Math.sin(t*3)*(!moving&&h.grounded?1.3:0),scale,h.face);
  ctx.restore();ctx.globalAlpha=1;return result;
}
function v41DrawEnemy(ctx,e,t){
  if(e.hp<=0)return;
  const base=frames[e.id];if(!base)return;
  let seq=base.idle||[],speed=4;
  if(e.stun>.2){seq=base.hurt||seq;speed=3}
  else if(e.anim>0){
    const key=e.kind===3?'ult':e.kind===2?'two':e.kind===1?'one':'attack';
    seq=base[key]||base.attack||seq;speed=e.kind===0?12:9;
  }
  else if(!e.grounded){seq=base.jump||seq;speed=4}
  else if(Math.abs(e.vx)>65){seq=base.walk||seq;speed=13}
  const fr=seq[Math.floor((t+e.uid*.3)*speed)%seq.length]||base.idle?.[0];
  if(!fr?.[0]?.naturalWidth)return;
  const size=1.38;
  ctx.save();ctx.translate(e.x,e.y);ctx.scale(e.face,1);ctx.imageSmoothingEnabled=false;
  if(e.flash>0)ctx.filter='brightness(1.75)';
  if(e.expert){ctx.strokeStyle='#eb8cffb0';ctx.lineWidth=2;
    ctx.beginPath();ctx.ellipse(0,-75,52,81,0,0,Math.PI*2);ctx.stroke()}
  const w=fr[2]*size,h=fr[3]*size;
  blitFrame(ctx,fr,-w*fr[1],-h,w,h);
  ctx.restore();
  if(e.windup>0){
    ctx.save();ctx.strokeStyle='#ff83cf';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(e.x+e.face*57,e.y-76,38,Math.PI/2,Math.PI*1.5);ctx.stroke();ctx.restore();
  }
  if(e.poison>0){ctx.fillStyle='#bf66ec';for(let j=0;j<4;j++)ctx.fillRect(e.x-25+j*16+Math.sin(t*6+j)*9,e.y-100-j*11,4,6)}
  if(e.expert&&v41Fight?.final){
    ctx.fillStyle='#100b2bc7';ctx.fillRect(e.x-45,e.y-166,90,7);ctx.fillStyle='#fd83b6';ctx.fillRect(e.x-45,e.y-166,90*e.hp/e.maxHp,7);
  }
}
function v41DrawPreview(t){
  const cv=document.getElementById('v41HeroPreview');if(!cv)return;
  const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);
  const x=140,y=292;ctx.save();
  ctx.shadowColor='#ee8aff';ctx.shadowBlur=15;ctx.strokeStyle='#e2a2ff88';ctx.lineWidth=3;
  ctx.beginPath();ctx.ellipse(x,y,100,18,0,0,Math.PI*2);ctx.stroke();ctx.restore();
  v41SpriteFrame(ctx,V41_IMG[8],Math.floor(t*4)%6,x,y-12+Math.sin(t*2)*4,1.9,1);
}
function v41DrawDialoguePortrait(t){
  const cv=document.getElementById('v41Portrait');if(!cv)return;
  const ctx=cv.getContext('2d');ctx.clearRect(0,0,160,160);
  const row=v41DialogLines[v41DialogAt];if(!row)return;
  const name=row[0],charY=154+Math.sin(t*2.5)*2;
  if(name==='KAIEN'||name==='NARRADOR'){
    v41SpriteFrame(ctx,V41_IMG[name==='KAIEN'?8:4],Math.floor(t*5)%6,81,charY,1.19,1);
    return;
  }
  const id=v41RosterId(name),seq=id>=0?frames[id]?.idle:null;
  const fr=seq?.[Math.floor(t*5)%seq.length];
  if(fr?.[0]?.naturalWidth){ctx.save();ctx.imageSmoothingEnabled=false;
    const sc=Math.min(1.4,150/Math.max(fr[2],fr[3]));
    blitFrame(ctx,fr,80-fr[2]*sc*fr[1],charY-fr[3]*sc,fr[2]*sc,fr[3]*sc);ctx.restore()}
}
function v41DrawArena(t){
  const ctx=v41Ctx(),f=v41Fight;if(!ctx||!f)return;
  const h=f.hero,st=f.stage;
  ctx.save();ctx.clearRect(0,0,1280,720);
  const sh=f.shake>0?f.shake:0;ctx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
  if(st<=3&&v28StageArt[st]?.naturalWidth){
    v41DrawClassicStage(ctx,f,t);
  }else if(st>=4&&v35OriginalArenas[st-4]?.naturalWidth){
    ctx.imageSmoothingEnabled=true;ctx.drawImage(v35OriginalArenas[st-4],0,0,1280,720);
  }else if(st>=4&&v28StageArt[st]?.naturalWidth){
    // The game's already-loaded painted map is the fallback; never invent a
    // procedural backdrop while its native illustration is decoding.
    ctx.imageSmoothingEnabled=true;ctx.drawImage(v28StageArt[st],0,0,1280,720);
  }else{
    // Never replace a delayed original backdrop with a generic silhouette map.
    ctx.fillStyle='#0b0924';ctx.fillRect(0,0,1280,720);
    ctx.fillStyle='#d6c0ff';ctx.font='italic 25px Georgia';ctx.textAlign='center';
    ctx.fillText('CARGANDO ESCENARIO ORIGINAL…',640,320);
  }
  v41DrawLegacyMapAnimations(ctx,f,t);
  if(f.hazard&&!window.v53Debug){
    const z=f.hazard;
    ctx.save();ctx.strokeStyle=z.triggered?'#fff3c9':'#fa67df';ctx.lineWidth=z.triggered?8:3;
    const r=65+Math.sin(t*13)*8;ctx.beginPath();ctx.ellipse(z.x,f.ground-3,r,15,0,0,Math.PI*2);ctx.stroke();
    if(!z.triggered){ctx.setLineDash([9,6]);ctx.beginPath();ctx.moveTo(z.x,150);ctx.lineTo(z.x,f.ground);ctx.stroke();}
    ctx.restore();
  }
  // Ground contact rings: independently animated, not pasted characters.
  ctx.fillStyle='#0a001b83';ctx.beginPath();ctx.ellipse(h.x,h.y+2,49,9,0,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle=h.transformed>0?'#d885ff':'#a980ea89';ctx.lineWidth=2;
  ctx.beginPath();ctx.ellipse(h.x,h.y+1,40+Math.sin(t*4)*3,9,0,0,Math.PI*2);ctx.stroke();
  for(const e of f.enemies)if(e.hp>0){ctx.fillStyle='#09041975';ctx.beginPath();ctx.ellipse(e.x,e.y+1,44,8,0,0,Math.PI*2);ctx.fill()}
  const visible=f.enemies.filter(e=>e.hp>0);
  for(const e of visible)if(e.x<h.x)v41DrawEnemy(ctx,e,t);
  v41DrawKaien(ctx,h,t);
  for(const e of visible)if(e.x>=h.x)v41DrawEnemy(ctx,e,t);
  for(const fx of f.fx)v41DrawFx(ctx,fx,t);
  ctx.save();for(const s of f.sparks){ctx.globalAlpha=Math.min(1,s.life*1.8);ctx.fillStyle=s.col;ctx.fillRect(s.x,s.y,4,4)}ctx.restore();
  if(f.flash>0){ctx.fillStyle=`rgba(241,174,255,${f.flash*.9})`;ctx.fillRect(0,0,1280,720)}
  ctx.restore();
}
function v41DrawClassicStage(ctx,f,t){
  // The original paintings, backdrop animations and stage-specific ledges
  // used in V40, including Neo Tokio's moving train and Sakura's bridges.
  const im=v28StageArt[f.stage];
  const scale=Math.max(1280/im.naturalWidth,720/im.naturalHeight)*
    (cfg.quality==='low'?1.02:1.085);
  const dw=im.naturalWidth*scale,dh=im.naturalHeight*scale;
  const dx=-Math.max(0,dw-1280)*.28,dy=-Math.max(0,dh-720)*.5;
  ctx.imageSmoothingEnabled=true;ctx.drawImage(im,dx,dy,dw,dh);
  ctx.fillStyle='#05071830';ctx.fillRect(0,0,1280,720);
  const oldStage=stage;
  c.save();
  try{
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
    stage=f.stage;
    v29AnimatePaintedScene(im,t,dx,dy,scale);
    for(let i=0;i<stages[f.stage].plats.length;i++){
      if(!v41PlatformActive(f,i))continue;
      const [x,y,w]=stages[f.stage].plats[i];
      const left=Math.max(0,x),right=Math.min(1280,x+w);
      if(right>left)v281DrawLedge(i,x,y,w,left,right,t);
    }
    ctx.drawImage(cv,0,0,1280,720);
  }finally{
    c.clearRect(0,0,cv.width,cv.height);c.restore();stage=oldStage;
  }
}
function v41DrawLegacyMapAnimations(ctx,f,t){
  // V40 already ships twelve stage-specific ambient animators. Instead of
  // approximating their rain, petals, eclipses, clockwork and strange events,
  // run the exact V40 painter on its inactive combat canvas, then composite
  // ONLY the transparent FX layer over the original illustrated story arena.
  const previousStage=stage,previousEvent=v37Event,previousStart=v37EventStart;
  c.save();
  try{
    c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
    stage=f.stage;
    if(f.hazard){
      v37Event={stage,name:V37_STAGE_EVENTS[stage]?.[0]||'FENÓMENO DIMENSIONAL'};
      v37EventStart=t-(3-f.hazard.life)/3*4.8;
    }else v37Event=null;
    v37DrawAmbientFx(t);
    ctx.drawImage(cv,0,0,1280,720);
  }finally{
    c.clearRect(0,0,cv.width,cv.height);c.restore();
    stage=previousStage;v37Event=previousEvent;v37EventStart=previousStart;
  }
}
function v41DrawOriginalPlatforms(ctx,f,t){
  const surface=f.ground;
  ctx.save();const grd=ctx.createLinearGradient(0,surface,0,720);
  grd.addColorStop(0,'#432566');grd.addColorStop(.16,'#21193c');grd.addColorStop(1,'#0e0b25');
  ctx.fillStyle=grd;ctx.fillRect(0,surface,1280,720-surface);
  ctx.fillStyle='#e3a5f6';ctx.fillRect(0,surface,1280,4);
  ctx.strokeStyle='#9f67d4a8';ctx.lineWidth=1;
  for(let x=0;x<1280;x+=68){ctx.beginPath();ctx.moveTo(x,surface+7);ctx.lineTo(x-20,720);ctx.stroke()}
  for(const [x,y,w] of v41Platforms(f).slice(1)){
    if(x>1280||x+w<0)continue;
    // Layered stone islands with lit fractures; native stages need no overlay.
    const height=24;
    const g=ctx.createLinearGradient(0,y,0,y+height);g.addColorStop(0,'#a38abb');g.addColorStop(.22,'#35264d');g.addColorStop(1,'#170f32');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(x+8,y);ctx.lineTo(x+w-8,y);ctx.lineTo(x+w,y+6);
    ctx.lineTo(x+w-17,y+height);ctx.lineTo(x+18,y+height);ctx.lineTo(x,y+6);ctx.closePath();ctx.fill();
    ctx.fillStyle='#e7beff';ctx.fillRect(x+9,y,w-18,3);
    ctx.strokeStyle='#ca54fd';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+28,y+height-8);ctx.lineTo(x+36,y+height-3);
    ctx.lineTo(x+w*.6,y+height-3);ctx.stroke();
  }
  ctx.restore();
}
function v41Weather(ctx,stageId,t){
  const count=(cfg.fpsCap===30||document.body.classList.contains('v40-mobile'))?20:42;
  const colors=['#70eaff','#ffb6ed','#e4a2ff','#9dffdb','#dcb9ff','#78efff','#e27bff','#eec8ff','#c9f6ff','#ffac67','#f5dc8b','#d7b1ff'];
  const col=colors[stageId]||'#e7afff';
  ctx.save();ctx.fillStyle=col;
  for(let i=0;i<count;i++){
    const seed=i*77.71+stageId*83.21;
    const x=(seed*13.7+t*(stageId===0||stageId===8?60:20)+Math.sin(t*.6+seed)*21)%1340-30;
    const y=(seed*8.1+t*(stageId===0||stageId===8?110:38)+Math.sin(t+seed)*18)%780-30;
    ctx.globalAlpha=.25+.4*(.5+.5*Math.sin(t*1.4+i));
    if(stageId===0||stageId===8||stageId===9){ctx.save();ctx.translate(x,y);ctx.rotate(stageId===9?-.4:.2);ctx.fillRect(0,0,stageId===9?5:2,stageId===9?8:13);ctx.restore()}
    else{ctx.beginPath();ctx.ellipse(x,y,stageId===1?7:3,stageId===1?3:2,Math.sin(seed+t)*.5,0,Math.PI*2);ctx.fill()}
  }
  if(stageId===2||stageId===7){
    ctx.strokeStyle='#d661ff';ctx.lineWidth=2;ctx.globalAlpha=.18+.08*Math.sin(t*2);
    for(let j=0;j<3;j++){ctx.beginPath();ctx.arc(170+j*470,170+j*36,45+Math.sin(t*1.4+j)*20,0,Math.PI*1.7);ctx.stroke()}
  }
  ctx.restore();
}
function v41DrawFx(ctx,fx,t){
  const age=fx.maxLife-fx.life,p=Math.min(1,age/fx.maxLife);
  ctx.save();ctx.globalAlpha=Math.min(1,fx.life*3);
  if(fx.kind==='slash'){
    ctx.shadowColor='#d685ff';ctx.shadowBlur=19;ctx.strokeStyle='#eeaaff';ctx.lineWidth=7;
    ctx.beginPath();ctx.ellipse(fx.x,fx.y,36,57,fx.face>0?-.52:.52,-2.4,1.9);ctx.stroke();
    v41SpriteFrame(ctx,V41_IMG[5],Math.floor(t*15)%24,fx.x,fx.y+48,1.0,fx.face,.8);
  }else if(fx.kind==='spirit'){
    ctx.shadowColor='#bd77ff';ctx.shadowBlur=18;
    v41SpriteFrame(ctx,V41_IMG[6],Math.floor((t+fx.phase)*12)%24,fx.x,fx.y+52,.86,1);
    ctx.fillStyle='#b6ffff';ctx.fillRect(fx.x-3,fx.y-3,5,4);
  }else if(fx.kind==='scythe'){
    ctx.translate(fx.x,fx.y);ctx.rotate(t*13);ctx.strokeStyle='#e9ccff';ctx.lineWidth=4;
    ctx.beginPath();ctx.moveTo(-28,42);ctx.lineTo(30,-46);ctx.stroke();
    ctx.strokeStyle='#fcfaff';ctx.lineWidth=9;ctx.beginPath();ctx.arc(0,-29,42,-Math.PI*.9,0);ctx.stroke();
  }else if(fx.kind==='wave'){
    for(let j=0;j<3;j++){ctx.strokeStyle=j%2?'#7cf1ff':'#e49dff';ctx.lineWidth=7-j*2;ctx.globalAlpha=(1-p)*(.75-j*.15);
      ctx.beginPath();ctx.ellipse(fx.x,fx.y,fx.r+j*9,fx.r*.33+j*3,0,0,Math.PI*2);ctx.stroke()}
  }else if(fx.kind==='domain'){
    ctx.fillStyle=`rgba(46,9,67,${.09+Math.sin(t*13)*.06})`;ctx.fillRect(0,0,1280,720);
    for(let i=0;i<11;i++){
      const offset=(i*213+Math.floor(t*7)*73)%1500-110,slashY=(i*57+Math.floor(t*4)*37)%530+36;
      ctx.strokeStyle=i%2?'#ffa9f6':'#6fddff';ctx.lineWidth=i%3===0?4:2;
      ctx.globalAlpha=.18+(.42*Math.sin(t*18+i)**2);
      ctx.beginPath();ctx.moveTo(offset,slashY-140);ctx.lineTo(offset+120,slashY+140);ctx.stroke();
    }
    if(fx.wave>0){ctx.font='900 28px Georgia';ctx.textAlign='center';ctx.fillStyle='#fff3ff';ctx.globalAlpha=.85;
      ctx.fillText(`✧ ${fx.wave} / 7 ✧`,640,150)}
  }else if(fx.kind==='ultimate'){
    ctx.globalAlpha=(1-p)*.8;ctx.fillStyle='#7e31dc99';ctx.fillRect(0,0,1280,720);
    ctx.shadowColor='#ffc3fe';ctx.shadowBlur=28;ctx.lineWidth=24*(1-p)+3;ctx.strokeStyle='#ffe4ff';
    ctx.beginPath();ctx.moveTo(fx.x-400,580);ctx.quadraticCurveTo(fx.x-50,-80,fx.x+540,80);ctx.stroke();
    v41SpriteFrame(ctx,V41_IMG[7],Math.min(23,Math.floor(p*24)),fx.x+140,530,3.6,fx.face,.65);
  }else if(fx.kind==='transform'){
    ctx.globalAlpha=(1-p)*.68;ctx.strokeStyle='#b969ff';ctx.lineWidth=13;
    ctx.beginPath();ctx.arc(fx.x,fx.y,30+p*165,0,Math.PI*2);ctx.stroke();
  }else if(fx.kind==='arc'||fx.kind==='enemyArc'){
    ctx.strokeStyle=fx.color;ctx.lineWidth=10*(1-p)+2;
    ctx.beginPath();ctx.arc(fx.x,fx.y,fx.r,fx.face>0?-2:1,fx.face>0?1:4);ctx.stroke();
  }else if(fx.kind==='enemyBolt'){
    ctx.shadowColor=fx.color;ctx.shadowBlur=17;ctx.fillStyle=fx.color;
    ctx.beginPath();ctx.arc(fx.x,fx.y,13+Math.sin(t*20)*3,0,Math.PI*2);ctx.fill();
    ctx.globalAlpha=(1-p)*.75;ctx.strokeStyle=fx.element==='ice'?'#c6f6ff':fx.color;
    ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(fx.x,fx.y);
    ctx.lineTo(fx.x-fx.vx*.095,fx.y-(fx.vy||0)*.095);ctx.stroke();
    if(fx.element==='ice'||fx.element==='star'){
      for(let j=0;j<4;j++){const a=j*Math.PI/2+t*3;
        ctx.beginPath();ctx.moveTo(fx.x+Math.cos(a)*19,fx.y+Math.sin(a)*19);
        ctx.lineTo(fx.x+Math.cos(a)*29,fx.y+Math.sin(a)*29);ctx.stroke();}
    }
  }else if(fx.kind==='enemySkill'){
    ctx.strokeStyle=fx.color;ctx.shadowColor=fx.color;ctx.shadowBlur=24;
    for(let j=0;j<3;j++){ctx.globalAlpha=(1-p)*(1-j*.23);
      ctx.lineWidth=7-j*2;ctx.beginPath();ctx.ellipse(fx.x,fx.y,
        (35+fx.r*p)*(1+j*.075),(35+fx.r*p)*(.5+j*.05),0,0,Math.PI*2);ctx.stroke();}
  }else if(fx.kind==='afterimage'){
    ctx.globalAlpha=(1-p)*.45;ctx.strokeStyle='#bc78e9';ctx.lineWidth=6;
    ctx.beginPath();ctx.ellipse(fx.x,fx.y-88,56,93,0,0,Math.PI*2);ctx.stroke();
  }
  ctx.restore();
}


/* ANIME RIFT V42 — combat and story fixes.
   This patch is inserted into the original offline HTML before bootstrap.
   It preserves the complete V41 assets, saves, world order and dialogue. */
(() => {
  // A single, consistent PC layout for the story campaign.
  delete V41_PC_KEYS.shift;
  V41_PC_KEYS.q = 'dash';

  const baseBoot = v41Boot;
  v41Boot = function () {
    baseBoot();
    const footer = document.querySelector('#screen-story .v41-foot strong');
    if (footer) footer.textContent = 'A/D MOVER · W DOBLE SALTO · Q DASH · F BLOQUEAR · J GOLPEAR · Z/X/C/V/B/N HABILIDADES · M ULTI · K FORMA';
    window.v42Debug = () => ({
      ...window.v41Debug(), version: '042',
      dashKey: V41_PC_KEYS.q, lastUltimateCritical: !!v41Fight?.lastUltimateCritical,
      enemyTier: v41Fight?.enemies?.find(e => e.hp > 0)?.storyTier ?? null,
      visibleAtlases: v41Fight?.enemies?.filter(e => !!frames[e.id]?.idle?.[0]?.[0]?.naturalWidth).length ?? 0
    });
  };

  const baseRenderHub = v41RenderHub;
  v41RenderHub = function () {
    baseRenderHub();
    const panel = document.getElementById('v41Skills');
    if (panel) {
      panel.querySelectorAll('span').forEach((node, i) => {
        if (i < 6) node.textContent = node.textContent.replace(/^\d+\./, 'ZXCVBN'[i] + ' ·');
        else if (i === 6) node.textContent = node.textContent.replace(/^T ·/, 'K ·');
        else if (i === 7) node.textContent = 'M · ✦ CORTE DEL UMBRAL · 50 HP O 100 HP (30% DE PROBABILIDAD)';
      });
    }
    const next = V41_FIGHTS[v41Save.progress];
    if (next) {
      const c = document.getElementById('v41ChapterCopy');
      const difficulty = document.createElement('p');
      const chapter = next.chapterIndex;
      difficulty.className = 'v42-challenge';
      difficulty.textContent = `Riesgo de combate: ${chapter < 8 ? 'INICIACIÓN' : chapter < 17 ? 'AVANZADO' : 'EXPERTO'} · Los rivales se vuelven más resistentes, reaccionan antes y utilizan técnicas especiales.`;
      c?.appendChild(difficulty);
      const id = v41RosterId(next.name);
      if (id >= 25) v32EnsureAtlas(id); // decode the next story fighter before entering battle
    }
  };

  // Keep the three-hit combo, double jump, guard and all six techniques.
  // Classic VS CPU supports one midair dash; story now follows the same rule.
  v41Dash = function () {
    const f = v41Fight, h = f?.hero;
    if (!h || h.dash > 0 || h.dashCd > 0 || h.stun > 0 || h.guard || (!h.grounded && h.airDash)) return false;
    const input = (v41Held.right ? 1 : 0) - (v41Held.left ? 1 : 0);
    const direction = input || h.face;
    h.face = direction;
    h.dash = .23;
    h.dashCd = .55;
    h.invuln = Math.max(h.invuln, .12);
    h.vx = direction * 760;
    h.animation = 'run'; h.animTime = .25;
    if (!h.grounded) { h.airDash = true; h.vy = -75; }
    v41FxPush({kind: 'afterimage', x: h.x, y: h.y, life: .29, maxLife: .29});
    try { playSfx('dash'); } catch (_) {}
    return true;
  };

  const basePhysics = v41Physics;
  v41Physics = function (unit, dt, platforms) {
    basePhysics(unit, dt, platforms);
    if (unit === v41Fight?.hero && unit.grounded) unit.airDash = false;
  };

  // Roll ONCE per ultimate, not once per victim. The original hit routine
  // converts raw impact to HP by x.56, so normalize the input to deliver
  // exactly 50 / 100 HP on an unguarded, unmodified hit.
  v41Ultimate = function () {
    const f = v41Fight, h = f?.hero;
    if (!h || h.ultMeter < 100 || h.attackTime > .16) return false;
    const critical = Math.random() < .30;
    const hpDamage = critical ? 100 : 50;
    f.lastUltimateCritical = critical;
    h.ultMeter = 0; h.animation = 'ult'; h.animTime = 1.1; h.attackTime = .52;
    v41FxPush({kind: 'ultimate', x: h.x + h.face * 180, y: h.y - 120, life: .9, maxLife: .9, face: h.face});
    for (const e of f.enemies) {
      if (e.hp > 0 && Math.abs(e.x - h.x) < 570 && Math.abs(e.y - h.y) < 290 && Math.sign(e.x - h.x) === h.face) {
        v41HitEnemy(e, v41Damage(hpDamage / .56), {knock: h.face * (critical ? 290 : 200), fin: critical});
      }
    }
    f.shake = Math.max(f.shake, critical ? 27 : 18);
    f.flash = critical ? .32 : .18;
    v41Announce(critical ? '✦ ¡CORTE CRÍTICO! · 100 HP ✦' : '✦ CORTE DEL UMBRAL · 50 HP ✦');
    try { playSfx('ult'); v36PlayBattleClip('ult'); } catch (_) {}
    return true;
  };

  // Progression deliberately raises the challenge from world to world.
  // Story checkpoints and all save keys stay compatible with V41.
  const baseStartNext = v41StartNext;
  v41StartNext = function () {
    baseStartNext();
    const f = v41Fight;
    if (!f || f.final || !f.item) return;
    const tier = f.item.chapterIndex;
    const opponent = f.enemies[0];
    if (opponent) {
      opponent.storyTier = tier;
      opponent.maxHp = opponent.hp = Math.round(430 + tier * 10.5);
      opponent.skillCds[1] = Math.max(.35, 1.4 - tier * .035);
      opponent.skillCds[2] = Math.max(.55, 2 - tier * .045);
      opponent.aiThink = Math.max(.085, .26 - tier * .005);
    }
    f.hazardAt = Math.max(6, 12 - tier * .15);
    v41Hud();
  };

  const baseFinal = v41BeginFinal;
  v41BeginFinal = function () {
    baseFinal();
    if (v41Fight) for (const enemy of v41Fight.enemies) enemy.storyTier = 26;
  };

  const baseEnemyCreation = v41CreateEnemy;
  v41CreateEnemy = function (name, x, hp, expert, stageId) {
    const enemy = baseEnemyCreation(name, x, hp, expert, stageId);
    enemy.storyTier = expert ? 26 : 0;
    if (expert) { enemy.skillCds[1] = .85; enemy.skillCds[2] = 1.15; }
    return enemy;
  };

  const baseHitHero = v41HitHero;
  v41HitHero = function (damage, attacker, options = {}) {
    const tier = attacker?.storyTier || 0;
    const multiplier = attacker ? 1 + Math.min(.48, tier * .018) + (attacker.expert ? .12 : 0) : 1;
    return baseHitHero(damage * multiplier, attacker, options);
  };

  const baseCpuAttack = v41CpuAttack;
  v41CpuAttack = function (enemy, ability) {
    const fired = baseCpuAttack(enemy, ability);
    if (fired && (ability === 1 || ability === 2)) {
      const reduction = Math.min(.38, (enemy.storyTier || 0) * .014);
      enemy.skillCds[ability] *= 1 - reduction;
    }
    return fired;
  };

  const baseCpuThink = v41CpuThink;
  v41CpuThink = function (enemy, dt) {
    const tier = enemy.storyTier || 0;
    if (enemy.stun <= 0 && tier > 0) {
      // Skilled rivals build their ult even while zoning or defending.
      enemy.energy = Math.min(100, enemy.energy + dt * (.65 + tier * .11));
      enemy.aiThink = Math.max(0, enemy.aiThink - dt * Math.min(.65, tier * .026));
    }
    return baseCpuThink(enemy, dt);
  };

  // Classic VS CPU: enemies used to close the distance and loop basic punches
  // before their ranged/special decisions could ever run. Give skills a real
  // decision window, even at close range, while preserving training dummy AI.
  const baseClassicAI = updateAI;
  let classicSkillWait = 0;
  updateAI = function (dt) {
    if (active && !paused && gameMode === 'cpu' && p && e && p.hp > 0 && e.hp > 0) {
      classicSkillWait += dt;
      const dx = p.x - e.x, adx = Math.abs(dx), dy = Math.abs(p.y - e.y);
      if (e.stun <= 0 && !e.guard && e.anim <= .08) {
        let special = false;
        if (e.energy >= 100 && adx < 360 && dy < 160) {
          special = attack(e, p, 3);
        } else if (e.cd[2] <= 0 && adx < 215 && dy < 140 &&
            (classicSkillWait > 2.6 || Math.random() < .23 + difficulty * .1)) {
          special = attack(e, p, 2);
        } else if (e.cd[1] <= 0 && adx > 35 && adx < 630 && dy < 155 &&
            (classicSkillWait > 1.35 || Math.random() < .25 + difficulty * .1)) {
          special = attack(e, p, 1);
        }
        if (special) {
          classicSkillWait = 0;
          e.move = 0;
          e.guard = false;
          return; // let the attack animation and projectile resolve normally
        }
      }
    }
    return baseClassicAI(dt);
  };

  // Loading 42 large fighter atlases takes time on modest devices. A fighter
  // should never vanish while their correct original sprite is decoding.
  function drawTemporaryFighter(ctx, id, x, y, facing, scale, name) {
    const r = roster[id], picture = fullImgs[id] || bustImgs[id];
    const size = Math.max(.7, Math.min(1.6, scale));
    ctx.save(); ctx.translate(x, y); ctx.scale(facing, 1);
    ctx.fillStyle = '#1b1735d9'; ctx.strokeStyle = r?.col || '#d7aaff'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-51 * size, -148 * size, 102 * size, 148 * size, 12 * size);
    ctx.fill(); ctx.stroke(); ctx.clip();
    if (picture?.naturalWidth) {
      const sourceW = picture.naturalWidth, sourceH = picture.naturalHeight;
      const ratio = Math.max(102 * size / sourceW, 148 * size / sourceH);
      const dw = sourceW * ratio, dh = sourceH * ratio;
      ctx.drawImage(picture, -dw / 2, -148 * size + (148 * size - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = r?.col || '#d7aaff'; ctx.font = `900 ${29 * size}px system-ui`;
      ctx.textAlign = 'center'; ctx.fillText(String(name || '?').slice(0, 2).toUpperCase(), 0, -70 * size);
    }
    ctx.restore();
  }

  const baseStoryEnemy = v41DrawEnemy;
  v41DrawEnemy = function (ctx, enemy, time) {
    const loaded = frames[enemy.id]?.idle?.some(frame => frame?.[0]?.naturalWidth > 0);
    if (loaded) return baseStoryEnemy(ctx, enemy, time);
    if (enemy.id >= 25) v32EnsureAtlas(enemy.id);
    if (enemy.hp > 0) drawTemporaryFighter(ctx, enemy.id, enemy.x, enemy.y, enemy.face, 1.12, enemy.name);
  };

  const baseClassicSprite = drawSprite;
  drawSprite = function (ctx, fighter, x, y, scale, time) {
    const loaded = frames[fighter.id]?.idle?.some(frame => frame?.[0]?.naturalWidth > 0);
    if (loaded) return baseClassicSprite(ctx, fighter, x, y, scale, time);
    if (fighter.id >= 25) v32EnsureAtlas(fighter.id);
    drawTemporaryFighter(ctx, fighter.id, x, y, fighter.face || 1, .85, fighter.r?.name);
  };
})();

/* ANIME RIFT V43 — reachable moving-platform routes, PC + mobile.
 * Installed after V42 gameplay/mobile patches and before bootstrap. */
(() => {
  // VS CPU retains its 3600px maps. Every elevated platform now has a gentle
  // horizontal/vertical motion, including the once-static ledges and bridges.
  const originalV34Boot = v34Boot;
  v34Boot = function () {
    originalV34Boot();
    for (let s = 0; s < stages.length; s++) {
      const defs = v28Motions[s] || (v28Motions[s] = {});
      const stagePlats = stages[s].plats;
      for (let i = 1; i < stagePlats.length; i++) {
        const old = defs[i];
        const signX = old?.[0] < 0 ? -1 : 1;
        const signY = old?.[1] < 0 ? -1 : 1;
        const ampX = old ? Math.min(44, Math.max(18, Math.abs(old[0]))) : 21 + ((s * 7 + i * 11) % 16);
        const ampY = old ? Math.min(23, Math.max(10, Math.abs(old[1]))) : 10 + ((s * 3 + i * 5) % 12);
        const speed = old ? Math.max(.42, Math.min(.86, old[2])) : .43 + ((s + i * 3) % 8) * .044;
        defs[i] = [ampX * signX, ampY * signY, speed];
      }
    }
  };

  // Story used the full 3600px VS geometry, but camera/physics are 1280px.
  // Some ledges were outside the level and all late-stage heroes spawned 23px
  // BELOW the ground. Give each of the 12 themes its own compact jump route.
  function makeStoryPlatforms(stageId) {
    const path = [
      [110, 485, 175], [320, 414, 180], [530, 348, 177],
      [750, 430, 185], [960, 368, 190], [1095, 484, 150],
      [575, 275, 140]
    ];
    const seed = stageId * 1.618;
    return [[0,570,1280], ...path.map(([x,y,w],i) => [
      x + Math.round(Math.sin(seed + i * .9) * 11),
      y + Math.round(Math.cos(seed * .7 + i * 1.2) * 9),
      w
    ])];
  }

  const originalBattle = v41NewBattle;
  v41NewBattle = function (stageId,maxHp,enemies,item) {
    const f = originalBattle(stageId,maxHp,enemies,item);
    f.ground = 570;
    f.hero.y = f.hero.prevY = 570;
    f.hero.grounded = true;
    for (const enemy of f.enemies) {
      enemy.y = enemy.prevY = 570;
      enemy.grounded = true;
    }
    f.storyPlats = makeStoryPlatforms(stageId);
    f.storyBasePlats = f.storyPlats.map(p => p.slice());
    return f;
  };

  v41Platforms = function (f) {
    const all = f.storyPlats || makeStoryPlatforms(f.stage);
    return all.filter((_,i) => v41PlatformActive(f,i));
  };

  // Move the real collision rectangles, not merely the painted decorations.
  // Carry anyone standing on a platform so they don't slide through its top.
  v41MoveClassicPlatforms = function (f,dt) {
    if (!f?.storyPlats || !f.storyBasePlats) return;
    const t = f.elapsed;
    for (let i = 1; i < f.storyPlats.length; i++) {
      const plat = f.storyPlats[i], source = f.storyBasePlats[i];
      const previousX = plat[0],previousY = plat[1];
      const amplitudeX = 18 + ((f.stage * 5 + i * 7) % 18);
      const amplitudeY = 10 + ((f.stage + i * 3) % 13);
      const speed = .45 + ((f.stage + i * 3) % 7) * .045;
      plat[0] = source[0] + Math.sin(t * speed + i * 1.13) * amplitudeX;
      plat[1] = source[1] + Math.sin(t * speed * .83 + i * 1.41) * amplitudeY;
      const dx = plat[0] - previousX, dy = plat[1] - previousY;
      if (!v41PlatformActive(f,i) || Math.abs(dx)>40 || Math.abs(dy)>30) continue;
      for (const fighter of [f.hero,...f.enemies]) {
        if (fighter.hp <= 0 || !fighter.grounded || fighter.drop > 0) continue;
        if (Math.abs(fighter.y - previousY) > 8 ||
            fighter.x < previousX - 20 || fighter.x > previousX + plat[2] + 20) continue;
        fighter.x = Math.max(24, Math.min(1256, fighter.x + dx));
        fighter.y += dy;
      }
    }
  };

  // Painted V40 stages use the same moving rectangles for their decorative
  // ledges; restore the global stage immediately afterwards for VS CPU.
  const originalPaintedStage = v41DrawClassicStage;
  v41DrawClassicStage = function (ctx,f,time) {
    const stageObject = stages[f.stage];
    if (!stageObject || !f.storyPlats) return originalPaintedStage(ctx,f,time);
    const originalPlatforms = stageObject.plats;
    stageObject.plats = f.storyPlats;
    try { return originalPaintedStage(ctx,f,time); }
    finally { stageObject.plats = originalPlatforms; }
  };

  // V41 never painted the collision ledges on stages 4–11. Draw them between
  // the backdrop and characters, using the same moving platform positions.
  const originalAmbient = v41DrawLegacyMapAnimations;
  v41DrawLegacyMapAnimations = function (ctx,f,time) {
    originalAmbient(ctx,f,time);
    if (f.stage < 4 || !f.storyPlats) return;
    const color = stages[f.stage]?.trim || '#d7adff';
    ctx.save();
    ctx.fillStyle = color;
    ctx.globalAlpha = .76;
    ctx.fillRect(0,570,1280,3);
    ctx.globalAlpha = 1;
    for (let i = 1; i < f.storyPlats.length; i++) {
      if (!v41PlatformActive(f,i)) continue;
      const [x,y,w] = f.storyPlats[i];
      ctx.save();
      ctx.fillStyle = '#211c3ddc';
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.3;
      ctx.shadowColor = color;ctx.shadowBlur = 8;
      ctx.beginPath();ctx.moveTo(x+9,y);ctx.lineTo(x+w-9,y);
      ctx.lineTo(x+w,y+7);ctx.lineTo(x+w-14,y+21);
      ctx.lineTo(x+14,y+21);ctx.lineTo(x,y+7);ctx.closePath();
      ctx.fill();ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#f1e6ff';ctx.globalAlpha = .88;
      ctx.fillRect(x+11,y+1,w-22,2.5);
      ctx.restore();
    }
    ctx.restore();
  };

  // Small regression hook: inspect reachability without changing saved data.
  window.v43PlatformsDebug = () => ({
    version:'043', stageCount:stages.length,
    classicAllMobile:stages.every((s,i) => s.plats.slice(1).every((_,n) => !!v28Motions[i]?.[n+1])),
    storyGround:v41Fight?.ground ?? null,
    storyPlatforms:v41Fight?.storyPlats?.map(p => p.map(n => Math.round(n))) || [],
    classicStageCount:stages[stage]?.plats.length || 0
  });
})();

/* ANIME RIFT V44 — prevent Kaien movement softlocks on PC and touch. */
(() => {
  const originalWireInput = v41WireInput;
  v41WireInput = function () {
    let lastDirection = 1;
    const guardPointers = new Set();
    const mobileGuardButton = document.querySelector('#v41Mobile [data-k="block"]');
    const releaseInput = () => {
      v41Held = {};
      v41Pressed = {};
      guardPointers.clear();
      v41ResetStick();
      document.querySelectorAll('#v41Mobile .held').forEach(el => el.classList.remove('held'));
    };

    // Register BEFORE the original listener, which consumes mapped keys.
    window.addEventListener('keydown',event => {
      if (curScreen !== 'story' || v41Scene !== 'fight') return;
      const action = V41_PC_KEYS[String(event.key).toLowerCase()];
      if (action === 'left' || action === 'right') {
        lastDirection = action === 'right' ? 1 : -1;
        // Most recently pressed direction wins instead of zeroing movement.
        v41Held[action === 'right' ? 'left' : 'right'] = false;
      }
    },true);

    mobileGuardButton?.addEventListener('pointerdown',event => {
      guardPointers.add(event.pointerId);
    },true);
    const guardPointerUp = event => {
      if (!guardPointers.delete(event.pointerId)) return;
      if (!guardPointers.size) {
        v41Held.guard = false;
        mobileGuardButton?.classList.remove('held');
      }
    };
    window.addEventListener('pointerup',guardPointerUp,true);
    window.addEventListener('pointercancel',guardPointerUp,true);
    window.addEventListener('blur',releaseInput);
    window.addEventListener('pagehide',releaseInput);
    window.addEventListener('orientationchange',releaseInput);
    document.addEventListener('visibilitychange',() => {
      if (document.hidden) releaseInput();
    });

    originalWireInput();
    window.v44MovementInput = () => ({
      lastDirection,guardPointers:guardPointers.size,
      left:!!v41Held.left,right:!!v41Held.right,
      guard:!!v41Held.guard
    });
  };

  const originalHitHero = v41HitHero;
  v41HitHero = function (damage,attacker,opt) {
    const hero = v41Fight?.hero;
    const hpBefore = hero?.hp;
    const result = originalHitHero(damage,attacker,opt);
    if (hero && hero.hp > 0 && hero.hp < hpBefore) {
      // Brief recovery window: consecutive enemy strikes cannot hold Kaien
      // in hit-stun forever, while parries and guard breaks still matter.
      hero.invuln = Math.max(hero.invuln,.17);
      hero.stun = Math.min(hero.stun,.38);
    }
    return result;
  };

  const originalUpdate = v41Update;
  v41Update = function (dt) {
    const f = v41Fight,h = f?.hero;
    if (!h) return originalUpdate(dt);
    if (v41Held.left && v41Held.right) {
      const preferred = window.v44MovementInput?.().lastDirection || h.face || 1;
      v41Held[preferred > 0 ? 'left' : 'right'] = false;
    }
    const direction = (v41Held.right ? 1 : 0) - (v41Held.left ? 1 : 0);
    if (direction && v41Held.guard && !window.v44MovementInput?.().guardPointers) {
      v41Held.guard = false;
      document.querySelector('#v41Mobile [data-k="block"]')?.classList.remove('held');
    }

    // Guard against a corrupted velocity/position after platform displacement.
    if (!Number.isFinite(h.x)) h.x = direction > 0 ? 240 : 1040;
    if (!Number.isFinite(h.y)) h.y = f.ground;
    if (!Number.isFinite(h.vx)) h.vx = 0;
    if (!Number.isFinite(h.vy)) h.vy = 0;
    if (!Number.isFinite(h.stun)) h.stun = 0;
    if (!Number.isFinite(h.launch)) h.launch = 0;

    const previousX = h.x;
    originalUpdate(dt);
    const canMove = direction && h.stun <= 0 && h.launch <= 0 &&
      !h.guard && h.dash <= 0 && h.hp > 0;
    const movingInward = direction > 0 ? h.x < 1245 : h.x > 35;
    if (canMove && movingInward && Math.abs(h.x - previousX) < .5)
      f.v44StuckTime = (f.v44StuckTime || 0) + dt;
    else f.v44StuckTime = 0;
    if (f.v44StuckTime > .28) {
      h.vx = direction * (245 + v41Stat('Velocidad') * 2);
      h.move = direction;
      f.v44Recoveries = (f.v44Recoveries || 0) + 1;
      f.v44StuckTime = 0;
    }
  };

  const originalBoot = v41Boot;
  v41Boot = function () {
    originalBoot();
    const previousDebug = window.v43PlatformsDebug;
    window.v44Debug = () => ({
      ...(previousDebug?.() || {}),
      version:'044',recoveries:v41Fight?.v44Recoveries || 0,
      heroVelocity:v41Fight?.hero?.vx || 0,
      controls:window.v44MovementInput?.() || null
    });
  };
})();

/* ANIME RIFT 045 — illustrated worlds, menus, story and traversal.
   This incremental patch runs after V44; original fighter data and saves stay intact. */
(() => {
  'use strict';
  // Bundled at packaging time. When tested alone, SVG design sketches remain
  // usable without downloading art from anywhere.
  const V45_MAP_SOURCES = ["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
  const WORLD_SEEDS = [
    {name:'Shibuya: Noche Maldita',world:'JUJUTSU KAISEN',kind:'shibuya',sky:'#251d4c',deep:'#0a1026',glow:'#fd8bba',trim:'#ffa6c7',tag:'CRUCE DE LOS SELLOS',desc:'La estación desborda maldiciones. Cruza azoteas húmedas, cubiertas de neón y vigas del tren mientras los sellos parpadean sobre Shibuya.'},
    {name:'Bahía del Sombrero',world:'ONE PIECE',kind:'harbor',sky:'#4e82a4',deep:'#102c52',glow:'#ffd79e',trim:'#92ebdc',tag:'HORIZONTE PIRATA',desc:'Barcos balanceándose, cuerdas tensas y madera de puerto. Los muelles se deslizan con la marea y las pasarelas acercan la pelea al mar.'},
    {name:'Sendero de las Glicinas',world:'DEMON SLAYER',kind:'wisteria',sky:'#493575',deep:'#161534',glow:'#ecc1e7',trim:'#eda8ed',tag:'NOCHE DE GLICINAS',desc:'Las glicinas cubren los torii y el sendero de cazadores. Las raíces, las ramas y los tejados son rutas de salto reales.'},
    {name:'Murallas del Seireitei',world:'BLEACH',kind:'seireitei',sky:'#4b6590',deep:'#17233b',glow:'#dfeeff',trim:'#d5e9ff',tag:'CIUDAD DE ALMAS',desc:'Murallas blancas y techos de teja azul. Las torres avanzan en profundidad, con puentes de piedra que se mueven entre patios.'},
    {name:'Torneo Sobre las Nubes',world:'DRAGON BALL',kind:'tournament',sky:'#ffbb7a',deep:'#374b76',glow:'#fff1be',trim:'#ffe3a5',tag:'ARENA DE LOS CIELOS',desc:'Un coliseo suspendido entre corrientes de aire. Columnatas móviles, graderías y terrazas de mármol rodean el ring.'},
    {name:'Distrito de las Sombras',world:'SOLO LEVELING',kind:'shadow',sky:'#24214f',deep:'#070f24',glow:'#ad85f7',trim:'#a6a1ff',tag:'PORTAL DEL MONARCA',desc:'La ciudad quedó a oscuras cuando apareció la puerta. Cruza escaleras de emergencia y fragmentos de piedra arrastrados por la sombra.'},
    {name:'Ruinas de los Mil Años',world:'FRIEREN',kind:'ruins',sky:'#6e8f8e',deep:'#263c4f',glow:'#f9d9a0',trim:'#e6d8ae',tag:'RECUERDOS DE PIEDRA',desc:'Arcos viejos, césped sobre las almenas y magia que aún respira. Las losas se deslizan despacio, como si el lugar recordara.'},
    {name:'Aldea Bajo el Hokage',world:'NARUTO',kind:'village',sky:'#dd897b',deep:'#4b395c',glow:'#ffdf98',trim:'#ffc19e',tag:'TEJADOS DE KONOHA',desc:'Callejones de faroles y techos escalonados bajo los rostros tallados. Muévete por cornisas, balcones y puentes de madera.'},
    {name:'Barranco del Dragón',world:'BLACK CLOVER',kind:'dragon',sky:'#b86166',deep:'#2b1c37',glow:'#ffc074',trim:'#f4b27d',tag:'TIERRA DEL GRIMORIO',desc:'Una garganta volcánica rodeada de fósiles gigantes. Las rocas flotan por corrientes de maná y el suelo conserva las cicatrices del fuego.'},
    {name:'Campus de los Héroes',world:'MY HERO ACADEMIA',kind:'hero',sky:'#5e8db6',deep:'#213653',glow:'#faebaf',trim:'#98deff',tag:'DISTRITO DE ENTRENAMIENTO',desc:'Edificios de práctica, pasarelas de acero y plataformas móviles del recinto. Aquí los saltos largos importan tanto como el golpe.'}
  ];
  const V45_FACTS=[
    'Dato crucial: si Kaien pierde el mapa, no puede echarle la culpa al GPS.',
    'El parry perfecto es gratis. Lo difícil es hacerlo a tiempo.',
    'Sukuna no recibió invitación. La grieta tampoco se la pidió.',
    'Si fallas tres veces el combo, di que estabas estudiando las animaciones.',
    'La hoz es pesada. Las decisiones de Kaien pesan más.',
    'Un dash bien puesto vale más que veinte golpes al aire.',
    'Los universos siguen llegando. La batería no es infinita.',
    'Rem puede congelar la pelea. Tú todavía puedes salirte del alcance.',
    'El último capítulo no se salta: hay que ganárselo, compae.'
  ];
  const V45_STAGE_FIRST = 12;
  const v45Esc = text => String(text).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const v45Rand = n => {
    const x=Math.sin(n*91.133+10.271)*43758.5453;return x-Math.floor(x);
  };
  const v45Rect = (x,y,w,h,col,extra='') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" ${extra}/>`;
  const v45Path = (d,fill,extra='') => `<path d="${d}" fill="${fill}" ${extra}/>`;
  const v45Circle=(x,y,r,col,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${col}" ${extra}/>`;
  const v45House = (x,y,w,h,color,roof) => `<g>${v45Rect(x,y,w,h,color)}${v45Path(`M${x-10} ${y+3} L${x+w/2} ${y-20} L${x+w+10} ${y+3}Z`,roof)}${v45Rect(x+w*.38,y+h*.45,w*.25,h*.55,'#0c1c33')}</g>`;
  function v45Skyline(seed,cfg){
    let s='';
    for(let i=0;i<31;i++){
      const x=i*47-20,h=58+v45Rand(seed*50+i)*235,w=31+v45Rand(seed*37+i)*32;
      s+=v45Rect(x,450-h,w,h,i%3?'#1b2242':'#22284c');
      for(let r=0;r<Math.floor(h/23);r++)for(let j=0;j<Math.floor(w/14);j++){
        if(v45Rand(seed*200+i*37+r*11+j)>.48)s+=v45Rect(x+7+j*13,458-h+r*21,4,9,cfg.glow+'55');
      }
      if(i%5===0)s+=v45Rect(x+w*.5,450-h-26,2,28,cfg.glow+'55');
    }
    return s;
  }
  function v45Clouds(seed,color){let s='';for(let i=0;i<29;i++){
    const x=v45Rand(seed*27+i*9)*1360-40,y=58+v45Rand(seed*10+i*4)*330,r=25+v45Rand(seed+i*7)*70;
    s+=`<ellipse cx="${x}" cy="${y}" rx="${r*1.8}" ry="${r*.42}" fill="${color}" opacity="${.08+v45Rand(seed+i*3)*.16}"/>`;
  }return s;}
  function v45Mountains(seed,top,fill){let d=`M0 600 L0 ${top+40}`;for(let i=0;i<=16;i++){
    const x=i*84,y=top+v45Rand(seed+i*21)*115-60;d+=` L${x} ${y}`;
  }return v45Path(d+' L1280 720 L0 720Z',fill);}
  function v45Landmarks(kind,cfg){
    let s='';
    if(kind==='shibuya'||kind==='hero'||kind==='shadow'){
      s+=v45Skyline(kind==='hero'?6:kind==='shadow'?4:2,cfg);
      for(let i=0;i<6;i++){const x=80+i*208,w=104+((i*17)%32),y=180+(i%3)*54;
        s+=v45Rect(x,y,w,400-y,kind==='hero'?'#283e61':'#161b39');
        s+=v45Rect(x+11,y+16,w-22,6,cfg.glow+'75');
        for(let f=0;f<7;f++)s+=v45Rect(x+16+(f%3)*29,y+38+Math.floor(f/3)*39,15,19,cfg.glow+'4e');
        if(kind==='shibuya')s+=`<g transform="translate(${x+16} ${y+65})"><rect width="${w-32}" height="29" rx="3" fill="#b34a7a" opacity=".7"/><text x="8" y="20" font-size="15" font-family="sans-serif" fill="#f9d3ea">渋 谷</text></g>`;
      }
      s+=v45Path('M0 460L1280 415V438L0 486Z','#0a1731');
      for(let x=0;x<1280;x+=63)s+=v45Rect(x,452-(x/1280)*39,5,33,'#7286a377');
      if(kind==='shadow'){
        s+=v45Circle(918,207,139,'none','stroke="#9177ff" stroke-width="10" opacity=".8"');
        s+=v45Circle(918,207,103,'none','stroke="#d3b9ff" stroke-width="3" opacity=".72"');
        s+=v45Path('M918 73Q1060 195 918 338Q776 198 918 73Z','#a770ff38');
      }else if(kind==='hero'){
        s+=v45Path('M330 380 Q640 200 950 380 L970 480 L310 480Z','#c0c8dc92');
        s+=v45Path('M355 380 Q640 245 925 380','none','stroke="#e9f6ff" stroke-width="8"');
      }else{
        s+=v45Circle(1020,175,108,'none','stroke="#f8c3fc" stroke-width="7" opacity=".68"');
        for(let j=0;j<16;j++){const a=j*Math.PI/8;s+=v45Circle(1020+Math.cos(a)*90,175+Math.sin(a)*90,3,cfg.glow);}
      }
    }
    if(kind==='harbor'){
      s+=v45Path('M0 452Q260 437 520 460T1280 446V720H0Z','#1b6b8b');
      for(let row=0;row<6;row++){let d=`M0 ${488+row*28}`;for(let x=0;x<=1280;x+=55)d+=` Q${x+26} ${492+row*28+Math.sin(x)*6} ${x+55} ${488+row*28}`;s+=v45Path(d,'none','stroke="#95e2e5" stroke-width="2" opacity=".35"');}
      for(let i=0;i<9;i++){const x=64+i*148;s+=v45House(x,355+(i%2)*17,86,108,'#c1a38c','#7c5364');}
      s+=v45Path('M95 428L215 428L197 474L119 474Z','#493a4a')+v45Rect(158,226,4,202,'#e4dccb')+
       v45Path('M160 235L160 417L290 390Z','#f5e6d1')+v45Path('M154 248L154 409L80 396Z','#d4aec5');
      s+=v45Path('M740 438L960 438L917 505L792 505Z','#423647')+v45Rect(841,218,5,218,'#e8decb')+
       v45Path('M844 220L844 422L1008 396Z','#f8dfad')+v45Path('M836 270L836 425L706 395Z','#d9e7e7');
      for(let x=0;x<1280;x+=150)s+=v45Rect(x,536,15,114,'#604c52')+v45Rect(x-30,528,180,11,'#ba8e79');
    }
    if(kind==='wisteria'){
      for(let i=0;i<16;i++){const x=i*95-50,h=240+(i%4)*23;
        s+=v45Path(`M${x} 615 Q${x+43} 410 ${x+25} ${600-h}`,'none','stroke="#292142" stroke-width="20"');
        for(let j=0;j<5;j++){const xx=x-56+j*27,yy=290+(i%3)*19+j%2*15;
          s+=v45Circle(xx,yy,56,'#a36cce65');
          for(let k=0;k<6;k++)s+=v45Path(`M${xx+k*12-32} ${yy+32}q-9 30 5 68`,'none','stroke="#d4a8e6" stroke-width="4" opacity=".55"');
        }
      }
      for(let i=0;i<4;i++){const x=180+i*330,y=365+(i%2)*30;s+=v45Rect(x,y,13,180,'#b84454')+v45Rect(x+125,y,13,180,'#b84454')+
        v45Path(`M${x-17} ${y+8}Q${x+62} ${y-20} ${x+152} ${y+8}`,'none','stroke="#ee785d" stroke-width="15"');}
      s+=v45Path('M0 570Q340 546 630 576T1280 560V720H0Z','#272341');
    }
    if(kind==='seireitei'||kind==='village'){
      for(let i=0;i<11;i++){const x=i*124-17,y=325+(i%3)*32,w=128;
        s+=v45House(x,y,w,230,kind==='village'?'#996b76':'#aeb9cb',kind==='village'?'#603a67':'#314567');
        s+=v45Path(`M${x-17} ${y+30}Q${x+w/2} ${y-17} ${x+w+17} ${y+30}`,'none',`stroke="${kind==='village'?'#503252':'#304c77'}" stroke-width="13"`);
        s+=v45Rect(x+w/2-7,y+52,17,22,'#fff3b759');
      }
      if(kind==='village'){
        s+=v45Mountains(27,260,'#786a78');
        for(let i=0;i<4;i++)s+=`<g opacity=".58"><ellipse cx="${400+i*155}" cy="314" rx="54" ry="80" fill="#665c69"/><path d="M${380+i*155} 306q18-14 40 0m-36 37q15 8 28 0" fill="none" stroke="#3e3a48" stroke-width="5"/></g>`;
        s+=v45Path('M155 480Q640 405 1130 480','none','stroke="#d5aa72" stroke-width="18"');
      }else{
        s+=v45Rect(560,223,168,360,'#e4e8f1')+
          v45Path('M522 249L640 172L766 249Z','#324f7a')+v45Rect(632,104,14,71,'#d3e7f7');
        for(let i=0;i<4;i++)s+=v45Rect(585+i*38,293,21,37,'#253955');
      }
    }
    if(kind==='tournament'){
      s+=v45Mountains(13,372,'#7881a5');
      s+=`<ellipse cx="650" cy="546" rx="560" ry="128" fill="#d6c7bc"/><ellipse cx="650" cy="546" rx="495" ry="91" fill="#eee6db"/>`;
      for(let i=0;i<17;i++){const x=190+i*57;s+=v45Rect(x,337,18,170,'#efe8db')+v45Path(`M${x-8} 339L${x+26} 339L${x+35} 321L${x-15} 321Z`,'#bc9fc0');}
      s+=v45Path('M145 325Q640 136 1130 325','none','stroke="#f2e5d2" stroke-width="28"')+
        v45Path('M170 342Q640 167 1110 342','none','stroke="#ac9fb7" stroke-width="9"');
      s+=v45Rect(585,470,135,35,'#ad7d77')+v45Rect(635,431,8,45,'#e2af82');
      for(let x=130;x<1250;x+=130)s+=v45Path(`M${x} 324l38 0l-12 52l-26-9Z`,'#dc7977');
    }
    if(kind==='ruins'){
      s+=v45Mountains(8,330,'#537b7c');s+=v45Path('M0 527Q410 480 700 522T1280 500V720H0Z','#3f615b');
      for(let i=0;i<8;i++){const x=90+i*165,h=185+(i%3)*39;s+=v45Rect(x,525-h,30,h,'#b3afa1')+
        v45Rect(x-13,525-h,57,20,'#d0c8b5')+v45Rect(x-18,510,62,20,'#aba99b');
        if(i%2===0)s+=v45Path(`M${x+18} ${525-h+14}Q${x+100} ${385-h} ${x+170} ${525-h+14}`,'none','stroke="#d4cabb" stroke-width="16"');
      }
      for(let i=0;i<55;i++){const x=v45Rand(i+4)*1280,y=505+v45Rand(i*13)*155;s+=v45Circle(x,y,2.2,i%2?'#a8d1a0':'#ffdfa5','opacity=".75"');}
    }
    if(kind==='dragon'){
      s+=v45Mountains(10,330,'#633d54')+v45Mountains(31,430,'#382a41');
      s+=v45Path('M0 596Q350 537 660 604T1280 570V720H0Z','#342336');
      s+=v45Path('M0 651Q290 600 580 682T1280 627','none','stroke="#ff9756" stroke-width="17" opacity=".65"');
      s+=v45Path('M170 354Q340 247 530 351T890 303','none','stroke="#ddc7af" stroke-width="18"');
      for(let i=0;i<14;i++){const x=180+i*53,y=354-66*Math.sin(i*.39);
        s+=v45Path(`M${x} ${y}l20-68l15 83Z`,'#b3a696');}
      s+=v45Path('M900 293q77-53 127-25l-13 41l-80 32Z','#d8c9ab');
    }
    return s;
  }
  function v45PaintWorld(cfg,i){
    const sunX=920+(i%4)*55,sunY=147+(i%3)*19;
    let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs>
      <linearGradient id="sky" x2="0" y2="1"><stop stop-color="${cfg.sky}"/><stop offset="1" stop-color="${cfg.deep}"/></linearGradient>
      <radialGradient id="light"><stop stop-color="${cfg.glow}" stop-opacity=".78"/><stop offset="1" stop-color="${cfg.glow}" stop-opacity="0"/></radialGradient>
      <linearGradient id="floor" x2="0" y2="1"><stop stop-color="${cfg.deep}"/><stop offset="1" stop-color="#090e21"/></linearGradient>
      </defs>${v45Rect(0,0,1280,720,'url(#sky)')}`;
    svg+=v45Circle(sunX,sunY,320,'url(#light)')+v45Circle(sunX,sunY,56,cfg.glow,'opacity=".69"');
    svg+=v45Clouds(i+5,cfg.glow)+v45Mountains(i+8,350,cfg.kind==='harbor'?'#3a6181':'#323454');
    svg+=v45Landmarks(cfg.kind,cfg);
    svg+=v45Rect(0,570,1280,150,'url(#floor)','opacity=".42"');
    // Foreground is separate from stage geometry: collision painters sit on top.
    for(let p=0;p<28;p++){const x=v45Rand(i*80+p)*1280,y=v45Rand(i*32+p*7)*600;
      svg+=v45Circle(x,y,1.2+v45Rand(p+i)*2.4,cfg.glow,`opacity="${.12+v45Rand(p*19+i)*.42}"`);
    }
    svg+='</svg>';
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  const originalV34Boot = v34Boot;
  v34Boot = function () {
    originalV34Boot();
    if(stages.length >= V45_STAGE_FIRST+WORLD_SEEDS.length)return;
    for(let i=0;i<WORLD_SEEDS.length;i++){
      const info=WORLD_SEEDS[i],plats=[[72,570,3456]];
      const levels=[466,395,330,421,357,282,400,460,365,290,417,346,465,375];
      for(let j=0;j<14;j++){
        const x=150+j*237+((i+j*3)%4)*10;
        plats.push([x,levels[(j+i)%levels.length]+((i*7+j*3)%12),186+(j%4)*17]);
      }
      stages.push({name:info.name,c0:info.deep,c1:info.sky,trim:info.trim,
        tags:[info.tag,`14 RUTAS · ${WORLD_WIDTH} M`],desc:info.desc,plats});
      v28BasePlats.push(plats.map(p=>p.slice()));
      v28PlatformDelta.push(plats.map(()=>({dx:0,dy:0})));
      const motions={};for(let k=1;k<plats.length;k++)motions[k]=[15+(i+k)%21,8+(i*3+k)%13,.42+(k%5)*.055];
      v28Motions.push(motions);scenery.push(null);sceneryUsage.push(0);
      const img=new Image();img.decoding='async';img.src=V45_MAP_SOURCES?.[i]||v45PaintWorld(info,i);
      img.onload=()=>{
        if(curScreen==='stage'){renderStageScreen();v45RefreshStage();}
        if(curScreen==='story'&&v41Scene==='hub')v41RenderHub();
      };
      v28StageArt.push(img);
    }
    // Match new arenas to the story chapters that actually belong in them.
    const routes={11:18,13:14,16:21,17:20,18:13,19:19,20:12,21:15,23:17,25:16};
    for(const [chapter,stageId] of Object.entries(routes))V41_CHAPTERS[Number(chapter)].stage=stageId;
  };

  const v45WoodStages=new Set([1,5,6,13,14,19]);
  const v45SteelStages=new Set([0,7,9,12,17,21]);
  const v45StoneStages=new Set([2,3,4,10,11,15,16,18,20]);
  function v45DrawLedge(ctx,stageId,i,x,y,w,ground=false){
    const col=stages[stageId]?.trim||'#d6b9e8';
    const kind=v45WoodStages.has(stageId)?'wood':v45SteelStages.has(stageId)?'steel':'stone';
    ctx.save();const full=Math.max(4,w);
    if(ground){ctx.fillStyle='#30283c88';ctx.fillRect(x,y,full,7);ctx.fillStyle=col+'9e';ctx.fillRect(x,y,full,2);ctx.restore();return;}
    const depth=kind==='stone'?27:kind==='wood'?22:20;
    const face=ctx.createLinearGradient(0,y,0,y+depth);
    face.addColorStop(0,kind==='wood'?'#8a624e':kind==='steel'?'#5a7086':'#786e77');
    face.addColorStop(.36,kind==='wood'?'#4c3541':kind==='steel'?'#26394e':'#3b374a');
    face.addColorStop(1,'#1a1b32');
    ctx.fillStyle=face;
    ctx.beginPath();ctx.moveTo(x+5,y+1);ctx.lineTo(x+full-5,y+1);ctx.lineTo(x+full,y+6);
    if(kind==='stone'){
      for(let p=x+full;p>x;p-=16)ctx.lineTo(Math.max(x,p-13),y+depth-((Math.floor(p/13)+i)%5)*2);
      ctx.lineTo(x,y+6);
    }else{ctx.lineTo(x+full-8,y+depth);ctx.lineTo(x+9,y+depth);ctx.lineTo(x,y+6);}
    ctx.closePath();ctx.fill();
    ctx.fillStyle=kind==='steel'?'#c2d1de':kind==='wood'?'#c6aa84':'#b8b3ac';
    ctx.beginPath();ctx.moveTo(x+4,y);ctx.lineTo(x+full-4,y);ctx.lineTo(x+full-10,y+5);
    ctx.lineTo(x+10,y+5);ctx.closePath();ctx.fill();
    ctx.strokeStyle=col+'92';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x+9,y);ctx.lineTo(x+full-9,y);ctx.stroke();
    for(let j=16;j<full-11;j+=kind==='stone'?29:32){
      const px=x+j;ctx.strokeStyle=kind==='wood'?'#261c2a':'#0f182c';ctx.lineWidth=1.6;
      ctx.beginPath();ctx.moveTo(px,y+6);ctx.lineTo(px-4,y+depth-3);ctx.stroke();
      if(kind==='steel'){ctx.fillStyle=col+'7e';ctx.fillRect(px-8,y+9,3,3);}
      else if(kind==='wood'){ctx.fillStyle='#ddb38f88';ctx.fillRect(px-3,y+11,17,2);}
      else{ctx.fillStyle='#aa9fabb0';ctx.fillRect(px+3,y+8,11,1);}
    }
    // Built-in supports / hanging roots, visually different per biome.
    if(i%3===0){
      for(const off of [.19,.78]){
        ctx.strokeStyle=kind==='steel'?'#8ba1b566':kind==='wood'?'#73544077':'#8a829377';
        ctx.lineWidth=kind==='stone'?4:2.5;ctx.beginPath();ctx.moveTo(x+w*off,y+depth-3);
        ctx.quadraticCurveTo(x+w*(off+.045),y+depth+12,x+w*off+4,y+depth+23);ctx.stroke();
      }
    }
    ctx.restore();
  }
  const originalPaintedPlatform=v34DrawPaintedPlatform;
  v34DrawPaintedPlatform=function(i,x,y,w){
    if(stage<12)return originalPaintedPlatform(i,x,y,w);
    return v45DrawLedge(c,stage,i,x,y,w);
  };
  // V43 story's collision platforms moved correctly, but their drawn ledges
  // were generic neon bars. We retain the animated collision & replace only
  // the painting with world-specific wood, roofs, stone or steel.
  v41DrawLegacyMapAnimations=function(ctx,f,t){
    if(f.stage<12){
      const oldStage=stage,oldEvent=v37Event,oldStart=v37EventStart;
      c.save();
      try{
        c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,cv.width,cv.height);
        stage=f.stage;
        if(f.hazard){
          v37Event={stage,name:V37_STAGE_EVENTS[stage]?.[0]||'FENÓMENO DIMENSIONAL'};
          v37EventStart=t-(3-f.hazard.life)/3*4.8;
        }else v37Event=null;
        v37DrawAmbientFx(t);ctx.drawImage(cv,0,0,1280,720);
      }finally{
        c.clearRect(0,0,cv.width,cv.height);c.restore();
        stage=oldStage;v37Event=oldEvent;v37EventStart=oldStart;
      }
    }else if(cfg.particles){
      const info=WORLD_SEEDS[f.stage-12];if(info){ctx.save();ctx.fillStyle=info.glow;
        for(let k=0;k<(cfg.quality==='low'?12:32);k++){
          const x=(k*173+t*(13+k%3*7))%1300-10;
          const y=(k*79+t*(9+k%2*7))%680;
          ctx.globalAlpha=.1+.3*Math.abs(Math.sin(t+k));ctx.fillRect(x,y,2+k%2,2);
        }ctx.restore();}
    }
    if(!f.storyPlats)return;
    for(let i=0;i<f.storyPlats.length;i++){
      if(!v41PlatformActive(f,i))continue;
      if(i===0&&f.stage<4)continue; // the four original stages already draw native ledges
      const [x,y,w]=f.storyPlats[i];v45DrawLedge(ctx,f.stage,i,x,y,w,i===0);
    }
  };

  const oldNewBattle=v41NewBattle;
  v41NewBattle=function(stageId,hp,enemies,item){
    const f=oldNewBattle(stageId,hp,enemies,item);
    if(stageId>=V45_STAGE_FIRST&&f.storyPlats){
      const n=stageId-V45_STAGE_FIRST;
      // Upper central terrace is reached from ledge 3, not from the distant
      // rightmost ledge. Maximum vertical step along each branch is < 90 px.
      const routes=[[90,484,178],[277,418,182],[468,350,180],
        [655,425,192],[845,357,190],[1040,468,176],[596,278,156]];
      f.storyPlats=[[0,570,1280],...routes.map(([x,y,w],j)=>[
        x+((n*7+j*5)%15)-7,y+((n*11+j*3)%13)-6,w
      ])];
      f.storyBasePlats=f.storyPlats.map(a=>a.slice());
    }
    return f;
  };

  // Static stage preview with the actual platforms, respecting 3600px.
  const oldRenderStageScreen=renderStageScreen;
  renderStageScreen=function(){oldRenderStageScreen();v45RefreshStage()};
  function v45RefreshStage(){
    const diag=document.getElementById('platDiagram'),st=stages[stage];if(!diag||!st)return;
    diag.innerHTML=st.plats.map(([x,y,w],i)=>{
      const left=Math.max(0,x/WORLD_WIDTH*100),width=Math.min(100-left,w/WORLD_WIDTH*100),top=Math.max(1,Math.min(93,(y-165)/480*100));
      return `<div class="v45DiagramLedge" style="left:${left.toFixed(2)}%;width:${width.toFixed(2)}%;top:${top.toFixed(2)}%;--ledge:${st.trim};height:${i?6:9}px"></div>`;
    }).join('');
    const info=document.querySelector('#screen-stage .stageInfoPanel .screenSub');if(info)info.textContent=`DESTINO ${String(stage+1).padStart(2,'0')} / ${stages.length}`;
  }

  const settingsHead={
    graphics:['UN MUNDO QUE SE MUEVE','Equilibra los detalles con la fluidez. Tus combates deben responder al instante.','◈'],
    audio:['EL SONIDO DE LA GRIETA','Controla música, golpes y avisos sin abandonar la partida.','♫'],
    controls:['A TU MANERA','Teclado, joystick y botones a tu medida. La velocidad también se configura.','✣'],
    general:['TU PARTIDA, TUS REGLAS','Idioma, nombre y progreso en un solo lugar. Todo se guarda en este dispositivo.','✦']
  };
  const oldRenderConfig=renderConfigTab;
  renderConfigTab=function(){
    oldRenderConfig();const root=document.getElementById('cfgBody');if(!root)return;
    const [heading,desc,icon]=settingsHead[curCfgTab]||settingsHead.graphics;
    const intro=document.createElement('div');intro.className='v45SectionHead';
    intro.innerHTML=`<div><strong>${heading}</strong><small>${desc}</small></div><span class="v45HeadIcon" aria-hidden="true">${icon}</span>`;
    root.prepend(intro);
    const remap={
      'Perfil gráfico':['Estilo de imagen','Elige entre nitidez, efectos y ahorro de batería.'],
      'Límite de FPS':['Fluidez máxima','30 ahorra batería · 60 ofrece movimiento más suave.'],
      'Partículas':['Ambiente vivo','Lluvia, magia, chispas y pétalos en pantalla.'],
      'Sombras de contacto':['Sombras del terreno','Ayudan a leer dónde aterrizará cada luchador.'],
      'Vibración de cámara':['Peso de los impactos','Un pequeño temblor cuando el golpe conecta.'],
      'Mostrar FPS':['Medidor de rendimiento','Muestra cuántos fotogramas dibuja tu equipo.'],
      'Temporizador de combate':['Reloj de duelo','Activa o desactiva la cuenta atrás.'],
      'Visibilidad táctil':['Botones de pantalla','Automáticos en celular o siempre visibles.'],
      'Zona muerta joystick':['Centro del joystick','Ignora toques pequeños y movimientos accidentales.'],
      'Restaurar configuración':['Volver a empezar','Restablece controles y opciones; no borra el progreso.'],
      'Omitir cinemáticas':['Entrar directo al ring','Sáltate la presentación VS antes de pelear.'],
      'Reduccir destellos':['Destellos suaves','Reduce los flashes en ataques y transiciones.']
    };
    root.querySelectorAll('.cfgRow').forEach(row=>{
      const label=row.querySelector('label'),s=row.querySelector('small');
      if(!label)return;const val=remap[label.textContent.trim()];
      if(val){label.textContent=val[0];if(s)s.textContent=val[1];}
    });
    if(curCfgTab==='audio'){
      const banner=root.querySelector('.v34AudioExtra b');if(banner)banner.textContent='LISTA DE REPRODUCCIÓN';
      const note=root.querySelector('.v34AudioExtra small');if(note)note.textContent='Las canciones están guardadas dentro del juego. Funciona sin wifi.';
    }
  };

  const oldCollectionTab=renderCollectionTab;
  renderCollectionTab=function(){
    oldCollectionTab();const body=document.getElementById('collBody');if(!body)return;
    const meta={skins:['OTRAS CARAS, MISMA FUERZA','Los aspectos cambian tu estilo, nunca el daño ni la velocidad.','✧'],
      portraits:['ROSTROS DE LA GRIETA','Cada retrato recuerda a alguien que ya se cruzó en tu camino.','◉'],
      titles:['NOMBRES QUE SE GANAN','Tu título cuenta una hazaña. No aparece por arte de magia.','✦'],
      achievements:['LA PRUEBA ESTÁ EN TUS PARTIDAS','Combates, rachas y golpes que merecen quedar escritos.','★'],
      auras:['LA ENERGÍA QUE TE DISTINGUE','El aura acompaña a tu luchador; no cambia el equilibrio de las peleas.','✹'],
      mastery:['CADA LUCHADOR DEJA HUELLA','La experiencia es individual. Juega con alguien para dominarlo.','✥']};
    const [heading,desc,icon]=meta[curCollTab]||meta.skins;
    const intro=document.createElement('div');intro.className='v45SectionHead';
    intro.innerHTML=`<div><strong>${heading}</strong><small>${desc}</small></div><span class="v45HeadIcon" aria-hidden="true">${icon}</span>`;
    body.prepend(intro);
    if(curCollTab==='mastery'){
      body.querySelectorAll('.masteryCollectTile').forEach((tile,i)=>{
        const portrait=document.createElement('canvas');portrait.width=64;portrait.height=88;
        portrait.setAttribute('aria-hidden','true');
        const ctx=portrait.getContext('2d');ctx.fillStyle='#24203c';ctx.fillRect(0,0,64,88);
        ctx.fillStyle=roster[i]?.col||'#b38aff';ctx.globalAlpha=.18;ctx.fillRect(0,0,64,88);ctx.globalAlpha=1;
        const rendered=paintPixelFighter(ctx,i,32,78,66,0,{state:'idle',effects:false});
        if(!rendered){ctx.font='900 32px sans-serif';ctx.textAlign='center';ctx.fillStyle=roster[i]?.col||'#e5c3ff';
          ctx.fillText((roster[i]?.name||'?')[0],32,56);}
        tile.prepend(portrait);tile.style.setProperty('--fighter',roster[i]?.col||'#a6a1ff');
        tile.dataset.fighterName=roster[i]?.name.toLocaleLowerCase()||'';
        tile.dataset.level=String(getMasteryInfo(i).level);
        tile.title=`${roster[i].name}: experiencia exclusiva de este luchador`;
      });
      const list=body.querySelector('.masteryCollection');
      if(list){
        const toolbar=document.createElement('div');toolbar.className='v45MasteryTools';
        toolbar.innerHTML='<label for="v45MasterySearch">BUSCAR LUCHADOR</label><input id="v45MasterySearch" type="search" placeholder="Nombre del personaje…" autocomplete="off"><label for="v45MasteryOrder">ORDENAR</label><select id="v45MasteryOrder"><option value="level">Nivel de maestría</option><option value="name">Nombre</option></select><span id="v45MasteryCount" aria-live="polite"></span>';
        list.before(toolbar);
        const items=[...list.children],q=toolbar.querySelector('input'),sort=toolbar.querySelector('select');
        const refresh=()=>{
          const needle=q.value.toLocaleLowerCase().trim();let visible=0;
          const ordered=items.slice().sort((a,b)=>sort.value==='name'?
            a.dataset.fighterName.localeCompare(b.dataset.fighterName):
            Number(b.dataset.level)-Number(a.dataset.level)||a.dataset.fighterName.localeCompare(b.dataset.fighterName));
          for(const tile of ordered){const keep=tile.dataset.fighterName.includes(needle);
            tile.hidden=!keep;if(keep)visible++;list.append(tile);}
          toolbar.querySelector('#v45MasteryCount').textContent=`${visible} / ${items.length} LUCHADORES`;
        };
        q.addEventListener('input',refresh);sort.addEventListener('change',refresh);refresh();
      }
    }
    body.querySelectorAll('.collCard.locked small').forEach(s=>{
      if(/futura actualizaci[oó]n/i.test(s.textContent))s.textContent='Aún no se puede desbloquear';
    });
  };

  const oldRenderProfile=renderProfileScreen;
  renderProfileScreen=function(){oldRenderProfile();const body=document.getElementById('profBody');if(!body)return;
    const intro=document.createElement('div');intro.className='v45SectionHead';
    intro.innerHTML='<div><strong>EL CAMINO QUE YA RECORRISTE</strong><small>Victorias, derrotas, rachas y luchadores dominados. Nadie te regala estas cifras.</small></div><span class="v45HeadIcon">✶</span>';
    body.prepend(intro);
  };

  const oldV41RenderHub=v41RenderHub;
  v41RenderHub=function(){
    oldV41RenderHub();
    const chap=V41_CHAPTERS[v41Selected];if(!chap)return;
    const currentStage=v28StageArt[chap.stage];
    const prev=document.querySelector('#screen-story .v41-preview');
    if(prev){
      if(currentStage?.naturalWidth)prev.style.setProperty('--v45-chapter-art',`url("${currentStage.src}")`);
      else prev.style.setProperty('--v45-chapter-art','linear-gradient(140deg,#3c2c6f,#171932)');
    }
    const copy=document.getElementById('v41ChapterCopy');
    if(copy){
      const b=copy.querySelector('#v41StartBtn');
      if(b&&!b.disabled)b.textContent='CRUZAR AL SIGUIENTE MUNDO  ›';
      const generated=copy.querySelector('.v42-challenge');
      if(generated)generated.textContent=`${v41Save.progress<8?'PRIMEROS PASOS':v41Save.progress<24?'GRIETA INESTABLE':'PELEA SERIA'} · El siguiente rival no va a esperarte quieto.`;
    }
    const point=document.getElementById('v41Points');
    if(point){const total=V41_FIGHTS.length,pc=Math.min(100,100*v41Save.progress/total);
      point.innerHTML=`<span>✦ ${v41Remaining()} PUNTOS PARA REPARTIR</span><br><small>${v41Save.progress} de ${total} victorias de historia</small><div class="v45StoryProgress" style="width:100%;margin-top:7px"><span style="width:${pc.toFixed(1)}%"></span></div>`;
    }
    const foot=document.getElementById('v41FooterProgress');if(foot)
      foot.textContent=v41Save.finale?'La última puerta quedó atrás.':'La hoz recuerda cada encuentro · '+v41Save.progress+' victorias';
  };

  function v45BuildTitle(){
    const stage=document.querySelector('#screen-title .titleStage');if(!stage)return;
    const mark=document.createElement('div');mark.className='v45TitleWordmark';
    mark.innerHTML='<small>UNIVERSOS EN COLISIÓN</small><strong>ANIME <span>RIFT</span></strong><em>Un mundo más. Una pelea más.</em>';
    const cast=document.createElement('div');cast.className='v45Cast';
    const guest=[
      {name:'REM',label:'HIELO Y LEALTAD',asset:'rem',color:'#9ee9ff'},
      {name:'GOJO',label:'PODER INFINITO',asset:'gojo',color:'#d7b4ff'},
      {name:'SUKUNA',label:'REY DE MALDICIONES',asset:'sukuna',color:'#f6aeaa'}
    ];
    for(const item of guest){const el=document.createElement('div');el.className='v45CastCard';
      el.style.setProperty('--cast-color',item.color);
      const src=V38_UI_ASSETS[item.asset]||'';
      el.innerHTML=`<img src="${src}" alt="" loading="eager"><b>${item.name}</b><small>${item.label}</small>`;
      cast.append(el);
    }
    stage.append(mark,cast);
    const prompt=document.getElementById('pressStartBtn');
    if(prompt){prompt.textContent='✧ ENTRA EN LA GRIETA ✧';prompt.setAttribute('aria-label','Toca para comenzar Anime Rift')}
  }
  function v45BuildMode(){
    const story=document.getElementById('modeStoryCard');if(!story)return;
    const info=story.querySelector('.modeDesc');if(info)
      info.textContent='Kaien nunca pidió esta hoz. Ahora deberá atravesar todos los universos para descubrir por qué lo eligió a él. Cada victoria abre la siguiente puerta.';
    const headline=story.querySelector('.modeTitle');if(headline)headline.textContent='CRÓNICAS DE LA GRIETA';
    const badge=story.querySelector('.liveBadge');if(badge)badge.textContent='29 CAPÍTULOS · UNA SOLA RUTA';
    const prog=document.createElement('div');prog.className='v45StoryTagline';
    const total=V41_FIGHTS.length,pct=total?Math.min(100,100*v41Save.progress/total):0;
    prog.innerHTML=`<span>${v41Save.progress} / ${total} VICTORIAS</span><div class="v45StoryProgress"><span style="width:${pct.toFixed(2)}%"></span></div>`;
    info?.insertAdjacentElement('afterend',prog);
    const button=story.querySelector('#v41ModeStoryBtn');if(button)button.textContent=v41Save.progress?'SEGUIR EL VIAJE  ›':'COMENZAR LA SAGA  ›';
    const cpu=document.querySelector('#modeCpuCard .modeDesc');if(cpu)
      cpu.textContent='Un rival, un escenario y tres niveles de dificultad. Gana espacio con el movimiento y castiga los errores con tu combo.';
    const train=document.querySelector('#modeTrainCard .modeDesc');if(train)
      train.textContent='Ensaya sin reloj. Repite el salto, el parry y las habilidades hasta que salgan sin mirar las teclas.';
  }
  function v45BuildChapters(){
    const head=document.querySelector('#screen-story .v41-head small');if(head)head.textContent='LA ODISEA DE KAIEN · 28 UNIVERSOS + EL UMBRAL';
    const title=document.querySelector('#screen-story .v41-head h2');if(title)title.textContent='CRÓNICAS DE LA GRIETA';
    const sections=document.querySelectorAll('#screen-story .v41-panel > h3');
    if(sections[0])sections[0].textContent='RUTA DIMENSIONAL';
    if(sections[1])sections[1].textContent='LA FUERZA DE KAIEN';
    const reset=document.getElementById('v41ResetStats');if(reset){
      reset.textContent='REASIGNAR PUNTOS';reset.title='Devuelve tus puntos para distribuirlos otra vez';
    }
    const header=document.querySelector('#screen-story .v41-head');
    if(header&&!document.getElementById('v45StoryUpgrades')){
      const toggle=document.createElement('button');toggle.id='v45StoryUpgrades';
      toggle.type='button';toggle.textContent='✦ HABILIDADES';toggle.setAttribute('aria-expanded','false');
      toggle.onclick=()=>{
        const open=document.getElementById('screen-story').classList.toggle('v45-show-stats');
        toggle.textContent=open?'✕ CERRAR':'✦ HABILIDADES';
        toggle.setAttribute('aria-expanded',String(open));
      };
      header.append(toggle);
    }
    v41RenderHub();
  }
  function v45RandomFact(){return V45_FACTS[Math.floor(Math.random()*V45_FACTS.length)]}
  function v45BuildLoading(){
    const vs=document.querySelector('#screen-vs .vsFooter');
    if(vs&&!document.getElementById('v45VsFact')){
      const note=document.createElement('div');note.id='v45VsFact';note.textContent=v45RandomFact();
      document.getElementById('screen-vs').append(note);
    }
    const curtain=document.getElementById('v45LoadScreen');
    if(curtain){
      const fact=curtain.querySelector('#v45LoadFact');if(fact)fact.textContent=v45RandomFact();
      const vital=[v28StageArt[0],V41_IMG[8]].filter(Boolean);
      const decoded=Promise.all(vital.map(img=>img.decode?img.decode().catch(()=>{}):Promise.resolve()));
      const timeout=new Promise(resolve=>setTimeout(resolve,2400));
      Promise.race([decoded,timeout]).then(()=>{
        requestAnimationFrame(()=>{curtain.classList.add('finished');
          setTimeout(()=>curtain.remove(),950);
        });
      });
    }
    const prevGoScreen=goScreen;
    goScreen=function(screen,opts){
      const result=prevGoScreen(screen,opts);
      if(screen==='vs'){
        const note=document.getElementById('v45VsFact');if(note)note.textContent=v45RandomFact();
      }
      if(screen==='mode'){
        const progress=document.querySelector('#modeStoryCard .v45StoryTagline');
        if(progress){
          const count=progress.querySelector('span');if(count)count.textContent=v41Save.progress+' / '+V41_FIGHTS.length+' VICTORIAS';
          const bar=progress.querySelector('.v45StoryProgress span');if(bar)bar.style.width=(100*v41Save.progress/Math.max(1,V41_FIGHTS.length))+'%';
        }
      }
      return result;
    };
  }
  function v45PolishCopy(){
    const creditSub=document.querySelector('#screen-credits .topRight .screenSub');
    if(creditSub)creditSub.textContent='ANIME RIFT · EDICIÓN RENACIMIENTO';
    const project=document.querySelector('#screen-credits .collCard p');
    if(project)project.textContent='Edición 47 · 118 luchadores · 22 escenarios pintados · 29 capítulos de la saga de Kaien. Físicas de plataformas móviles, maestría individual y controles de teclado o pantalla. Todo funciona sin conexión.';
    const creditsTitle=document.querySelector('#screen-credits .collCard h3');
    if(creditsTitle)creditsTitle.textContent='ANIME RIFT — CRÓNICAS DE LA GRIETA';
    const rosterAction=document.querySelector('#mainCmdRail [data-nav="char"]');
    if(rosterAction)rosterAction.dataset.desc='118 luchadores. Busca el tuyo, mira sus habilidades y aprende sus movimientos.';
    const collectionAction=document.querySelector('#mainCmdRail [data-nav="collection"]');
    if(collectionAction)collectionAction.dataset.desc='Maestría, retratos, títulos y los recuerdos de tus duelos.';
    const guide=document.querySelector('#screen-credits .collCard:nth-child(3) p');
    if(guide)guide.textContent='Joystick izquierdo para moverte y apuntar; hacia arriba salta y permite el doble salto. Botones derechos: golpe, bloqueo, dash, dos técnicas y definitiva. Puedes ajustar tamaño, ubicación y sensibilidad en Controles.';
  }
  function v45Boot(){
    document.body.classList.add('v45');
    v45BuildTitle();v45BuildMode();v45BuildChapters();
    v45BuildLoading();
    v45PolishCopy();
    renderConfigTab();renderCollectionTab();renderProfileScreen();
    window.v45Debug=()=>({version:'045',stages:stages.length,uniqueMaps:WORLD_SEEDS.map(x=>x.name),
      mapImagesReady:v28StageArt.slice(12).filter(x=>x.naturalWidth>0).length,
      roster:roster.length,storyChapters:V41_CHAPTERS.length,oldSavesPreserved:true,
      masteryCards:document.querySelectorAll('.masteryCollectTile').length,
      menuCards:document.querySelectorAll('#screen-mode .modeCard').length,
      responsive:matchMedia('(max-width:850px)').matches,storyRoute:V41_CHAPTERS.map(c=>c.stage)});
    window.addEventListener('resize',()=>{if(curScreen==='stage')v45RefreshStage()},{passive:true});
  }
  window.v45Boot=v45Boot;
})();

/* ANIME RIFT 046 — world mechanics and illustrated interface, installed after V45.
   Existing roster, Story save shape, combat commands and unlocks are untouched. */
(() => {
  'use strict';
  const V46_AURA_ART=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
  const V46_NEW_MAP_ART=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
  const V46_THEME_PLATFORM_ART=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
  const V46_NEW_PLATFORM_ART=["[asset redacted]","[asset redacted]","[asset redacted]","[asset redacted]"];
  const V46_NEW_FIRST=22;
  const V46_FIRST=12;
  const V46_ORIGINAL_THEMES=[
    {kind:'steel',tone:'#83f0f9',sub:'#e1a4f8',name:'Pasarelas del distrito neón',move:{}},
    {kind:'roof',tone:'#ffcecf',sub:'#a3c4df',name:'Balcones del santuario Sakura',move:{}},
    {kind:'shadow',tone:'#cfb4ff',sub:'#85eaf4',name:'Restos del Vacío',move:{}},
    {kind:'marble',tone:'#f2dfb0',sub:'#8bd8b8',name:'Pérgolas de Lugunica',move:{}}
  ];
  const V46_THEMES=[
    {kind:'steel',tone:'#ed8bba',sub:'#6e83ae',name:'Rieles de la estación',event:'SELLOS EN SHIBUYA',danger:'seal',
      plat:[[145,478,240],[455,404,225],[738,335,210],[1000,443,245],[1330,371,230],[1608,293,190],[1890,415,238],[2184,349,252],[2500,472,240],[2812,389,240],[3120,303,225]],move:{2:[82,25,.65],4:[74,36,.50],6:[95,38,.53],8:[69,34,.58],10:[85,23,.66]}},
    {kind:'wood',tone:'#f9c58c',sub:'#8be3d9',name:'Muelles y mareas',event:'MAREA DEL REY MARINO',danger:'tide',
      plat:[[110,481,274],[440,416,240],[734,354,202],[1005,468,271],[1345,405,248],[1654,317,220],[1948,444,284],[2327,362,258],[2672,457,288],[3050,359,243]],move:{1:[52,21,.45],3:[78,40,.39],5:[112,32,.52],7:[80,43,.47],9:[118,36,.43]}},
    {kind:'roof',tone:'#eab7db',sub:'#cfa5d9',name:'Tejados entre glicinas',event:'EL BOSQUE DESPIERTA',danger:'petal',
      plat:[[115,492,235],[385,426,205],[650,359,245],[965,429,248],[1270,362,234],[1545,278,222],[1870,381,290],[2235,461,244],[2548,389,247],[2852,320,223],[3170,438,245]],move:{2:[70,29,.43],4:[91,30,.48],6:[64,40,.40],8:[96,27,.55],10:[81,23,.43]}},
    {kind:'ceramic',tone:'#d7eaf2',sub:'#83bada',name:'Pasillos del Seireitei',event:'PULSO DE REIATSU',danger:'soul',
      plat:[[126,479,300],[488,395,263],[820,323,218],[1098,463,314],[1500,391,260],[1821,309,245],[2138,411,285],[2479,339,241],[2815,442,278],[3150,352,230]],move:{2:[86,29,.51],4:[75,38,.46],6:[93,33,.52],8:[70,42,.43]}},
    {kind:'marble',tone:'#fbe0ad',sub:'#c6b5fd',name:'Columnas sobre las nubes',event:'GRAVEDAD CAPRICHOSA',danger:'gravity',
      plat:[[150,485,248],[447,408,200],[689,331,212],[981,456,262],[1345,375,219],[1641,291,226],[1974,417,251],[2285,334,212],[2574,456,256],[2869,369,221],[3181,307,202]],move:{1:[60,29,.48],3:[119,44,.45],5:[99,40,.53],7:[82,45,.41],9:[108,34,.50]}},
    {kind:'shadow',tone:'#c6a5f7',sub:'#837df2',name:'Escaleras de las sombras',event:'EL MONARCA RESPONDE',danger:'shadow',
      plat:[[117,484,247],[442,394,200],[699,318,224],[985,452,249],[1293,366,240],[1643,280,203],[1921,415,286],[2280,333,226],[2592,457,249],[2907,373,223],[3178,288,200]],move:{2:[92,42,.56],4:[110,27,.45],6:[80,47,.54],8:[107,37,.51],10:[76,42,.48]}},
    {kind:'ruin',tone:'#e6dcb8',sub:'#8bc2b4',name:'Arcos de una era olvidada',event:'ECO DE MAGIA ANTIGUA',danger:'rune',
      plat:[[135,486,277],[490,422,238],[781,342,208],[1035,467,280],[1410,391,237],[1747,310,219],[2047,416,295],[2409,330,240],[2718,462,245],[3021,372,245]],move:{2:[67,22,.32],4:[73,28,.36],6:[92,35,.43],8:[72,29,.41]}},
    {kind:'roof',tone:'#f4b88f',sub:'#88bdce',name:'Cornisas de la aldea',event:'LLUVIA DE KUNAI',danger:'shuriken',
      plat:[[120,479,251],[421,407,246],[736,337,223],[1020,463,260],[1366,380,222],[1660,298,206],[1945,416,285],[2310,352,250],[2650,462,269],[2998,379,223],[3260,313,189]],move:{2:[84,34,.53],4:[77,28,.49],6:[91,35,.47],8:[70,35,.57],10:[81,27,.46]}},
    {kind:'basalt',tone:'#ffb377',sub:'#ec6653',name:'Basalto del dragón',event:'ALIENTO DEL BARRANCO',danger:'lava',
      plat:[[143,496,247],[459,426,218],[712,345,227],[1006,455,253],[1326,368,237],[1652,294,222],[1938,425,259],[2272,345,239],[2613,467,240],[2901,374,241],[3224,302,208]],move:{2:[84,44,.42],4:[101,44,.48],6:[86,51,.53],8:[109,30,.44],10:[89,40,.48]}},
    {kind:'steel',tone:'#a4e7f8',sub:'#f8c37b',name:'Ascensores del campus',event:'SIMULACRO DE IMPACTO',danger:'drone',
      plat:[[105,474,295],[465,394,268],[800,317,208],[1096,460,300],[1468,379,249],[1801,297,205],[2088,416,264],[2425,332,240],[2705,468,297],[3067,382,224]],move:{1:[68,22,.58],3:[110,39,.51],5:[70,49,.48],7:[98,42,.61],9:[97,30,.56]}},
    {kind:'marble',tone:'#d6c3ff',sub:'#f4cf8c',name:'Bibliotecas al filo del cielo',event:'LAS PÁGINAS PROHIBIDAS',danger:'rune',
      plat:[[88,506,234],[341,431,234],[614,354,220],[870,433,240],[1054,507,192],[699,285,210]],move:{1:[51,15,.43],3:[58,21,.49],4:[46,17,.41],6:[62,19,.43]}},
    {kind:'steel',tone:'#91e7f4',sub:'#d8a5f9',name:'Elevadores del último tren',event:'DESCARGA EN LOS RIELES',danger:'drone',
      plat:[[101,506,223],[354,427,219],[619,355,225],[870,434,225],[1049,506,206],[681,286,205]],move:{1:[45,15,.55],2:[54,20,.52],4:[44,14,.49],6:[56,21,.53]}},
    {kind:'wood',tone:'#bcf0b3',sub:'#ffdf93',name:'Raíces entre luciérnagas',event:'NOCHE DE ESPORAS',danger:'petal',
      plat:[[97,509,231],[348,435,227],[606,356,216],[864,428,221],[1057,502,201],[670,288,205]],move:{1:[44,11,.39],3:[52,15,.43],4:[40,13,.36],6:[50,17,.40]}},
    {kind:'ruin',tone:'#f9cc8c',sub:'#8ed8d9',name:'Altar de la corona oscura',event:'EL ECLIPSE SE CIERRA',danger:'gravity',
      plat:[[91,505,240],[359,431,211],[609,349,229],[866,421,233],[1047,498,214],[666,274,217]],move:{2:[54,17,.38],3:[62,20,.42],4:[44,13,.36],6:[60,18,.40]}}
  ];
  const V46_NEW_STAGES=[
    {name:'Biblioteca de las Nubes',tag:'ARCHIVOS DE UN CIELO ROTO',color:'#d6c3ff',desc:'Libros que flotan entre cúpulas de mármol. Las terrazas se deslizan entre rayos y nubes; no mires abajo.'},
    {name:'Estación del Último Tren',tag:'ANDENES BAJO LA TORMENTA',color:'#91e7f4',desc:'Un tren atraviesa la lluvia violeta. Ascensores hidráulicos y descargas convierten el andén en una pelea contra el reloj.'},
    {name:'Gremio de las Luciérnagas',tag:'RAÍCES QUE RESPIRAN',color:'#bcf0b3',desc:'El bosque se tragó los templos. Sus puentes de raíces llevan a lugares distintos cuando la luz de las luciérnagas cambia.'},
    {name:'Desierto del Eclipse',tag:'EL SOL DEJÓ DE MIRAR',color:'#f9cc8c',desc:'El eclipse oscureció la arena imperial. Los fragmentos del altar flotan mientras las runas vuelven a encenderse.'}
  ];
  const V46_NEW_PLATFORM_IMAGES=V46_NEW_PLATFORM_ART.map(src=>{
    const img=new Image();img.decoding='async';
    // A low-quality phone may paint the fallback before the WebP finishes
    // decoding. Invalidate that cached frame as soon as the illustration lands.
    img.onload=()=>{v46LedgeCache.clear();};
    img.src=src;return img;
  });
  const V46_THEME_PLATFORM_IMAGES=V46_THEME_PLATFORM_ART.map(src=>{
    const img=new Image();img.decoding='async';img.onload=()=>v46LedgeCache.clear();img.src=src;return img;
  });
  // The eight older painted arenas had stationary platforms baked into their
  // backdrops. Their cleaned paintings already ship inside the game; use those
  // paintings, independent collisions and eight entirely different bridges.
  const V46_LEGACY_THEMES=[
    {kind:'ruin',tone:'#f1b98d',sub:'#8fbaab',name:'Andamios de la muralla',event:'PASOS DEL COLOSO',danger:'rune',
      plat:[[95,509,244],[354,438,205],[613,359,220],[849,432,208],[1041,502,194],[691,288,207]],move:{1:[45,10,.54],3:[65,22,.44],4:[54,15,.51],6:[48,18,.43]}},
    {kind:'wood',tone:'#ffc686',sub:'#8cebe9',name:'Cubiertas de los corsarios',event:'OLEADA FANTASMA',danger:'tide',
      plat:[[85,501,248],[337,435,231],[610,365,228],[870,437,233],[1054,502,190],[677,297,201]],move:{2:[48,14,.38],3:[64,21,.39],5:[42,12,.42],6:[61,22,.36]}},
    {kind:'roof',tone:'#ffabbf',sub:'#b2a0ec',name:'Ramas bajo la luna',event:'HOJAS QUE CORTAN',danger:'petal',
      plat:[[87,505,242],[347,436,226],[611,361,225],[868,437,213],[1053,505,183],[679,294,211]],move:{1:[51,13,.49],2:[48,15,.47],4:[45,15,.45],6:[53,18,.44]}},
    {kind:'ceramic',tone:'#bd90fb',sub:'#ffbada',name:'Claustros malditos',event:'SELLO ERRANTE',danger:'seal',
      plat:[[95,511,230],[357,433,222],[603,352,225],[860,435,239],[1070,508,179],[660,286,218]],move:{1:[39,16,.57],3:[51,17,.54],4:[40,13,.56],6:[45,20,.50]}},
    {kind:'ice',tone:'#b4f5ff',sub:'#d8caff',name:'Puentes de escarcha',event:'ALUD DE CRISTALES',danger:'soul',
      plat:[[87,508,238],[349,439,228],[609,364,226],[882,433,213],[1030,507,184],[671,296,209]],move:{2:[49,12,.47],3:[44,17,.46],5:[45,14,.43],6:[49,16,.48]}},
    {kind:'basalt',tone:'#ffae80',sub:'#f86b5d',name:'Riscos de lava',event:'CORAZÓN DEL MAGMA',danger:'lava',
      plat:[[93,513,231],[350,442,222],[606,362,215],[862,439,218],[1053,505,197],[667,292,200]],move:{1:[44,16,.41],2:[42,17,.45],4:[48,18,.46],6:[50,20,.42]}},
    {kind:'marble',tone:'#ffe6b4',sub:'#b9adf7',name:'Terrazas del firmamento',event:'LLUVIA DE ESTRELLAS',danger:'gravity',
      plat:[[94,503,236],[353,431,225],[614,351,214],[869,435,225],[1050,500,205],[675,283,211]],move:{1:[43,15,.41],3:[63,16,.42],4:[39,12,.44],6:[61,16,.40]}},
    {kind:'clock',tone:'#ffe7a4',sub:'#8dd2ed',name:'Engranajes suspendidos',event:'AGUJAS DEL DESTINO',danger:'drone',
      plat:[[91,506,245],[351,433,218],[610,356,230],[873,436,232],[1030,508,188],[674,286,212]],move:{2:[50,18,.55],3:[56,18,.59],5:[46,15,.48],6:[50,17,.57]}}
  ];
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  const noise=n=>{const t=Math.sin(n*97.37+17.53)*43758.1;return t-Math.floor(t)};
  const themeFor=sid=>sid<4?V46_ORIGINAL_THEMES[sid]:sid>=V46_FIRST?
    V46_THEMES[sid-V46_FIRST]:V46_LEGACY_THEMES[sid-4];
  const motionFor=(sid,index)=>themeFor(sid)?.move[index]||null;
  function v46AddWorlds(){
    V46_NEW_STAGES.forEach((info,i)=>{
      const sid=V46_NEW_FIRST+i;if(stages[sid])return;
      const initial=[[0,593,1280]];
      stages.push({name:info.name,c0:'#11172a',c1:'#5a537c',trim:info.color,
        tags:[info.tag,'6 PUENTES ILUSTRADOS · MÓVILES'],desc:info.desc,plats:initial});
      v28BasePlats.push(initial.map(p=>p.slice()));
      v28PlatformDelta.push(initial.map(()=>({dx:0,dy:0})));
      v28Motions.push({});scenery.push(null);sceneryUsage.push(0);
      const image=new Image();image.decoding='async';image.src=V46_NEW_MAP_ART[i];
      image.onload=()=>{
        // Stage thumbnails are painted once by the original selector. If an
        // image decodes after boot, refresh its actual existing canvas; do not
        // leave a permanent gradient placeholder in the level carousel.
        const thumb=document.getElementById('stageThumbs')?.children[sid]?.querySelector('canvas');
        if(thumb)renderStageSnapshot(thumb,sid);
        if(curScreen==='stage')renderStageScreen();
      };
      v28StageArt.push(image);
    });
  }
  function v46InstallWorlds(){
    [...V46_LEGACY_THEMES,...V46_THEMES].forEach((info,i)=>{
      const sid=4+i,st=stages[sid];if(!st)return;
      const singleScreen=sid<V46_FIRST||sid>=V46_NEW_FIRST;
      const slabs=[singleScreen?[0,593,1280]:[72,570,3456],...info.plat.map(p=>p.slice())];
      st.plats=slabs;st.tags=[info.name.toUpperCase(),`${info.plat.length} NIVELES · MÓVILES REALES`];
      v28BasePlats[sid]=slabs.map(p=>p.slice());
      v28PlatformDelta[sid]=slabs.map(()=>({dx:0,dy:0}));
      v28Motions[sid]=Object.fromEntries(Object.entries(info.move).map(([id,data])=>[id,data.slice()]));
      if(typeof V37_STAGE_EVENTS!=='undefined')V37_STAGE_EVENTS[sid]=[info.event,`${info.name.toUpperCase()} · ANOMALÍA`];
    });
  }
  // For the eight painted biomes, use hand-detailed architecture cut *from
  // their own original paintings*. An image crop is clipped to a true ledge
  // silhouette; its coordinates follow the moving collision rectangle.
  function v46PaintNativeLedge(ctx,sid,index,x,y,w,info){
    const map=sid-4,source=v35OriginalArenas[map];
    const crop=V35_FLOATING_PLATFORM_CROPS[map]?.[(index-1)%5];
    const outline=V34_PLATFORM_OUTLINE[map];
    if(!source?.naturalWidth||!crop||!outline)return false;
    const [sx,sy,sw,sh]=crop, h=clamp(w*sh/sw,40,98);
    const ty=y-h*outline[1]+1;
    ctx.save();ctx.shadowColor='#070c1cca';ctx.shadowBlur=cfg.quality==='low'?0:10;ctx.shadowOffsetY=8;
    ctx.beginPath();
    for(let k=0;k<outline.length;k+=2){
      const px=x+w*outline[k],py=ty+h*outline[k+1];
      if(k===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();ctx.clip();
    ctx.imageSmoothingEnabled=true;ctx.drawImage(source,sx,sy,sw,sh,x,ty,w,h);
    ctx.restore();
    ctx.save();ctx.strokeStyle=info.tone+'a8';ctx.lineWidth=2;ctx.beginPath();
    ctx.moveTo(x+w*.04,y+.5);ctx.lineTo(x+w*.96,y+.5);ctx.stroke();
    // Material-specific details that belong to the architecture, not a neon
    // rectangle: chains, foliage, icicles, coals, or rotating clock gears.
    if(info.kind==='ice'){
      ctx.fillStyle='#bbf7ffbc';
      for(let j=22;j<w-10;j+=37){ctx.beginPath();ctx.moveTo(x+j,y+23);
        ctx.lineTo(x+j+6,y+41+(j%13));ctx.lineTo(x+j+13,y+23);ctx.fill();}
    }else if(info.kind==='basalt'){
      for(let j=22;j<w-5;j+=28){ctx.fillStyle='#fb6b32';ctx.globalAlpha=.4+.25*Math.sin(j+performance.now()*.004);
        ctx.fillRect(x+j,y+30,7,3);}ctx.globalAlpha=1;
    }else if(info.kind==='clock'){
      ctx.strokeStyle='#ffd69aaf';ctx.lineWidth=2;
      for(const ratio of [.28,.71]){ctx.beginPath();ctx.arc(x+w*ratio,y+34,13,0,Math.PI*2);ctx.stroke();
        for(let k=0;k<8;k++){const a=k*Math.PI/4+performance.now()*.00012;
          ctx.beginPath();ctx.moveTo(x+w*ratio+9*Math.cos(a),y+34+9*Math.sin(a));
          ctx.lineTo(x+w*ratio+14*Math.cos(a),y+34+14*Math.sin(a));ctx.stroke();}}
    }else if(info.kind==='ruin'||info.kind==='roof'){
      ctx.strokeStyle=info.sub+'a0';ctx.lineWidth=2;
      for(let j=27;j<w-10;j+=55){ctx.beginPath();ctx.moveTo(x+j,y+27);
        ctx.bezierCurveTo(x+j+6,y+43,x+j-12,y+61,x+j+9,y+69);ctx.stroke();}
    }else if(info.kind==='wood'){
      ctx.strokeStyle='#e7c99dbe';ctx.lineWidth=2;
      for(const ratio of [.14,.84]){ctx.beginPath();ctx.moveTo(x+w*ratio,y+29);
        ctx.quadraticCurveTo(x+w*(ratio+.05),y+55,x+w*ratio,y+67);ctx.stroke();}
    }
    ctx.restore();return true;
  }
  function v46PaintNewWorldLedge(ctx,sid,index,x,y,w,info){
    const map=sid-V46_NEW_FIRST,source=V46_NEW_PLATFORM_IMAGES[map];
    if(!source?.naturalWidth)return false;
    const h=w*source.naturalHeight/source.naturalWidth;
    // Per-illustration top-surface scan: the upper silhouettes contain
    // balustrades, whereas the actual walkable pavement lies lower.
    const anchor=[.24,.27,.35,.28][map];
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.shadowColor='#020913b8';ctx.shadowBlur=cfg.quality==='low'?0:10;ctx.shadowOffsetY=7;
    // Top landing strip of the hand-painted cutout is placed exactly at y.
    ctx.drawImage(source,x,y-h*anchor,w,h);
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle=info.tone+'a8';ctx.lineWidth=1.7;ctx.beginPath();
    ctx.moveTo(x+w*.12,y+1);ctx.lineTo(x+w*.88,y+1);ctx.stroke();
    ctx.restore();return true;
  }
  function v46PaintThemeLedge(ctx,sid,index,x,y,w,info){
    const map=sid-V46_FIRST,source=V46_THEME_PLATFORM_IMAGES[map];
    if(!source?.naturalWidth)return false;
    const h=w*source.naturalHeight/source.naturalWidth;
    const anchor=[.42,.47,.64,.55,.46,.42,.42,.43,.34,.42][map];
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.shadowColor='#050716ad';ctx.shadowBlur=cfg.quality==='low'?0:9;ctx.shadowOffsetY=5;
    ctx.drawImage(source,x,y-h*anchor,w,h);
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;ctx.strokeStyle=info.tone+'9a';ctx.lineWidth=1.3;
    ctx.beginPath();ctx.moveTo(x+w*.17,y+.5);ctx.lineTo(x+w*.83,y+.5);ctx.stroke();
    ctx.restore();return true;
  }
  function v46PaintOriginalLedge(ctx,sid,x,y,w,info){
    // The opening four worlds shipped with plain neon slabs, despite having
    // beautiful painted landscapes. Borrow the corresponding illustrated
    // architecture from the world-specific bridge atlas, never a flat bar.
    const artIndex=[0,2,5,6][sid];
    const source=V46_THEME_PLATFORM_IMAGES[artIndex];if(!source?.naturalWidth)return false;
    const anchor=[.42,.64,.42,.42][sid],h=w*source.naturalHeight/source.naturalWidth;
    ctx.save();ctx.imageSmoothingEnabled=true;
    ctx.shadowColor='#030a1a99';ctx.shadowBlur=cfg.quality==='low'?0:8;ctx.shadowOffsetY=6;
    ctx.drawImage(source,x,y-h*anchor,w,h);
    ctx.shadowBlur=0;ctx.shadowOffsetY=0;
    ctx.strokeStyle=info.tone+'ab';ctx.lineWidth=1.5;
    ctx.beginPath();ctx.moveTo(x+w*.14,y+.5);ctx.lineTo(x+w*.86,y+.5);ctx.stroke();
    ctx.restore();return true;
  }
  // Platform art is synchronized to the actual collision rectangle supplied by
  // v28WorldMotion or storyPlats, never animated independently in CSS.
  function v46PaintLedgeDetail(ctx,sid,index,x,y,width,ground=false,story=false){
    const info=themeFor(sid);if(!info)return;
    const {kind,tone,sub}=info,w=Math.max(12,width),bottom=570;
    if(sid<4&&!ground&&v46PaintOriginalLedge(ctx,sid,x,y,w,info))return;
    if(sid<V46_FIRST&&!ground&&v46PaintNativeLedge(ctx,sid,index,x,y,w,info))return;
    if(sid>=V46_FIRST&&sid<V46_NEW_FIRST&&!ground&&v46PaintThemeLedge(ctx,sid,index,x,y,w,info))return;
    if(sid>=V46_NEW_FIRST&&!ground&&v46PaintNewWorldLedge(ctx,sid,index,x,y,w,info))return;
    ctx.save();
    if(ground){ctx.fillStyle=kind==='basalt'?'#b1513d99':'#21334896';ctx.fillRect(x,y,w,7);
      ctx.fillStyle=tone+'a8';ctx.fillRect(x,y,w,2);ctx.restore();return;}
    const wood=kind==='wood'||kind==='roof',stone=['ruin','marble','ceramic','basalt','ice'].includes(kind);
    const depth=kind==='basalt'?35:wood?30:stone?33:27;
    const base=kind==='basalt'?'#2a2029':kind==='shadow'?'#1e1b37':kind==='marble'?'#c2aa8c':
      kind==='ruin'?'#615b50':kind==='ceramic'?'#6e8594':kind==='ice'?'#39768e':
      kind==='clock'?'#735d45':wood?'#624454':'#425a6c';
    const accent=kind==='basalt'?'#eb6d45':kind==='shadow'?'#a074df':kind==='ruin'?'#9cb293':tone;
    const grad=ctx.createLinearGradient(0,y,0,y+depth);
    grad.addColorStop(0,base);grad.addColorStop(.4,base);grad.addColorStop(1,'#111729');
    // Tapered underbody with physical depth, visible crossbeams and unique trim.
    ctx.fillStyle=grad;ctx.beginPath();ctx.moveTo(x+9,y);ctx.lineTo(x+w-9,y);
    ctx.lineTo(x+w,y+8);ctx.lineTo(x+w-12,y+depth);
    if(kind==='ruin'||kind==='basalt'){
      for(let px=x+w-20;px>x+13;px-=25){ctx.lineTo(px,y+depth+(noise(px+sid*13)-.5)*10);}
    }else{ctx.lineTo(x+15,y+depth);}
    ctx.lineTo(x,y+8);ctx.closePath();ctx.fill();
    // Readable landing strip, matching the collision top y exactly.
    ctx.fillStyle=kind==='basalt'?'#75504b':kind==='ruin'?'#a7a498':kind==='marble'?'#ecdcbe':
      kind==='ice'?'#d3f5fc':kind==='clock'?'#e8d3a0':kind==='ceramic'?'#b9d2d6':wood?'#bd8d78':'#91a9b4';
    ctx.beginPath();ctx.moveTo(x+4,y);ctx.lineTo(x+w-4,y);ctx.lineTo(x+w-9,y+7);
    ctx.lineTo(x+9,y+7);ctx.closePath();ctx.fill();
    ctx.fillStyle=accent;ctx.globalAlpha=.77;ctx.fillRect(x+14,y-2,w-28,2);ctx.globalAlpha=1;
    if(kind==='roof'){
      ctx.strokeStyle='#e6b7ab';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+8,y+3);
      ctx.quadraticCurveTo(x+w*.5,y-8,x+w-8,y+3);ctx.stroke();
      for(let t=22;t<w-10;t+=24){ctx.fillStyle=tone+'4f';ctx.fillRect(x+t,y+10,14,9);}
    }else if(kind==='wood'){
      for(let t=22;t<w-8;t+=26){ctx.strokeStyle='#38242b';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(x+t,y+7);ctx.lineTo(x+t-3,y+depth-3);ctx.stroke();}
      ctx.strokeStyle='#d4bc9c';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+12,y+depth-8);
      ctx.lineTo(x+w-12,y+depth-8);ctx.stroke();
    }else if(kind==='marble'||kind==='ceramic'){
      ctx.strokeStyle=kind==='marble'?'#e7d4ad':'#e0edf6';ctx.lineWidth=3;
      for(let t=12;t<w-8;t+=40){ctx.strokeRect(x+t,y+10,25,11);}
      ctx.fillStyle=kind==='marble'?'#dec6a1':'#91b0bb';ctx.fillRect(x+12,y+depth-7,w-24,3);
    }else if(kind==='ice'){
      ctx.fillStyle='#7ed5ec75';ctx.fillRect(x+9,y+8,w-18,depth-11);
      for(let t=28;t<w-12;t+=38){ctx.strokeStyle='#e1faffaa';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(x+t,y+6);ctx.lineTo(x+t-11,y+20);ctx.lineTo(x+t+6,y+depth-5);ctx.stroke();}
    }else if(kind==='clock'){
      ctx.fillStyle='#bca4758c';ctx.fillRect(x+10,y+12,w-20,6);
      for(let t=23;t<w-10;t+=43){ctx.strokeStyle='#fff1c599';ctx.lineWidth=2;ctx.beginPath();
        ctx.arc(x+t,y+18,9,0,Math.PI*2);ctx.stroke();
        ctx.fillStyle='#8dd2ed';ctx.fillRect(x+t-2,y+15,4,6);}
    }else if(kind==='shadow'){
      for(let t=23;t<w-12;t+=39){ctx.strokeStyle='#9d78dd';ctx.lineWidth=1.5;ctx.beginPath();
        ctx.moveTo(x+t,y+10);ctx.lineTo(x+t+11,y+18);ctx.lineTo(x+t+23,y+10);ctx.stroke();}
      ctx.fillStyle='#6c56a4';ctx.fillRect(x+9,y+depth-7,w-18,2);
    }else if(kind==='basalt'){
      for(let t=13;t<w-10;t+=37){ctx.strokeStyle='#ff8547';ctx.lineWidth=1.7;ctx.beginPath();
        ctx.moveTo(x+t,y+11);ctx.lineTo(x+t+10,y+20);ctx.lineTo(x+t+1,y+depth-4);ctx.stroke();}
    }else if(kind==='ruin'){
      for(let t=30;t<w-15;t+=44){ctx.strokeStyle='#2e4439';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(x+t,y+7);ctx.lineTo(x+t-6,y+depth-3);ctx.stroke();}
      ctx.fillStyle='#6b976f';ctx.fillRect(x+12,y+4,w*.3,3);
    }else{
      for(let t=22;t<w-10;t+=34){ctx.strokeStyle='#152436';ctx.lineWidth=2;ctx.beginPath();
        ctx.moveTo(x+t,y+7);ctx.lineTo(x+t+10,y+depth-4);ctx.stroke();
        ctx.fillStyle=sub;ctx.fillRect(x+t+10,y+12,5,4);}
      ctx.fillStyle=sub+'d4';ctx.fillRect(x+9,y+depth-8,w-18,3);
    }
    // Suspension, rails and columns are scenery attached to real moving ledges.
    const moving=story?(index%2===0):!!motionFor(sid,index);
    if(moving){
      ctx.strokeStyle=sub+'c0';ctx.lineWidth=2;
      for(const ratio of [.17,.83]){
        const cx=x+w*ratio;ctx.beginPath();ctx.moveTo(cx,y+depth);
        const linkY=kind==='wood'||kind==='roof'?Math.max(y+48,Math.min(bottom,y+82)):Math.min(bottom,y+60);
        ctx.quadraticCurveTo(cx+7,y+depth+12,cx,linkY);ctx.stroke();
        ctx.fillStyle=tone;ctx.fillRect(cx-3,linkY-3,6,6);
      }
      ctx.fillStyle=sub;ctx.globalAlpha=.6+.3*Math.sin(performance.now()*.005+index);
      ctx.fillRect(x+w*.5-18,y+depth-6,36,3);ctx.globalAlpha=1;
    }else if((index%3)===0&&y<490){
      ctx.strokeStyle='#56597470';ctx.lineWidth=6;ctx.beginPath();
      ctx.moveTo(x+22,y+depth);ctx.lineTo(x+32,Math.min(570,y+depth+82));
      ctx.moveTo(x+w-22,y+depth);ctx.lineTo(x+w-32,Math.min(570,y+depth+82));ctx.stroke();
    }
    ctx.restore();
  }
  // In low-quality mobile mode prepaint the detailed structures just once
  // per world and width. Each frame then needs a single blit at the moving
  // collision coordinate instead of hundreds of paths and shadows.
  const v46LedgeCache=new Map();let v46CacheWorld=-1;
  function v46PaintLedge(ctx,sid,index,x,y,w,ground=false,story=false){
    const illustrated=sid>=V46_NEW_FIRST?V46_NEW_PLATFORM_IMAGES[sid-V46_NEW_FIRST]?.naturalWidth:
      sid>=V46_FIRST?V46_THEME_PLATFORM_IMAGES[sid-V46_FIRST]?.naturalWidth:false;
    if(cfg.quality!=='low'||sid<V46_FIRST||ground||illustrated)
      return v46PaintLedgeDetail(ctx,sid,index,x,y,w,ground,story);
    if(v46CacheWorld!==sid){v46LedgeCache.clear();v46CacheWorld=sid;}
    const key=`${index}:${Math.round(w)}:${story?1:0}`;
    let image=v46LedgeCache.get(key);
    if(!image){
      const padY=Math.ceil(Math.min(240,w*.65))+15;
      const cv=document.createElement('canvas');cv.width=Math.ceil(w)+10;cv.height=padY+125;
      const cc=cv.getContext('2d');
      v46PaintLedgeDetail(cc,sid,index,5,padY,w,false,story);
      image=cv;v46LedgeCache.set(key,image);
    }
    ctx.drawImage(image,x-5,y-(Math.ceil(Math.min(240,w*.65))+15));
  }
  const oldWorldPainter=v34DrawPaintedPlatform;
  const v46OldClassicLedge=v281DrawLedge;
  v281DrawLedge=function(index,x,y,w,left,right,t){
    if(stage<4)return v46PaintLedge(c,stage,index,x,y,w,index===0,true);
    return v46OldClassicLedge(index,x,y,w,left,right,t);
  };
  v34DrawPaintedPlatform=function(index,x,y,w){
    if(stage<4)return oldWorldPainter(index,x,y,w);
    v46PaintLedge(c,stage,index,x,y,w,index===0);
  };
  // V38 chose the *original* background with baked-in bridges and suppressed
  // drawn platforms. Render the already bundled clean background for 4–11,
  // then paint each moving physical ledge at the same coordinates as its hitbox.
  const oldArenaDraw=drawArena;
  drawArena=function(t){
    if(stage>=V46_NEW_FIRST){
      const bg=v28StageArt[stage];
      if(bg?.naturalWidth){c.save();c.imageSmoothingEnabled=true;c.drawImage(bg,0,0,1280,720);c.restore();}
      else{const g=c.createLinearGradient(0,0,0,720);g.addColorStop(0,stages[stage].c1);g.addColorStop(1,stages[stage].c0);c.fillStyle=g;c.fillRect(0,0,1280,720);}
      v37SceneFrames++;v37EventScheduler(t);v37DrawAmbientFx(t);return;
    }
    const img=stage>=4&&stage<V46_FIRST?v28StageArt[stage]:null;
    if(!img?.naturalWidth)return oldArenaDraw(t);
    c.save();c.imageSmoothingEnabled=true;c.drawImage(img,0,0,1280,720);c.restore();
    v37SceneFrames++;v37EventScheduler(t);v37DrawAmbientFx(t);
  };
  const oldPlatformDraw=drawPlatforms;
  drawPlatforms=function(){
    if(stage>=V46_FIRST)return oldPlatformDraw();
    const s=stages[stage],t=performance.now()/1000;
    for(let i=stage<4?0:1;i<s.plats.length;i++)if(v28PlatformOn(i,t)){
      const [x,y,w]=s.plats[i];v46PaintLedge(c,stage,i,x,y,w,i===0);
    }
  };
  const v46OldDraw=draw;
  draw=function(now){
    if(stage>=V46_NEW_FIRST){
      camX=640;camY=360;camZoom=1;
      for(const fighter of [p,e])if(fighter){
        if(fighter.x<18){fighter.x=18;fighter.vx=Math.max(0,fighter.vx);}
        if(fighter.x>1262){fighter.x=1262;fighter.vx=Math.min(0,fighter.vx);}
      }
    }
    return v46OldDraw(now);
  };
  // Each chapter arena has its own route but always offers reachable steps.
  const V46_STORY_ROUTES=[
    [[105,488,210],[320,420,200],[530,354,197],[756,432,206],[965,365,193],[1080,487,176],[585,283,162]],
    [[85,491,225],[305,425,208],[510,367,205],[735,431,228],[960,354,200],[1083,487,170],[584,290,174]],
    [[112,477,197],[306,405,195],[502,337,208],[735,424,215],[952,354,206],[1073,477,188],[566,272,172]],
    [[92,482,237],[322,411,190],[510,345,223],[750,429,198],[952,355,203],[1077,477,179],[573,278,181]],
    [[108,487,205],[316,411,206],[517,344,187],[734,420,219],[949,357,194],[1071,486,186],[570,282,190]],
    [[94,478,219],[310,404,190],[498,334,206],[722,411,217],[956,350,202],[1069,475,189],[560,266,183]],
    [[108,491,223],[326,422,208],[520,360,202],[757,434,209],[960,362,211],[1080,486,183],[583,291,170]],
    [[93,483,224],[311,412,205],[521,348,200],[750,423,215],[965,355,203],[1088,484,177],[586,280,176]],
    [[108,487,215],[317,413,218],[529,339,196],[761,432,215],[960,361,204],[1090,486,172],[590,277,176]],
    [[100,477,215],[308,402,217],[510,331,217],[738,422,224],[954,345,220],[1090,480,170],[566,266,191]]
  ];
  const V46_STORY_LEGACY_ROUTES=[
    [[91,499,225],[307,428,208],[519,357,219],[755,433,208],[982,498,210],[583,287,190]],
    [[108,491,234],[338,420,213],[561,351,215],[774,419,222],[986,494,215],[620,278,201]],
    [[96,500,210],[298,435,230],[517,360,209],[747,424,225],[972,494,206],[570,295,197]],
    [[110,493,225],[321,426,212],[538,348,217],[759,416,223],[983,489,203],[601,279,204]],
    [[87,502,215],[306,426,221],[526,355,202],[737,428,236],[970,499,204],[577,289,210]],
    [[99,499,219],[308,427,218],[528,355,215],[754,419,210],[982,495,198],[591,286,194]],
    [[93,493,228],[320,416,217],[544,339,217],[768,410,221],[987,487,203],[609,273,211]],
    [[109,495,209],[305,421,230],[538,349,211],[760,416,223],[983,490,203],[591,280,201]]
  ];
  const v46OldNewStory=v41NewBattle;
  v41NewBattle=function(stageId,hp,enemies,item){
    const f=v46OldNewStory(stageId,hp,enemies,item);
    const route=stageId>=V46_FIRST?V46_STORY_ROUTES[stageId-V46_FIRST]:V46_STORY_LEGACY_ROUTES[stageId-4];
    if(route){
      // V41 spawns the hero and the opponents at y=593 in these worlds.
      // A y=570 ground silently puts them *below* the one-way collider on
      // the very first frame and sends them through the stage floor.
      f.storyPlats=[[0,f.ground,1280],...route.map(p=>p.slice())];
      f.storyBasePlats=f.storyPlats.map(p=>p.slice());
      f.v46Hazard={cycle:-1,phase:0,x:0,applied:false,enabled:false};
    }
    return f;
  };
  const v46OldStoryMotion=v41MoveClassicPlatforms;
  v41MoveClassicPlatforms=function(f,dt){
    if(!f||f.stage<4||!f.storyPlats||!f.storyBasePlats)return v46OldStoryMotion(f,dt);
    const t=f.elapsed,legacy=f.stage<V46_FIRST;
    for(let i=1;i<f.storyPlats.length;i++){
      const plat=f.storyPlats[i],src=f.storyBasePlats[i];if(!plat||!src)continue;
      const moving=((i+f.stage)%3!==0),amX=moving?(legacy?17:24)+(i%3)*(legacy?8:11):0;
      const amY=moving?(legacy?9:12)+(i%4)*(legacy?4:5):0;
      const speed=.42+(f.stage%4)*.055+(i%3)*.031;
      const oldX=plat[0],oldY=plat[1];
      // Even at the far side of a route, a full landing surface remains in
      // the visible combat canvas, not beyond the right-hand HUD border.
      plat[0]=clamp(src[0]+Math.sin(t*speed+i*1.13)*amX,6,1274-src[2]);
      plat[1]=src[1]+Math.sin(t*speed*.81+i*1.41)*amY;
      const dx=plat[0]-oldX,dy=plat[1]-oldY;
      if(Math.abs(dx)>40||Math.abs(dy)>30||!v41PlatformActive(f,i))continue;
      for(const unit of [f.hero,...f.enemies]){
        if(unit.hp<=0||!unit.grounded||unit.drop>0||Math.abs(unit.y-oldY)>8)continue;
        if(unit.x<oldX-20||unit.x>oldX+plat[2]+20)continue;
        unit.x=clamp(unit.x+dx,24,1256);unit.y+=dy;
      }
    }
  };
  // V44 fixed conflicting keys and stale block input; this final watchdog
  // handles the rarer case where physics still leaves Kaien pinned in place
  // while an inward direction is being held. It never overrides a guard,
  // attack, stun, knockback or legitimate stage boundary.
  const v46OldHeroUpdate=v41Update;
  v41Update=function(dt){
    const f=v41Fight,h=f?.hero;
    if(!h)return v46OldHeroUpdate(dt);
    const direction=(v41Held.right?1:0)-(v41Held.left?1:0),before=h.x;
    const result=v46OldHeroUpdate(dt);
    if(f.defeat||f.victory||!direction||h.hp<=0||h.stun>0||h.launch>0||h.guard||h.dash>0||
      h.animTime>0||h.attackTime>0||h.x<45||h.x>1235){
      f.v46Stuck=0;f.v46RecoverFor=0;return result;
    }
    if(f.v46RecoverFor>0){
      // After an actual deadlock the recovery lasts enough frames to feel
      // like walking, rather than teleporting four pixels every half-second.
      h.vx=direction*Math.max(245,335*(1+v41Stat('Velocidad')*.008)*.85);
      h.x=clamp(h.x+h.vx*dt,24,1256);h.move=direction;
      f.v46RecoverFor=Math.max(0,f.v46RecoverFor-dt);return result;
    }
    if(Math.abs(h.x-before)>.3){f.v46Stuck=0;return result;}
    f.v46Stuck=(f.v46Stuck||0)+Math.min(dt,.05);
    if(f.v46Stuck>.42){
      f.v46RecoverFor=.35;f.v46Stuck=0;f.v46Recoveries=(f.v46Recoveries||0)+1;
    }
    return result;
  };
  // Rare arena events: telegraph (visual warning) -> hit zone -> cooldown.
  // Types differ by world; they never strike without a warning interval.
  let v46VsHazard={stage:-1,match:-1,cycle:-1,phase:0,x:0,applied:false,enabled:false};
  function v46DamageUnit(unit,amount,kind,cx){
    if(!unit||unit.hp<=0||unit.invuln>0||Math.abs(unit.x-cx)>88)return;
    unit.hp=Math.max(0,unit.hp-amount);unit.pct=(unit.pct||0)+amount*1.1;
    unit.vy=kind==='gravity'?-560:kind==='tide'?-260:-320;
    unit.stun=Math.max(unit.stun||0,.27);unit.invuln=Math.max(unit.invuln||0,.24);
    if(kind==='tide'||kind==='shuriken')unit.speed=(unit.speed||0)+(unit.x<cx?-1:1)*130;
    if(kind==='shadow'||kind==='petal')unit.slow=Math.max(unit.slow||0,1.1);
  }
  const v46OldWorldMotion=v28WorldMotion;
  v28WorldMotion=function(dt,now){
    v46OldWorldMotion(dt,now);
    // Training is for practicing movement and combos; surprise damage only
    // belongs in competitive duels and story encounters.
    if(stage<4||!active||gameMode==='training')return;
    if(v46VsHazard.stage!==stage||v46VsHazard.match!==matchStartMs){
      v46VsHazard={stage,match:matchStartMs,cycle:-1,phase:0,x:0,applied:false,enabled:false};
    }
    const elapsed=Math.max(0,(now-matchStartMs)/1000),cycle=Math.floor(elapsed/19),phase=elapsed%19;
    const event=v46VsHazard;
    if(cycle!==event.cycle){event.cycle=cycle;event.phase=phase;event.applied=false;
      event.enabled=(cycle%3!==1); // rare, not constant visual noise
      const center=(p?.x||640)*.56+(e?.x||860)*.44;
      // The eight clean painted classics and four newest biomes use a fixed
      // 1280px camera. Never warn at an unreachable offscreen coordinate.
      event.x=clamp(center+(noise(stage*37+cycle*11)-.5)*360,170,
        stage<V46_FIRST||stage>=V46_NEW_FIRST?1110:WORLD_WIDTH-170);
    }
    event.phase=phase;
    if(event.enabled&&phase>=11.7&&!event.applied){
      event.applied=true;const kind=themeFor(stage).danger;
      v46DamageUnit(p,kind==='lava'?14:10,kind,event.x);
      v46DamageUnit(e,kind==='lava'?14:10,kind,event.x);
      addShake(5);try{playSfx('heavy')}catch(_){}
    }
  };
  // Each anomaly has its own readable silhouette. This is drawn in world
  // coordinates, so the warning and the actual hit column cannot drift apart.
  function v46HazardSigil(ctx,kind,x,y,phase,strike,tone){
    const t=phase*2.4;
    ctx.save();ctx.translate(x,y);ctx.lineCap='round';ctx.lineJoin='round';
    ctx.strokeStyle=tone;ctx.fillStyle=tone;ctx.lineWidth=3;
    if(kind==='seal'){
      for(let i=0;i<2;i++){
        ctx.save();ctx.rotate((i?-1:1)*t*.18);ctx.strokeRect(-35-i*11,-35-i*11,70+i*22,70+i*22);
        ctx.restore();
      }
      ctx.beginPath();ctx.arc(0,0,21,0,Math.PI*2);ctx.stroke();
      ctx.font='900 25px serif';ctx.textAlign='center';ctx.fillText('封',0,9);
    }else if(kind==='tide'){
      for(let i=0;i<3;i++){
        ctx.beginPath();ctx.moveTo(-55,18+i*14);
        for(let j=0;j<=12;j++)ctx.lineTo(-55+j*9.2,18+i*14+Math.sin(j*.65+t+i)*9);
        ctx.stroke();
      }
      ctx.beginPath();ctx.arc(0,-17,30,Math.PI*.9,Math.PI*1.95);ctx.stroke();
    }else if(kind==='petal'){
      for(let i=0;i<5;i++){
        ctx.save();ctx.rotate(i*Math.PI*2/5+t*.13);
        ctx.beginPath();ctx.ellipse(0,-23,13,27,0,0,Math.PI*2);ctx.stroke();
        ctx.restore();
      }
      ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
    }else if(kind==='soul'){
      for(let i=0;i<3;i++){
        ctx.save();ctx.translate((i-1)*32,Math.sin(t+i)*9);ctx.scale(.82+i*.07,.82+i*.07);
        ctx.beginPath();ctx.moveTo(0,-45);ctx.bezierCurveTo(-45,-15,-33,26,0,34);
        ctx.bezierCurveTo(32,24,38,-16,0,-45);ctx.stroke();ctx.restore();
      }
    }else if(kind==='gravity'){
      for(let i=0;i<3;i++){
        const yy=-36+i*28+Math.sin(t+i)*3;
        ctx.beginPath();ctx.moveTo(-34,yy-10);ctx.lineTo(0,yy+10);
        ctx.lineTo(34,yy-10);ctx.stroke();
      }
      ctx.beginPath();ctx.ellipse(0,51,49,9,0,0,Math.PI*2);ctx.stroke();
    }else if(kind==='shadow'){
      for(let i=0;i<4;i++){
        ctx.beginPath();ctx.moveTo(-45+i*28,37);
        ctx.quadraticCurveTo(-30+i*28,-20,Math.sin(t+i)*10-30+i*28,-46);
        ctx.stroke();
      }
      ctx.beginPath();ctx.arc(0,24,37,Math.PI,0);ctx.stroke();
    }else if(kind==='rune'){
      ctx.beginPath();for(let i=0;i<6;i++){
        const a=i*Math.PI/3+t*.06,p=[Math.cos(a)*43,Math.sin(a)*43];
        if(!i)ctx.moveTo(...p);else ctx.lineTo(...p);
      }ctx.closePath();ctx.stroke();
      ctx.font='900 38px serif';ctx.textAlign='center';ctx.fillText('ᚱ',0,12);
    }else if(kind==='shuriken'){
      ctx.rotate(t*.35);
      for(let i=0;i<4;i++){
        ctx.rotate(Math.PI/2);ctx.beginPath();ctx.moveTo(-12,-14);
        ctx.lineTo(0,-53);ctx.lineTo(12,-14);ctx.closePath();ctx.fill();
      }
      ctx.fillStyle='#111826';ctx.beginPath();ctx.arc(0,0,9,0,Math.PI*2);ctx.fill();
    }else if(kind==='lava'){
      ctx.beginPath();ctx.moveTo(-53,36);ctx.lineTo(-33,6);ctx.lineTo(-17,15);
      ctx.lineTo(2,-43);ctx.lineTo(17,-9);ctx.lineTo(31,-24);ctx.lineTo(53,36);ctx.closePath();ctx.stroke();
      for(let i=0;i<7;i++){const a=i*1.45+t;
        ctx.fillRect(Math.sin(a)*44,-42+Math.cos(a)*18,3,5);}
    }else if(kind==='drone'){
      ctx.beginPath();ctx.arc(0,0,36,0,Math.PI*2);ctx.stroke();
      ctx.beginPath();ctx.moveTo(-58,0);ctx.lineTo(-20,0);ctx.moveTo(20,0);ctx.lineTo(58,0);
      ctx.moveTo(0,-57);ctx.lineTo(0,-21);ctx.moveTo(0,21);ctx.lineTo(0,57);ctx.stroke();
      ctx.beginPath();ctx.arc(0,0,7,0,Math.PI*2);ctx.fill();
    }
    if(strike){ctx.strokeStyle='#fff5d7';ctx.lineWidth=2;
      ctx.beginPath();ctx.arc(0,0,63,Math.PI*.06,Math.PI*1.95);ctx.stroke();}
    ctx.restore();
  }
  function v46DrawAnomaly(ctx,sid,event,story=false){
    if(!event?.enabled||event.phase<9.1||event.phase>13.4)return;
    const theme=themeFor(sid);if(!theme)return;
    const {phase,x}=event,strike=phase>=11.7&&phase<12.5;
    const y=story||sid<V46_FIRST||sid>=V46_NEW_FIRST?593:570;
    ctx.save();ctx.globalAlpha=strike?1:.58+.25*Math.sin(phase*19);ctx.lineWidth=strike?6:3;
    ctx.strokeStyle=theme.tone;ctx.fillStyle=theme.tone+'55';
    ctx.beginPath();ctx.ellipse(x,y,72,strike?17:12,0,0,Math.PI*2);ctx.stroke();
    ctx.setLineDash(strike?[]:[7,7]);ctx.beginPath();ctx.moveTo(x,185);ctx.lineTo(x,y-20);ctx.stroke();ctx.setLineDash([]);
    if(strike){
      ctx.fillStyle=theme.tone+'70';ctx.beginPath();ctx.moveTo(x-30,y);ctx.lineTo(x-10,y-170);
      ctx.lineTo(x+20,y-220);ctx.lineTo(x+38,y);ctx.closePath();ctx.fill();
      ctx.strokeStyle='#fff4d3';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x-9,y);
      ctx.lineTo(x+7,y-75);ctx.lineTo(x-15,y-130);ctx.lineTo(x+20,y-195);ctx.stroke();
    }
    v46HazardSigil(ctx,theme.danger,x,Math.max(112,y-230),phase,strike,theme.tone);
    ctx.restore();
    // Screen-space title stays legible in the stage-specific atmosphere.
    if(story){ctx.save();ctx.fillStyle='#090f20bd';ctx.fillRect(410,29,460,30);ctx.textAlign='center';
      ctx.font='900 15px RiftBody, sans-serif';ctx.fillStyle='#ffe7ba';ctx.fillText(theme.event,640,50);ctx.restore();}
  }
  const v46OldWorldEffects=v28WorldEffects;
  v28WorldEffects=function(t){
    v46OldWorldEffects(t);
    if(stage>=4)v46DrawAnomaly(c,stage,v46VsHazard);
  };
  const v46OldStoryEvents=v41StageEvents;
  v41StageEvents=function(dt){
    const f=v41Fight;
    if(!f||f.stage<4)return v46OldStoryEvents(dt);
    const evt=f.v46Hazard||(f.v46Hazard={cycle:-1,phase:0,x:0,enabled:false,applied:false});
    const cycle=Math.floor(f.elapsed/20),phase=f.elapsed%20;
    if(cycle!==evt.cycle){evt.cycle=cycle;evt.applied=false;
      evt.enabled=cycle%3!==1;evt.x=clamp(f.hero.x+(noise(f.stage*13+cycle*7)-.5)*360,95,1185);
    }
    evt.phase=phase;
    if(evt.enabled&&phase>=11.7&&!evt.applied){
      evt.applied=true;const kind=themeFor(f.stage).danger;
      if(Math.abs(f.hero.x-evt.x)<83)v41HitHero(kind==='lava'?16:11,null);
      for(const enemy of f.enemies)if(enemy.hp>0&&(enemy.invuln||0)<=0&&Math.abs(enemy.x-evt.x)<83){
        // Environmental damage is not a Kaien combo or mastery hit. It is
        // independent of the player's attack counter and guard rewards.
        // A map trap can soften a rival, but the player's last clean hit
        // should decide a chapter duel. That also preserves V41's existing
        // KO/XP transition, which runs through v41HitEnemy.
        enemy.hp=Math.max(1,enemy.hp-(kind==='lava'?10:7));
        enemy.pct=(enemy.pct||0)+17;enemy.flash=.17;
        enemy.stun=Math.max(enemy.stun||0,.25);
        enemy.vy=-220;enemy.vx=(enemy.x<evt.x?-1:1)*155;
        enemy.invuln=.22;
      }
      f.shake=Math.max(f.shake,5);f.flash=Math.max(f.flash,.08);
      f.sparks.push(...Array.from({length:13},(_,i)=>({x:evt.x+(noise(i*21+f.elapsed)-.5)*90,
        y:510-noise(i*11+f.elapsed)*70,vx:(noise(i*7+f.elapsed)-.5)*140,
        vy:-180-noise(i+f.elapsed)*180,life:.7,col:i%2?'#ffe4b9':themeFor(f.stage).tone})));
    }
  };
  const v46OldStoryAmbient=v41DrawLegacyMapAnimations;
  v41DrawLegacyMapAnimations=function(ctx,f,t){
    if(f.stage<4)return v46OldStoryAmbient(ctx,f,t);
    const theme=themeFor(f.stage);
    if(cfg.particles){ctx.save();ctx.fillStyle=theme.tone;
      const count=cfg.quality==='low'?10:26;
      for(let k=0;k<count;k++){const xx=(k*167+t*(13+(k%5)*7))%1310-15;
        const yy=(k*83+t*(9+(k%3)*5))%685;
        ctx.globalAlpha=.08+.22*Math.abs(Math.sin(t+k));ctx.fillRect(xx,yy,2+(k%2),2+(k%3));}
      ctx.restore();}
    if(f.storyPlats)for(let i=0;i<f.storyPlats.length;i++){
      if(!v41PlatformActive(f,i))continue;
      const [x,y,w]=f.storyPlats[i];v46PaintLedge(ctx,f.stage,i,x,y,w,i===0,true);
    }
    v46DrawAnomaly(ctx,f.stage,f.v46Hazard,true);
  };
  // A newly created world can be thumbnailed before its inline WebP finishes
  // decoding. The legacy scenery fallback only has colors for stages 0–3;
  // passing stage22 into that generator throws and kills the title boot.
  const v46OldStageSnapshot=renderStageSnapshot;
  renderStageSnapshot=function(canvas,sid,pan=0){
    if(sid<V46_NEW_FIRST)return v46OldStageSnapshot(canvas,sid,pan);
    const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
    ctx.clearRect(0,0,w,h);
    const im=v28StageArt[sid];
    if(im?.naturalWidth){
      ctx.imageSmoothingEnabled=true;ctx.drawImage(im,0,0,w,h);
      ctx.fillStyle='#070b1920';ctx.fillRect(0,0,w,h);
    }else{
      const grad=ctx.createLinearGradient(0,0,w,h);
      grad.addColorStop(0,stages[sid].c1);grad.addColorStop(1,stages[sid].c0);
      ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
      ctx.strokeStyle=stages[sid].trim+'9a';ctx.lineWidth=3;
      ctx.beginPath();ctx.ellipse(w*.7,h*.45,w*.15,h*.26,0,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#fcdfbd';ctx.textAlign='center';
      ctx.font=`900 ${Math.max(8,Math.round(w*.033))}px RiftBody, sans-serif`;
      ctx.fillText('PREPARANDO EL ESCENARIO',w/2,h*.83);
    }
  };
  // The stage selection diagram shows a moving topology, not inert fake bars.
  const v46OldStageScreen=renderStageScreen;
  renderStageScreen=function(){
    v46OldStageScreen();const diag=document.getElementById('platDiagram');
    if(!diag||stage<4)return;
    const st=stages[stage],info=themeFor(stage),singleScreen=stage<V46_FIRST||stage>=V46_NEW_FIRST;
    const extent=singleScreen?1280:WORLD_WIDTH;
    const src=v46Image(stage),screen=document.getElementById('screen-stage');
    if(src)screen?.style.setProperty('--v34-stage-image',src);
    else screen?.style.removeProperty('--v34-stage-image');
    diag.innerHTML=st.plats.map(([x,y,w],i)=>{
      const moving=!!info.move[i],m=info.move[i]||[0,0,1];
      return `<span class="v46DiagramLedge ${i===0?'is-ground':''}" style="left:${(x/extent*100).toFixed(2)}%;width:${(w/extent*100).toFixed(2)}%;top:${clamp((y-170)/460*100,2,93).toFixed(2)}%;--v46-ledge-color:${i===0?'#d1cfce':info.tone};--v46-dx:${(m[0]/extent*150).toFixed(1)}px;--v46-dy:${(-m[1]/500*120).toFixed(1)}px;--v46-speed:${(3.7/m[2]).toFixed(2)}s;animation-play-state:${moving?'running':'paused'}"></span>`;
    }).join('');
    const label=diag.previousElementSibling;
    if(label)label.textContent='RECORRIDO DE LAS ESTRUCTURAS · MOVIMIENTO REAL';
  };
  const v46Image=(sid)=>{
    const im=v28StageArt[sid];return im?.src?`url("${im.src}")`:'';
  };
  const v46OldConfig=renderConfigTab;
  renderConfigTab=function(){
    v46OldConfig();
    const head=document.querySelector('#cfgBody>.v45SectionHead');
    const art={graphics:V46_FIRST+9,audio:V46_FIRST+3,controls:V46_FIRST+7,general:V46_FIRST+6}[curCfgTab]||V46_FIRST;
    head?.style.setProperty('--v46-head-art',v46Image(art));
    const copy={
      graphics:['CUÁNTOS EFECTOS PUEDE AGUANTAR TU EQUIPO','En celular: prueba Rendimiento y 30 FPS si notas tirones. En PC, sube los efectos hasta que se mantenga estable.'],
      audio:['LA BANDA SONORA DE LA GRIETA','Baja la música para escuchar mejor los golpes. El volumen de los efectos se controla por separado.'],
      controls:['TUS DEDOS, TUS REGLAS','Mueve los botones para jugar cómodo en horizontal. El joystick hacia arriba sirve para saltar y hacer doble salto.'],
      general:['ANTES DE CRUZAR EL SIGUIENTE PORTAL','Aquí cambias el nombre, guardas tus ajustes y conservas el progreso de la partida.']
    }[curCfgTab];
    const title=head?.querySelector('strong'),subtitle=head?.querySelector('small');
    if(title&&copy)title.textContent=copy[0];
    if(subtitle&&copy)subtitle.textContent=copy[1];
    const note=document.getElementById('cfgSavedNote');if(note)note.textContent='OPCIONES GUARDADAS EN ESTE DISPOSITIVO';
    document.querySelectorAll('#cfgBody .cfgRow').forEach(row=>{
      // Preserve existing data-sk, data-ck, and change handlers.
      row.setAttribute('role','group');
      const lbl=row.querySelector('label');if(lbl)row.setAttribute('aria-label',lbl.textContent.trim());
    });
  };
  const v46OldCollection=renderCollectionTab;
  let v46MasteryFocus=0;
  renderCollectionTab=function(){
    v46OldCollection();
    const head=document.querySelector('#collBody>.v45SectionHead');
    head?.style.setProperty('--v46-head-art',v46Image({skins:V46_FIRST+2,portraits:V46_FIRST+6,
      titles:V46_FIRST+3,achievements:V46_FIRST+8,auras:V46_FIRST+4,mastery:V46_FIRST+9}[curCollTab]||V46_FIRST));
    const heading={
      skins:['APARIENCIAS','El traje cambia la silueta, no los golpes. Los aspectos siguen ligados a tus desbloqueos.'],
      portraits:['RETRATOS DE COMBATE','Elige la cara que aparece junto a tu nombre cuando el juego muestra tu perfil.'],
      titles:['TÍTULOS GANADOS','Cada título cuenta algo de tus peleas. No se compra: se consigue jugando.'],
      achievements:['HECHOS QUE DEJAN MARCA','Un combate perfecto, una racha o una remontada: aquí quedan registrados.'],
      auras:['ENERGÍA A TU ALREDEDOR','Elige cómo deja huella tu luchador. Las cinco auras son visuales y no alteran el daño.'],
      mastery:['MAESTRÍA DE LUCHADORES','La experiencia pertenece a cada personaje. Cambiar de luchador significa empezar su propio camino.']
    }[curCollTab];
    if(heading){const t=head?.querySelector('strong'),s=head?.querySelector('small');
      if(t)t.textContent=heading[0];if(s)s.textContent=heading[1];}
    if(curCollTab==='auras'){
      document.querySelectorAll('#collBody .v31-auraCard').forEach((card,i)=>{
        const orb=card.querySelector('.v31-auraOrb');if(!orb)return;
        const artwork=document.createElement('div');artwork.className='v46AuraIllustration';
        const img=document.createElement('img');img.src=V46_AURA_ART[i]||'';
        img.alt='Ilustración de '+(v31AURAS[i]?.name||'aura');img.loading='lazy';img.decoding='async';
        const chip=document.createElement('span');chip.className='v46AuraMotion';
        chip.textContent=['SIN EFECTOS','ENERGÍA DIMENSIONAL','HIELO ESTELAR','PÉTALOS ERRANTES','CORONA SOLAR'][i]||'ENERGÍA';
        artwork.append(img,chip);orb.replaceWith(artwork);
      });
    }else if(curCollTab==='mastery'){
      const list=document.querySelector('#collBody .masteryCollection');
      if(list){
        const detail=document.createElement('section');detail.className='v46MasterySpotlight';
        detail.setAttribute('aria-label','Ruta de maestría del luchador seleccionado');
        list.before(detail);
        const steps=[
          [1,'PRIMER CONTACTO'],[3,'DISCÍPULO'],[5,'ESPECIALISTA'],
          [10,'MAESTRO'],[20,'LEYENDA'],[30,'VÍNCULO ABSOLUTO']
        ];
        const tiles=[...list.querySelectorAll('.masteryCollectTile')];
        const select=id=>{
          const r=roster[id];if(!r)return;v46MasteryFocus=id;
          const m=getMasteryInfo(r.id),upcoming=steps.find(s=>s[0]>m.level);
          const headline=upcoming?`SIGUIENTE HITO: NIVEL ${upcoming[0]}`:'TODOS LOS HITOS COMPLETADOS';
          detail.style.setProperty('--v46-mastery-tone',r.col||'#a6dff2');
          // The ranks describe actual level thresholds; no gameplay advantage
          // is advertised for XP, which remains specific to each fighter.
          detail.innerHTML=`<div class="v46MasterySpotlightHead"><span class="v46Kicker">EXPEDIENTE DE MAESTRÍA</span>
            <h3>${r.name}</h3><p>${m.title} · NIVEL ${m.level} / 30</p>
            <div class="v46MasteryNumbers"><span>${m.matches} COMBATES</span><span>${m.wins} VICTORIAS</span><span>${Math.round(m.xp)} XP TOTAL</span></div>
            <div class="v46MasteryProgress"><span style="width:${m.percent.toFixed(1)}%;"></span></div>
            <small>${headline} · ${m.level>=30?'DOMINIO COMPLETO':Math.ceil(m.next-m.cur)+' XP PARA SUBIR DE NIVEL'}</small></div>
            <div class="v46MasterySteps">${steps.map(([level,title])=>`<div class="${m.level>=level?'reached':''}"><strong>${String(level).padStart(2,'0')}</strong><span>${title}</span><small>${m.level>=level?'ALCANZADO':'POR DESCUBRIR'}</small></div>`).join('')}</div>`;
          tiles.forEach((tile,i)=>{const selected=i===id;tile.classList.toggle('v46MasterySelected',selected);
            tile.setAttribute('aria-pressed',selected?'true':'false');});
        };
        tiles.forEach((tile,i)=>{
          tile.setAttribute('role','button');tile.tabIndex=0;
          tile.setAttribute('aria-label',`Ver maestría de ${roster[i]?.name||'luchador'}`);
          tile.addEventListener('click',()=>select(i));
          tile.addEventListener('keydown',ev=>{
            if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();select(i);}
          });
        });
        select(Math.min(v46MasteryFocus,tiles.length-1));
      }
    }else if(curCollTab!=='mastery'){
      document.querySelectorAll('#collBody .collCard').forEach((card,i)=>{
        const idx=V46_FIRST+(i*3+(curCollTab.length%7))%V46_THEMES.length;
        card.style.setProperty('--v46-tile-art',v46Image(idx));
      });
    }
  };
  const v46OldProfile=renderProfileScreen;
  renderProfileScreen=function(){
    v46OldProfile();const head=document.querySelector('#profBody>.v45SectionHead');
    head?.style.setProperty('--v46-head-art',v46Image(V46_FIRST+8));
    const t=head?.querySelector('strong'),s=head?.querySelector('small');
    if(t)t.textContent='TU EXPEDIENTE DE COMBATE';
    if(s)s.textContent='Las victorias, los personajes que más usas y cada rival que te ha hecho sudar quedan aquí.';
  };
  const v46OldStoryHub=v41RenderHub;
  v41RenderHub=function(){
    v46OldStoryHub();
    const chapters=document.querySelectorAll('#screen-story .v41-chap');
    chapters.forEach((el,i)=>{
      const place=V41_CHAPTERS[i];if(!place)return;
      el.style.setProperty('--v46-chapter-art',v46Image(place.stage));
      el.style.setProperty('--v46-chapter-tone',stages[place.stage]?.trim||'#accde6');
      el.setAttribute('aria-label',`Capítulo ${i+1}: ${place.title}, ${place.world}`);
    });
    const preview=document.querySelector('#screen-story .v41-preview');
    if(preview){
      let marker=preview.querySelector('.v46Destination');
      if(!marker){marker=document.createElement('div');marker.className='v46Destination';preview.append(marker);}
      const chapter=V41_CHAPTERS[v41Selected];
      if(chapter)marker.textContent=`DESTINO ${String(v41Selected+1).padStart(2,'0')} / 29 · ${chapter.world}`;
    }
    const copy=document.getElementById('v41ChapterCopy');
    if(copy){
      const action=copy.querySelector('#v41StartBtn');
      if(action&&!action.disabled)action.textContent='ENFRENTAR EL SIGUIENTE CAPÍTULO  ›';
    }
    const panel=document.querySelector('#screen-story .v41-panel');
    const heading=panel?.querySelector('h3');
    if(heading){let count=heading.querySelector('.v46RouteCounter');
      if(!count){count=document.createElement('span');count.className='v46RouteCounter';heading.append(count);}
      count.textContent=`${v41Save.progress}/${V41_FIGHTS.length} DUELOS`;
    }
  };
  const v46OldStoryModal=v41ShowModal;
  v41ShowModal=function(title,body,buttons){
    v46OldStoryModal(title,body,buttons);
    const modal=document.getElementById('v41Modal');
    modal?.style.setProperty('--v46-story-art',v46Image(v41Fight?.stage??V46_FIRST));
  };
  const v46OldStartBattle=startCombat;
  startCombat=function(){
    const pause=document.querySelector('#pauseModal .pauseCard');
    pause?.style.setProperty('--v46-pause-art',v46Image(stage));
    return v46OldStartBattle();
  };
  // Character-specific microcopy. These are original one-liners written for
  // the menu, not the old "X ha cruzado la grieta" template repeated 65 times.
  const V46_CHARACTER_LINES={
    'Agnes Tachyon':'Los datos dicen que sobreviviremos. Los datos todavía no vieron el portal.',
    'Gojo Satoru':'Si la grieta quiere alcanzarme, tendrá que acercarse primero.',
    'Sukuna':'Qué sitio tan pequeño para tanta gente que se cree peligrosa.',
    'Yuji Itadori':'Que la próxima pelea termine conmigo de pie. Con eso me basta.',
    'Maki Zenin':'No necesito que nadie me abra la puerta. Quítense.',
    'Denji':'Prometieron comida al otro lado. Más les vale que sea verdad.',
    'Asta':'No tengo magia. Tengo dos manos y no pienso rendirme.',
    'Subaru Natsuki':'Si vuelvo a equivocarme, esta vez al menos sabré dónde.',
    'Frieren':'He visto desaparecer ciudades enteras. Esta grieta aún es joven.',
    'Fern':'La señora Frieren está tardando. Resolveré esto antes del té.',
    'Emilia':'La puerta puede dar miedo. Lo que hay detrás también necesita ayuda.',
    'Kurumi Tokisaki':'Cinco segundos son suficientes cuando sabes en cuál disparar.',
    'Alya Kujou':'No pienso repetírtelo en otro idioma.',
    'Saitama':'¿El jefe final? Bien. ¿Después podemos ir por las ofertas?',
    'Deku':'Ya estudié sus movimientos. Ahora viene la parte difícil.',
    'Bakugo':'¡No pienso esperar a que el portal me dé permiso!',
    'Reinhard':'Una promesa pesa más que cualquier espada.',
    'Bocchi':'¿Un escenario frente a todos? Prefiero pelear con un meteorito.',
    'Megumin':'He guardado todo mi maná para un único problema. Espero que sea grande.',
    'Hatsune Miku':'Que tiemble el cielo. Todavía no hemos terminado el concierto.',
    'Miku Nakano':'No levanto la voz. Eso no significa que no me escuches.',
    'Kasane Teto':'Otra dimensión, otro público que todavía no sabe mi nombre.',
    'Marin Kitagawa':'Si voy a salvar un universo, el vestuario tiene que estar a la altura.',
    'Naruto Uzumaki':'No conozco el camino, pero ya convencí a mis piernas.',
    'Sasuke Uchiha':'No vine a hacer amigos. Tampoco a perder tiempo.',
    'Sakura Haruno':'Si vuelven a romper el suelo, no esperen que lo repare.',
    'Kakashi Hatake':'El plan era descansar. Como siempre, salió mal.',
    'Itachi Uchiha':'Hay silencios que protegen más que una armadura.',
    'Madara Uchiha':'Una batalla entre mundos merece, al menos, un rival interesante.',
    'Goku':'¡Se siente una energía tremenda! Ojalá aguante más de un asalto.',
    'Vegeta':'No necesito otro universo para demostrarte quién soy.',
    'Gohan':'Preferiría estudiar. Pero alguien tiene que impedir que caiga el cielo.',
    'Trunks del Futuro':'Ya vi un futuro destruido. Este no voy a dejarlo pasar.',
    'Broly':'El eco de mi voz va a llegar al otro lado.',
    'Monkey D. Luffy':'¿Una isla flotando en el cielo? ¡Eso hay que verlo!',
    'Roronoa Zoro':'Me dijeron que girara a la izquierda. Ahora estamos en otra dimensión.',
    'Sanji':'La comida primero. Los villanos pueden esperar su turno.',
    'Nami':'Si se rompe mi barco, el multiverso me va a deber dinero.',
    'Nico Robin':'Los portales también dejan ruinas. Quiero leer lo que ocultaron.',
    'Ichigo Kurosaki':'No me importa quién abrió el camino. Voy a proteger a los míos.',
    'Rukia Kuchiki':'Hay corrientes que no se ven. Escucha antes de desenvainar.',
    'Sosuke Aizen':'Qué curiosa costumbre: llamar realidad a lo que apenas comprenden.',
    'Orihime Inoue':'Podemos volver a empezar sin fingir que no tuvimos miedo.',
    'Tanjiro Kamado':'El viento huele distinto aquí. Todavía hay alguien a quien salvar.',
    'Nezuko Kamado':'Un rugido basta cuando las palabras ya no alcanzan.',
    'Zenitsu Agatsuma':'¡Yo no me anoté para pelear en veintiséis mundos!',
    'Shinobu Kocho':'Sonríe. Así no sabrán cuánto te falta para caer.',
    'Kyojuro Rengoku':'Mientras quede una chispa, el amanecer tiene oportunidad.',
    'Momo Ayase':'¿Otra cosa paranormal? Bueno, que haga fila.',
    'Okarun':'No sé explicar lo que vi, pero puedo correr muy rápido.',
    'Aira Shiratori':'Si el universo necesita una heroína, ya llegué.',
    'Jiji Enjoji':'Yo solo quería pasar un día normal. Qué iluso.',
    'Shigeo Kageyama':'No me gusta pelear. Por favor, no me obliguen a contar hasta cien.',
    'Arataka Reigen':'Tarifa por exorcismo interdimensional: se cobra por adelantado.',
    'Teruki Hanazawa':'La verdadera fuerza se nota cuando decides no presumirla.',
    'Sung Jinwoo':'Las sombras también saben encontrar la salida.',
    'Cha Hae-in':'Ese peligro ya estaba aquí antes de que lo sintieran.',
    'Light Yagami':'Toda puerta tiene una regla. Solo hay que descubrirla primero.',
    'L Lawliet':'Demasiadas coincidencias. Quiero una segunda taza de café.',
    'Misa Amane':'Si vamos a salvar la realidad, al menos denme buena iluminación.',
    'Ryuk':'Una manzana y una catástrofe. Qué tarde tan entretenida.',
    'Kiyotaka Ayanokoji':'Ganar sin que sepan cómo es una victoria más limpia.',
    'Suzune Horikita':'No vine a participar. Vine a terminar lo que empezamos.',
    'Kakeru Ryuen':'Si las reglas te estorban, descubre quién las escribió.',
    'Arisu Sakayanagi':'Un tablero nuevo no cambia lo que sé de tus movimientos.'
  };
  // The old campaign leaned on interchangeable lines about "the portal",
  // "the power" and "the journey". These 26 openings and aftermaths instead
  // pay attention to the individual place and to what Kaien actually learns.
  // Chapter 27's ending stays sealed behind the original completion rules.
  const V46_CHAPTER_SCENES=[
    ['Kaien cae de rodillas sobre un sendero mojado. Subaru va a ayudarlo; Rem ya está midiendo la distancia hasta su hoz. Bienvenido a otro mundo, supongo.',
      'Cuatro combates después, Kaien descubre que sabe sujetar la hoz mejor de lo que recuerda haber aprendido. Eso lo inquieta más que las heridas.'],
    ['Una grieta en mitad de un barrio tranquilo. Waguri no grita al ver la hoja: se enfada porque el desconocido está bloqueando el paso a la pastelería.',
      'Waguri le da un pan dulce para el camino. Kaien no sabe qué hacer con un regalo que no tuvo que ganar a golpes.'],
    ['La campana del colegio suena justo cuando Kaien aterriza sobre el patio. Miku cierra su libro de historia. Parece que estudiar el pasado tendrá que esperar.',
      'Miku se ajusta los auriculares y vuelve a su clase. Kaien guarda el ritmo de sus pasos: tranquilo, incluso cuando hay miedo.'],
    ['Hace tanto frío que la hoz deja una marca blanca en el aire. Alya se cruza de brazos y pregunta por qué un tipo armado ocupa toda la acera.',
      'Alya se marcha mascullando algo que Kaien no entiende. Por el tono, sospecha que no era exactamente una felicitación.'],
    ['Bocchi está a punto de tocar. En ese preciso instante aparece Kaien entre los amplificadores. Nunca un debut había salido tan mal organizado.',
      'El público aplaude, confundido. Bocchi se esconde detrás del amplificador; Kaien decide que el silencio también puede ser una victoria.'],
    ['Marin gira alrededor de la hoz buscando costuras, pegamento, algo. Cuando descubre que pesa de verdad, deja de sonreír durante medio segundo.',
      'Marin insiste en que Kaien necesita otro peinado. Él escapa por el portal antes de que aparezcan unas tijeras.'],
    ['Agnes no pregunta si está herido. Pregunta cuánto pesa la hoz, cuánto pesa el tiempo y si puede tomar muestras de ambos. Kaien considera irse.',
      'El cuaderno de Agnes acaba con cuarenta y tres observaciones y una mancha de café. Kaien sale con otra técnica y casi las mismas preguntas.'],
    ['Teto reclama el micrófono. Miku prepara las luces. Kaien no ha pisado un escenario en su vida y ya le exigen que siga el compás.',
      'Se apagan los focos, pero la última nota sigue vibrando en el metal de la hoz. Por una vez no le molesta el ruido.'],
    ['En una calle llena de charcos, una libreta pasa de mano en mano. L mira el arma, Ryuk mira a Kaien y Light mira a todos. Nadie piensa decir toda la verdad.',
      'Kaien consigue salir de la ciudad sin escribir su nombre en ninguna parte. Le preocupa que haya sido la decisión más inteligente de todo el día.'],
    ['Un edificio escolar, cuatro personas que piensan diez movimientos por delante. Kaien llega sin estrategia visible. Eso también es información.',
      'No gana porque haya descubierto sus planes. Gana cuando deja de perseguirlos y empieza a decidir los suyos.'],
    ['Megumin lleva cinco minutos presentándose y Kaien apenas ha podido abrir la boca. Detrás de ella hay un cráter. No parece tranquilizador.',
      'Un solo hechizo, un estruendo y una hechicera agotada. Kaien aprende que a veces la mejor defensa es aguantar hasta que el otro termine el discurso.'],
    ['Frieren observa la hoz como si fuera un objeto encontrado en una excavación. Fern observa a Kaien como si fuera a romper el mobiliario.',
      'Frieren le cuenta que los objetos sobreviven a sus dueños, pero no siempre a sus recuerdos. Kaien tarda bastante en volver a caminar.'],
    ['Momo señala la grieta: extraterrestres. Okarun: espíritus. Jiji: una broma. Kaien desearía que por una vez todos se pusieran de acuerdo.',
      'Nadie resuelve qué era Kaien, ni siquiera él. Sin embargo, la discusión les arranca una risa en medio del desastre.'],
    ['Tanjiro reconoce una tristeza que no sabe nombrar. Shinobu reconoce un arma que quiere estudiar. Zenitsu reconoce el peligro y empieza a gritar.',
      'Kaien sale con la camisa hecha trizas. Recuerda el olor a carbón y la extraña calma de Tanjiro cuando dejó de luchar.'],
    ['Una ciudad arde detrás de los pasos de Denji. Dos armas imposibles se miran frente a frente. Denji pregunta cuál hace más ruido.',
      'La pelea termina y Denji solo quiere recuperar su merienda. Kaien se sorprende envidiando una preocupación tan sencilla.'],
    ['Las farolas flotan sobre la calle. Reigen ya ha preparado una explicación muy cara; Mob ni siquiera quiere empezar a pelear.',
      'El chico le demuestra que controlar la fuerza también consiste en guardársela. Kaien baja la hoz antes de cruzar la siguiente puerta.'],
    ['Deku saca una libreta en cuanto ve los movimientos de Kaien. Bakugo la aparta: prefiere comprobar las teorías a puñetazos.',
      'Los apuntes de Deku hablan de velocidad y alcance. Kaien solo recuerda una palabra: héroe. Le duele sin saber por qué.'],
    ['Asta levanta una espada que debería pesar demasiado. Kaien alza su hoz. Ninguno de los dos piensa quejarse del tamaño del arma contraria.',
      'Cuando el acero deja de vibrar, Kaien comprende que su siguiente paso no depende de cuánta energía guarde la hoja.'],
    ['El mar golpea la borda. Luffy quiere ver la hoz de cerca; Nami quiere que nadie rompa el barco. Zoro ya se perdió en cubierta.',
      'Kaien vuelve al portal con sal en el pelo y una deuda de reparaciones que Nami asegura que pagará algún día. Ojalá nunca lo encuentre.'],
    ['Un camino entre árboles. Seis ninjas aparecen y desaparecen antes de que Kaien pueda contar sus sombras. Naruto es el único que se presenta gritando.',
      'La última sombra se desvanece. Kaien intenta imitar un paso de Kakashi y tropieza. Sonríe, muy a pesar suyo.'],
    ['La energía maldita vuelve pesado el aire del patio. Gojo sonríe al ver la hoz; Maki no sonríe en absoluto. Eso preocupa bastante más.',
      'Sukuna se burla de lo que Kaien no comprende. Por primera vez Kaien no intenta responder con fuerza: aprieta la empuñadura y decide.'],
    ['El Seireitei está demasiado quieto. Ichigo reconoce en la mirada de Kaien el cansancio de quien acaba de discutir con su propia espada.',
      'Rukia insiste en que una hoja necesita un nombre. Kaien mira la suya. Hay una respuesta al otro lado del filo, pero todavía no puede oírla.'],
    ['Las manecillas de una torre dejan de moverse. Kurumi, en cambio, parece caminar con segundos que nadie más posee.',
      'El reloj arranca de nuevo. Kaien sale contando los latidos, por si en alguna de esas pausas desapareció un recuerdo.'],
    ['Cha Hae-in siente algo extraño antes de ver al viajero. Detrás de Jinwoo, las sombras ya se han vuelto hacia la grieta.',
      'No necesita dirigir un ejército para dejar de sentirse solo. Kaien tarda todo un combate en atreverse a creerlo.'],
    ['Saitama espera frente a una tienda cerrada. Ve una hoz gigantesca, suspira y pregunta cuánto tardará esto. Las ofertas terminan a las seis.',
      'Saitama se marcha preocupado por el precio de los huevos. Kaien se queda allí, intentando recordar la última vez que deseó algo tan normal.'],
    ['Cinco saiyajins miran una energía que no debería estar allí. El cielo cambia de color. Kaien aprieta la hoz: esta puerta ya conoce su nombre.',
      'Al otro lado espera la grieta que inició todo. Kaien ha atravesado veintiséis mundos, pero todavía tiene que decidir quién cruza el último umbral.']
  ];
  function v46PolishCampaign(){
    V46_CHAPTER_SCENES.forEach(([opening,closing],index)=>{
      const chapter=V41_CHAPTERS[index];if(!chapter)return;
      chapter.opening=opening;chapter.closing=closing;
    });
  }
  function v46RefreshCharacterLines(){
    for(const r of roster)if(V46_CHARACTER_LINES[r.name])r.quote=`«${V46_CHARACTER_LINES[r.name]}»`;
    const current=roster[typeof showcaseChar==='number'?showcaseChar:0];
    const line=document.getElementById('mainHeroQuote');
    if(line&&current)line.textContent=current.quote;
  }
  function v46DecorateMode(){
    const modes=[['modeStoryCard',V46_FIRST+5],['modeCpuCard',V46_FIRST+0],['modeTrainCard',V46_FIRST+9]];
    for(const [id,sid] of modes)document.getElementById(id)?.style.setProperty('--v46-card-art',v46Image(sid));
    const story=document.querySelector('#modeStoryCard .modeDesc');if(story)
      story.textContent='Veintiséis universos. Una hoz que nadie consigue explicar. Kaien tendrá que ganarse cada respuesta, incluso cuando preferiría no conocerla.';
    const cpu=document.querySelector('#modeCpuCard .modeDesc');if(cpu)
      cpu.textContent='Escoge a tu rival y haz que cada salto cuente. La CPU contraataca, bloquea y no perdona una ventana mal calculada.';
    const train=document.querySelector('#modeTrainCard .modeDesc');if(train)
      train.textContent='Aquí se ensayan los errores: practica el dash, el parry y los combos hasta que el cuerpo se adelante a la cabeza.';
  }
  function v46CastAtTitle(){
    const cast=document.querySelector('#screen-title .v45Cast');if(!cast)return;
    cast.classList.add('v46Cast');
    // Five carefully staged character illustrations, with Agnes as the host.
    // Uses authentic existing cutouts, no repeated silhouettes or fake sprites.
    const guests=[
      ['REM','JURAMENTO DE HIELO','rem','#a3eeff'],
      ['GOJO','EL INFINITO','gojo','#c2b5ff'],
      ['AGNES','GUARDIANA DEL RIFT','agnes','#ffb48f'],
      ['NARUTO','VOLUNTAD DEL FUEGO','naruto','#ffd28a'],
      ['SUKUNA','REY DE MALDICIONES','sukuna','#ff94b8']
    ];
    cast.replaceChildren();
    guests.forEach(([name,tag,key,color],i)=>{
      const piece=document.createElement('div');piece.className='v45CastCard v46CastFighter';
      piece.style.setProperty('--cast-color',color);
      piece.style.setProperty('--v46-cast-delay',`${(i*.17).toFixed(2)}s`);
      const src=V38_UI_ASSETS[key]||'';
      piece.innerHTML=`<img src="${src}" alt="${name}" decoding="async"><span class="v46CastHalo"></span><b>${name}</b><small>${tag}</small>`;
      cast.append(piece);
    });
    const subtitle=document.querySelector('#screen-title .v45TitleWordmark em');
    if(subtitle)subtitle.textContent='Una científica abrió la puerta. Ahora nadie sabe cerrarla.';
    const heading=document.querySelector('#screen-title .v45TitleWordmark small');
    if(heading)heading.textContent='LAS GRIETAS NO DISTINGUEN UNIVERSOS';
    const outdated=document.querySelector('#screen-title .titleEdgeText');
    if(outdated)outdated.textContent='ANIME RIFT · DIRECTOR CUT · EDICIÓN 046';
  }
  function v46Boot(){
    document.body.classList.add('v46');
    document.title='Anime Rift V46 — Crónicas de la Grieta · PC y CEL';
    v46AddWorlds();
    v46InstallWorlds();
    v46PolishCampaign();
    // V45 created its thumbnail rail before these four new stages existed.
    // Rebuild the rail once so all 26 places can actually be selected.
    const stageRail=document.getElementById('stageThumbs');
    if(stageRail&&stageRail.children.length!==stages.length)buildStageThumbs();
    v46RefreshCharacterLines();
    v46DecorateMode();
    v46CastAtTitle();
    renderConfigTab();renderCollectionTab();renderProfileScreen();renderStageScreen();v41RenderHub();
    const loader=document.getElementById('v45LoadScreen');
    if(loader)loader.style.setProperty('--v46-load-art',v46Image(V46_FIRST+5));
    const loadingLine=loader?.querySelector('.v45LoadCore>p');
    if(loadingLine)loadingLine.textContent='AGNES DICE QUE TODO ESTÁ BAJO CONTROL. NADIE LE CREE.';
    const pCard=document.querySelector('#pauseModal .pauseCard');
    if(pCard)pCard.style.setProperty('--v46-pause-art',v46Image(V46_FIRST));
    window.v46Debug=()=>({version:'046',fighters:roster.length,stages:stages.length,chapters:V41_CHAPTERS.length,
      bespokeCharacterLines:roster.filter(r=>!!V46_CHARACTER_LINES[r.name]).length,
      worlds:V46_THEMES.map((w,i)=>({name:stages[i+V46_FIRST]?.name,platforms:stages[i+V46_FIRST]?.plats.length||0,
        moving:Object.keys(v28Motions[i+V46_FIRST]||{}).length,hazard:w.event})),
      battleEvent:v46VsHazard,storyEvent:v41Fight?.v46Hazard,movementRecoveries:v41Fight?.v46Recoveries||0,
      configRows:[...document.querySelectorAll('#cfgBody .cfgRow')].length});
  }
  window.v46Boot=v46Boot;
})();


// 18. BOOTSTRAP
// ============================================================
applyCfgLive();
refreshProfileHeader();
setThemeByChar(showcaseChar);
v31Boot();
v32Boot();
v34Boot();
v35Boot();
v36Boot();
v37Boot();
v38Boot();
v40Boot();
v41Boot();
/* Anime Rift V62: runs before legacy boot removes the real loading curtain. */
(function v62EarlyLoader(){
  'use strict';
  const screen=document.getElementById('v45LoadScreen');
  if(!screen)return;
  document.body.classList.add('v62');
  const canvas=document.createElement('canvas');
  canvas.id='v62LoadCanvas';canvas.className='v62-loading-canvas';
  canvas.width=1280;canvas.height=720;canvas.setAttribute('aria-hidden','true');
  screen.append(canvas);
  const mark=document.createElement('div');
  mark.className='v62-loader-wordmark';mark.textContent='ANIME RIFT';
  screen.append(mark);
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)return;
  const TAU=Math.PI*2;
  let raf=0,last=0;
  function frame(now){
    if(!screen.isConnected||screen.classList.contains('finished')){
      if(raf)cancelAnimationFrame(raf);return;
    }
    raf=requestAnimationFrame(frame);
    if(now-last<1000/25)return;last=now;
    try{
      const t=now/1000;
      const bg=ctx.createLinearGradient(0,0,1280,720);
      bg.addColorStop(0,'#140f32');bg.addColorStop(.52,'#351956');
      bg.addColorStop(1,'#07112d');ctx.fillStyle=bg;ctx.fillRect(0,0,1280,720);
      for(let i=0;i<95;i++){
        const x=(i*137.4+Math.sin(t*.24+i)*23)%1280;
        const y=(i*61.7+t*(7+(i%5))*2)%720;
        ctx.fillStyle=i%3?'#e0a8f24a':'#fff4de7a';
        ctx.fillRect(x,y,1.3+(i%3),1.3+(i%3));
      }
      ctx.save();ctx.translate(912,322);
      const aura=ctx.createRadialGradient(0,0,15,0,0,270);
      aura.addColorStop(0,'#9c2fbc85');aura.addColorStop(.7,'#632baf61');
      aura.addColorStop(1,'#6212ac00');ctx.fillStyle=aura;
      ctx.beginPath();ctx.arc(0,0,274,0,TAU);ctx.fill();
      for(let j=0;j<8;j++){
        const radius=78+j*23,rot=t*(j%2?-.18:.22)+j*.62;
        ctx.beginPath();ctx.arc(0,0,radius,rot,rot+Math.PI*1.44);
        ctx.strokeStyle=j%2?'#a9bfffbb':'#edacffcc';
        ctx.lineWidth=2+(j%3)*1.5;ctx.shadowColor='#d98aff';
        ctx.shadowBlur=13;ctx.stroke();
      }
      ctx.restore();ctx.shadowBlur=0;
      // Kaien's own six-frame atlas, used in combat; no static loading poster.
      const img=typeof V41_IMG!=='undefined'?V41_IMG[8]:null;
      if(img&&(img.naturalWidth||img.width)){
        const fr=Math.floor(t*6)%6;
        const s=3.35,bob=Math.sin(t*2)*5;
        ctx.imageSmoothingEnabled=false;
        ctx.shadowColor='#dbabff';ctx.shadowBlur=16;
        ctx.drawImage(img,fr*136,0,136,138,320,185+bob,136*s,138*s);
        ctx.shadowBlur=0;
      }
    }catch(_){/* Keep original loader working if an atlas hasn't decoded. */}
  }
  raf=requestAnimationFrame(frame);
})();

v45Boot();
v46Boot();
startMenuFx();

