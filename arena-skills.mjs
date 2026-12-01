// Duel Arena prototype profiles sourced from the exact Dota 1 v7.07b1 map.
// This is an explicitly scoped arena model, not the Warcraft III runtime.
// See assets/arena-SOURCE.txt for source fields and omitted mechanics.

const HERO_META = {
  "vengeful-spirit": {
    "moveSpeed": 295,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hvwd"
  },
  "zeus": {
    "moveSpeed": 290,
    "attackRange": 380,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hmbr"
  },
  "enchantress": {
    "moveSpeed": 320,
    "attackRange": 575,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Emoo"
  },
  "morphling": {
    "moveSpeed": 285,
    "attackRange": 350,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · O00P"
  },
  "crystal-maiden": {
    "moveSpeed": 280,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hjai"
  },
  "sven": {
    "moveSpeed": 325,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H001"
  },
  "naga-siren": {
    "moveSpeed": 330,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · HC49"
  },
  "earthshaker": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Otch"
  },
  "riki": {
    "moveSpeed": 320,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · HC92"
  },
  "lone-druid": {
    "moveSpeed": 325,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N01O"
  },
  "lina": {
    "moveSpeed": 290,
    "attackRange": 670,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H004"
  },
  "juggernaut": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Nbbc"
  },
  "silencer": {
    "moveSpeed": 290,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N01A"
  },
  "treant": {
    "moveSpeed": 285,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hamg"
  },
  "elder-titan": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · O015"
  },
  "keeper-of-the-light": {
    "moveSpeed": 330,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hblm"
  },
  "ursa": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Huth"
  },
  "ogre-magi": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hmkg"
  },
  "tinker": {
    "moveSpeed": 290,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ntin"
  },
  "natures-prophet": {
    "moveSpeed": 295,
    "attackRange": 650,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Emns"
  },
  "phantom-lancer": {
    "moveSpeed": 285,
    "attackRange": 225,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ogrh"
  },
  "tiny": {
    "moveSpeed": 285,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ucrl"
  },
  "techies": {
    "moveSpeed": 300,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00K"
  },
  "chen": {
    "moveSpeed": 310,
    "attackRange": 650,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00A"
  },
  "luna": {
    "moveSpeed": 325,
    "attackRange": 330,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E005"
  },
  "sniper": {
    "moveSpeed": 290,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Usyl"
  },
  "troll": {
    "moveSpeed": 290,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N016"
  },
  "shadow-shaman": {
    "moveSpeed": 285,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Orkn"
  },
  "io": {
    "moveSpeed": 320,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · O01F"
  },
  "brewmaster": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Npbm"
  },
  "centaur": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H000"
  },
  "bounty-hunter": {
    "moveSpeed": 320,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Naka"
  },
  "dragon-knight": {
    "moveSpeed": 295,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hlgr"
  },
  "anti-mage": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Edem"
  },
  "drow": {
    "moveSpeed": 310,
    "attackRange": 625,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Nbrn"
  },
  "omniknight": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Harf"
  },
  "beastmaster": {
    "moveSpeed": 305,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00D"
  },
  "jakiro": {
    "moveSpeed": 290,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E00P"
  },
  "alchemist": {
    "moveSpeed": 305,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N01I"
  },
  "mirana": {
    "moveSpeed": 290,
    "attackRange": 630,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N01V"
  },
  "storm-spirit": {
    "moveSpeed": 285,
    "attackRange": 480,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00S"
  },
  "huskar": {
    "moveSpeed": 295,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00Q"
  },
  "templar-assassin": {
    "moveSpeed": 310,
    "attackRange": 160,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E01Y"
  },
  "puck": {
    "moveSpeed": 290,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N00B"
  },
  "clockwerk": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00T"
  },
  "kunkka": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H06S"
  },
  "windrunner": {
    "moveSpeed": 290,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0EG"
  },
  "gyrocopter": {
    "moveSpeed": 315,
    "attackRange": 365,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02N"
  },
  "disruptor": {
    "moveSpeed": 295,
    "attackRange": 625,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02J"
  },
  "tusk": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02I"
  },
  "phoenix": {
    "moveSpeed": 280,
    "attackRange": 525,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02F"
  },
  "bristleback": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H008"
  },
  "rubick": {
    "moveSpeed": 290,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02X"
  },
  "ember-spirit": {
    "moveSpeed": 305,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0M0"
  },
  "legion-commander": {
    "moveSpeed": 330,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02K"
  },
  "skywrath-mage": {
    "moveSpeed": 325,
    "attackRange": 625,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H0DO"
  },
  "timbersaw": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E032"
  },
  "earth-spirit": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0MU"
  },
  "oracle": {
    "moveSpeed": 295,
    "attackRange": 620,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0MD"
  },
  "phantom-assassin": {
    "moveSpeed": 305,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ewar"
  },
  "medusa": {
    "moveSpeed": 275,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00V"
  },
  "night-stalker": {
    "moveSpeed": 295,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Udre"
  },
  "wraith-king": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · NC00"
  },
  "doom": {
    "moveSpeed": 285,
    "attackRange": 200,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC42"
  },
  "nyx": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U000"
  },
  "slardar": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC91"
  },
  "queen-of-pain": {
    "moveSpeed": 290,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC01"
  },
  "clinkz": {
    "moveSpeed": 290,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E004"
  },
  "faceless-void": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · EC45"
  },
  "viper": {
    "moveSpeed": 275,
    "attackRange": 575,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · EC77"
  },
  "razor": {
    "moveSpeed": 290,
    "attackRange": 475,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E002"
  },
  "lifestealer": {
    "moveSpeed": 320,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00C"
  },
  "pugna": {
    "moveSpeed": 330,
    "attackRange": 630,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00H"
  },
  "tidehunter": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ofar"
  },
  "bane": {
    "moveSpeed": 305,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Oshd"
  },
  "necrophos": {
    "moveSpeed": 280,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00E"
  },
  "pudge": {
    "moveSpeed": 280,
    "attackRange": 175,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00F"
  },
  "spirit-breaker": {
    "moveSpeed": 280,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · O00J"
  },
  "weaver": {
    "moveSpeed": 275,
    "attackRange": 425,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ubal"
  },
  "shadow-fiend": {
    "moveSpeed": 305,
    "attackRange": 525,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Nfir"
  },
  "sand-king": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00K"
  },
  "axe": {
    "moveSpeed": 310,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Opgh"
  },
  "bloodseeker": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Hvsh"
  },
  "abaddon": {
    "moveSpeed": 325,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Udea"
  },
  "spectre": {
    "moveSpeed": 290,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E01B"
  },
  "witch-doctor": {
    "moveSpeed": 300,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E01A"
  },
  "outworld-destroyer": {
    "moveSpeed": 315,
    "attackRange": 450,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00P"
  },
  "warlock": {
    "moveSpeed": 290,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E01C"
  },
  "meepo": {
    "moveSpeed": 330,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00I"
  },
  "dazzle": {
    "moveSpeed": 305,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N01W"
  },
  "underlord": {
    "moveSpeed": 290,
    "attackRange": 200,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N00R"
  },
  "undying": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00R"
  },
  "dark-seer": {
    "moveSpeed": 295,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00N"
  },
  "invoker": {
    "moveSpeed": 280,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H00U"
  },
  "enigma": {
    "moveSpeed": 290,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Uktl"
  },
  "batrider": {
    "moveSpeed": 300,
    "attackRange": 400,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · O016"
  },
  "ancient-apparition": {
    "moveSpeed": 285,
    "attackRange": 675,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0HP"
  },
  "slark": {
    "moveSpeed": 300,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · H071"
  },
  "terrorblade": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Eevi"
  },
  "leshrac": {
    "moveSpeed": 325,
    "attackRange": 575,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ekee"
  },
  "shadow-demon": {
    "moveSpeed": 290,
    "attackRange": 500,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · E02H"
  },
  "lich": {
    "moveSpeed": 295,
    "attackRange": 550,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · Ulic"
  },
  "death-prophet": {
    "moveSpeed": 320,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC76"
  },
  "lion": {
    "moveSpeed": 290,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC18"
  },
  "venomancer": {
    "moveSpeed": 280,
    "attackRange": 450,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · EC57"
  },
  "magnus": {
    "moveSpeed": 305,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC11"
  },
  "visage": {
    "moveSpeed": 285,
    "attackRange": 600,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · UC60"
  },
  "chaos-knight": {
    "moveSpeed": 325,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U00A"
  },
  "winter-wyvern": {
    "moveSpeed": 285,
    "attackRange": 425,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0M7"
  },
  "arc-warden": {
    "moveSpeed": 285,
    "attackRange": 625,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · N0MK"
  },
  "lycan": {
    "moveSpeed": 315,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U008"
  },
  "broodmother": {
    "moveSpeed": 285,
    "attackRange": 150,
    "source": "v7.07b1 UnitBalance.spd / UnitWeapons.rangeN1 · U006"
  }
};

const SKILLS = {
  "lina": [
    {
      "id": "A01F",
      "name": "Dragon Slave",
      "key": "Q",
      "type": "damage",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        100,
        110,
        120,
        130
      ],
      "cooldown": [
        11,
        10,
        9,
        8
      ],
      "damage": [
        85,
        165,
        245,
        325
      ],
      "duration": [
        0,
        0,
        0,
        0
      ],
      "range": [
        800,
        800,
        800,
        800
      ],
      "damageType": "magical",
      "description": "Magical damage to the opponent in range. The arena approximates the line projectile as a single-target impact.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A01F"
    },
    {
      "id": "A027",
      "name": "Light Strike Array",
      "key": "W",
      "type": "stun",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        100,
        115,
        130,
        145
      ],
      "cooldown": [
        13,
        11,
        9,
        7
      ],
      "damage": [
        110,
        160,
        210,
        260
      ],
      "duration": [
        1.3,
        1.6,
        1.9,
        2.2
      ],
      "range": [
        700,
        700,
        700,
        700
      ],
      "damageType": "magical",
      "description": "Magical burst and stun. The arena approximates the ground-targeted area as a targeted impact; ground aiming and the 0.5s effect delay are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A027"
    },
    {
      "id": "A01P",
      "name": "Laguna Blade",
      "key": "R",
      "type": "damage",
      "maxRank": 3,
      "ultimate": true,
      "levelRequirements": [
        6,
        12,
        18
      ],
      "mana": [
        250,
        400,
        550
      ],
      "cooldown": [
        70,
        60,
        50
      ],
      "damage": [
        500,
        700,
        900
      ],
      "duration": [
        0,
        0,
        0
      ],
      "range": [
        600,
        600,
        600
      ],
      "damageType": "magical",
      "description": "Base magical burst. Fiery Soul supercharge, stored Fiery Soul stacks, talents and Scepter upgrades are excluded; the 0.25s effect delay is approximated as instant.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A01P"
    }
  ],
  "sven": [
    {
      "id": "A190",
      "name": "Storm Bolt",
      "key": "Q",
      "type": "stun",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        110,
        120,
        130,
        140
      ],
      "cooldown": [
        18,
        16,
        14,
        12
      ],
      "damage": [
        95,
        170,
        245,
        320
      ],
      "duration": [
        1.25,
        1.5,
        1.75,
        2
      ],
      "range": [
        600,
        600,
        600,
        600
      ],
      "damageType": "magical",
      "description": "Magical damage and stun against the opponent. Projectile travel, area splash, talents and Scepter follow-up attack are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A190"
    }
  ],
  "lion": [
    {
      "id": "A0X5",
      "name": "Impale",
      "key": "Q",
      "type": "stun",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        90,
        110,
        130,
        150
      ],
      "cooldown": [
        11,
        11,
        11,
        11
      ],
      "damage": [
        105,
        170,
        235,
        300
      ],
      "duration": [
        1.3,
        1.6,
        1.9,
        2.2
      ],
      "range": [
        650,
        650,
        650,
        650
      ],
      "damageType": "magical",
      "description": "Magical damage and stun. The line spike and launch animation are approximated as a single-target impact.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A0X5"
    },
    {
      "id": "A095",
      "name": "Finger of Death",
      "key": "R",
      "type": "damage",
      "maxRank": 3,
      "ultimate": true,
      "levelRequirements": [
        6,
        12,
        18
      ],
      "mana": [
        200,
        400,
        600
      ],
      "cooldown": [
        140,
        90,
        40
      ],
      "damage": [
        600,
        725,
        850
      ],
      "duration": [
        0,
        0,
        0
      ],
      "range": [
        900,
        900,
        900
      ],
      "damageType": "magical",
      "description": "Base magical burst at zero stored kill stacks. Kill-stack bonuses, Scepter upgrades and the 0.25s effect delay are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A095"
    }
  ],
  "crystal-maiden": [
    {
      "id": "A1E9",
      "name": "Crystal Nova",
      "key": "Q",
      "type": "slow",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        115,
        135,
        155,
        175
      ],
      "cooldown": [
        11,
        10,
        9,
        8
      ],
      "damage": [
        130,
        170,
        210,
        260
      ],
      "duration": [
        4.5,
        4.5,
        4.5,
        4.5
      ],
      "range": [
        700,
        700,
        700,
        700
      ],
      "damageType": "magical",
      "description": "Magical burst plus movement and attack-speed slow against the opponent. Area targeting, ground vision, talents and secondary units are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A1E9",
      "slowPercent": [
        20,
        30,
        40,
        50
      ],
      "slowAttackSpeed": [
        20,
        30,
        40,
        50
      ]
    }
  ],
  "zeus": [
    {
      "id": "A020",
      "name": "Arc Lightning",
      "key": "Q",
      "type": "damage",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        80,
        90,
        100,
        110
      ],
      "cooldown": [
        1.6,
        1.6,
        1.6,
        1.6
      ],
      "damage": [
        90,
        120,
        150,
        180
      ],
      "duration": [
        0,
        0,
        0,
        0
      ],
      "range": [
        800,
        800,
        800,
        800
      ],
      "damageType": "magical",
      "description": "One magical Arc Lightning hit on the opponent. Chain bounces, secondary units, Static Field and talents are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A020"
    },
    {
      "id": "A2WQ",
      "name": "Lightning Bolt",
      "key": "E",
      "type": "stun",
      "maxRank": 4,
      "ultimate": false,
      "levelRequirements": [
        1,
        3,
        5,
        7
      ],
      "mana": [
        120,
        125,
        130,
        135
      ],
      "cooldown": [
        9,
        8,
        7,
        6
      ],
      "damage": [
        140,
        220,
        300,
        380
      ],
      "duration": [
        0.35,
        0.35,
        0.35,
        0.35
      ],
      "range": [
        700,
        750,
        800,
        850
      ],
      "damageType": "magical",
      "description": "Magical damage and a 0.35s mini-stun. Ground targeting, True Sight, Static Field and talents are excluded.",
      "source": "v7.07b1 AbilityData / object strings / war3map.j · A2WQ"
    }
  ]
};

export const ARENA_SKILL_HERO_IDS = Object.freeze(Object.keys(SKILLS));

/** Raw Warcraft world-unit movement speed and basic-attack range. */
export function getArenaHeroMeta(heroId) {
 const value=HERO_META[heroId];
 return value ? {...value} : null;
}

/** A fresh profile copy: arena rank/cooldown edits never mutate the catalog. */
export function getArenaSkills(heroId) {
 return SKILLS[heroId] ? structuredClone(SKILLS[heroId]) : [];
}
