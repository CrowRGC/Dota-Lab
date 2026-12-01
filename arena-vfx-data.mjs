// Default-skin visual references from the exact7.07b1 map. See assets/arena-SOURCE.txt.
export const ARENA_VFX_META = {
  "version": "7.07b1",
  "skillCount": 9,
  "attackProjectileCount": 64,
  "defaultSkinsOnly": true,
  "source": "Exact map object-functions + constant-folded war3map.j",
  "mapSha256": "bc8d9cbf642fdf1a942f03988657cf263faa92b690467dd58fd4aad858910e40",
  "scope": "Original asset references with simplified single-target 3D presentation; presentation timing is not Warcraft III gameplay timing."
};

export const ARENA_SKILL_VFX = {
  "A01F": {
    "id": "A01F",
    "name": "Dragon Slave",
    "effects": [
      {
        "path": "units\\human\\phoenix\\phoenix.mdl",
        "attachment": "projectile",
        "duration": 0.7,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine",
        "travelSpeed": 1200
      }
    ],
    "source": "war3map.j U4H -> AWJ; default phoenix overrides the object-data missileart. Native projectile travels1200 Warcraft units/s.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNLinaDragon.blp",
    "animationTags": [
      "attack",
      "slam"
    ]
  },
  "A027": {
    "id": "A027",
    "name": "Light Strike Array",
    "effects": [
      {
        "path": "H\\Lina\\LightStrikeArrayPre.mdx",
        "attachment": "target",
        "duration": 0.5,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      },
      {
        "path": "H\\Lina\\LightStrikeArray.mdx",
        "attachment": "target",
        "duration": 1.5,
        "start": 0.5,
        "scale": 1.4,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "source": "war3map.j WFH creates LightStrikeArrayPre then TimerStart(.5,V9K); V9K creates LightStrikeArray and scales1.4 for default skin. The arena preserves these visual phases while damage remains immediate.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNSelfDestruct.blp",
    "animationTags": [
      "spell"
    ]
  },
  "A01P": {
    "id": "A01P",
    "name": "Laguna Blade",
    "effects": [
      {
        "path": "H\\Lina\\LagunaBladeFX.mdx",
        "attachment": "target",
        "duration": 1.2,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "lightning": {
      "type": "LINU",
      "texturePath": "Textures\\Lightnings\\Lightning02",
      "duration": 0.5,
      "attachment": "source-target",
      "sourceHeight": 85,
      "targetHeight": 85,
      "width": 40,
      "color": [
        1.0,
        1.0,
        1.0,
        1.0
      ],
      "segmentLength": 100,
      "noiseScale": 0.03,
      "textureScale": 0.1,
      "source": "Exact map Splats\\LightningData.slk LINU"
    },
    "source": "object-functions A01P targetart and lightningeffect LINU; HOI schedules gameplay damage after.25s. Native effect duration is interpreted for this renderer; talent/Scepter/skin upgrades are excluded.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNLinaBlade.blp",
    "animationTags": [
      "spell",
      "chain"
    ]
  },
  "A190": {
    "id": "A190",
    "name": "Storm Bolt",
    "effects": [
      {
        "path": "Abilities\\Spells\\Human\\StormBolt\\StormBoltMissile.mdl",
        "attachment": "projectile",
        "duration": 0.5,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      },
      {
        "path": "Abilities\\Spells\\Human\\StormBolt\\StormBoltMissile.mdl",
        "attachment": "target",
        "duration": 1.2,
        "start": 0.5,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "source": "war3map.j EZM default BK9 StormBoltMissile.mdl, attached twice to target origin; A190 has native attack,two cast animation. Arena projectile travel time is cosmetic and does not delay engine damage.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNStormBolt.blp",
    "animationTags": [
      "attack",
      "two"
    ]
  },
  "A0X5": {
    "id": "A0X5",
    "name": "Impale",
    "effects": [
      {
        "path": "Abilities\\Spells\\Undead\\Impale\\ImpaleMissTarget.mdl",
        "attachment": "projectile",
        "duration": 0.4,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine",
        "travelSpeed": 2000,
        "repeatAlongPath": true,
        "spacing": 150
      },
      {
        "path": "Abilities\\Spells\\Undead\\Impale\\ImpaleHitTarget.mdl",
        "attachment": "target",
        "duration": 1.2,
        "start": 0.35,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "source": "war3map.j IUN -> PSE default PWE/PXE. PSE creates the spike path at150-unit spacing; IUN passes2000 projectile speed. Arena uses its single-target combat rules.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNImpale.blp",
    "animationTags": [
      "spell"
    ]
  },
  "A095": {
    "id": "A095",
    "name": "Finger of Death",
    "effects": [
      {
        "path": "Abilities\\Spells\\Demon\\DemonBoltImpact\\DemonBoltImpact.mdl",
        "attachment": "target",
        "duration": 1.5,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "lightning": {
      "type": "LIOU",
      "texturePath": "Textures\\Lightnings\\LightningRed.blp",
      "duration": 0.5,
      "attachment": "source-target",
      "sourceHeight": 65,
      "targetHeight": 85,
      "hold": 0.3,
      "fade": 0.2,
      "width": 48,
      "color": [
        1.0,
        0.5490196078431373,
        0.1568627450980392,
        1.0
      ],
      "segmentLength": 100,
      "noiseScale": 0.034,
      "textureScale": 0.4,
      "source": "Exact map Splats\\LightningData.slk LIOU"
    },
    "source": "war3map.j IUI default ATI LIOU and IM DemonBoltImpact; IAN -> VAD(source65,target85,hold.3,fade.2). Fresh duel has no kill stacks/Scepter effects.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNLionFinger.blp",
    "animationTags": [
      "spell",
      "chain"
    ]
  },
  "A1E9": {
    "id": "A1E9",
    "name": "Crystal Nova",
    "effects": [
      {
        "path": "war3mapImported\\IceNova.mdx",
        "attachment": "target",
        "duration": 2.2,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "source": "war3map.j V7H default LYG war3mapImported\\IceNova.mdx; AddSpecialEffect at spell target. Alternate skins excluded.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNCMNova.blp",
    "animationTags": [
      "spell"
    ]
  },
  "A020": {
    "id": "A020",
    "name": "Arc Lightning",
    "effects": [
      {
        "path": "Abilities\\Weapons\\Bolt\\BoltImpact.mdl",
        "attachment": "target",
        "duration": 1.0,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "lightning": {
      "type": "ZARC",
      "texturePath": "Textures\\Lightnings\\Lightning.blp",
      "duration": 0.6,
      "attachment": "source-target",
      "sourceHeight": 85,
      "targetHeight": 85,
      "hold": 0.3,
      "fade": 0.3,
      "width": 40,
      "color": [
        1.0,
        1.0,
        1.0,
        1.0
      ],
      "segmentLength": 100,
      "noiseScale": 0.03,
      "textureScale": 0.1,
      "source": "Exact map Splats\\LightningData.slk ZARC"
    },
    "source": "war3map.j RNM default ATI ZARC and ROM BoltImpact -> O9E -> N5E -> VAD(source85,target85,hold.3,fade.3). Only one enemy exists in this arena, so no further chain bounces.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNZeusArc.blp",
    "animationTags": [
      "spell",
      "chain",
      "throw"
    ]
  },
  "A2WQ": {
    "id": "A2WQ",
    "name": "Lightning Bolt",
    "effects": [
      {
        "path": "Abilities\\Weapons\\Bolt\\BoltImpact.mdl",
        "attachment": "target",
        "duration": 1.1,
        "start": 0,
        "scale": 1,
        "timing": "visual duration; combat uses the arena engine"
      }
    ],
    "lightning": {
      "type": "ZBOL",
      "texturePath": "Textures\\Lightnings\\Lightning.blp",
      "duration": 0.5,
      "attachment": "sky-target",
      "sourceHeight": 85,
      "targetHeight": 85,
      "width": 40,
      "color": [
        1.0,
        1.0,
        1.0,
        1.0
      ],
      "segmentLength": 100,
      "noiseScale": 0.03,
      "textureScale": 0.1,
      "source": "Exact map Splats\\LightningData.slk ZBOL"
    },
    "source": "war3map.j RFM casts dummy A3FR, whose object-data lightningeffect is ZBOL and targetart BoltImpact. Ground targeting/vision and native projectile timing are outside the arena model.",
    "iconPath": "ReplaceableTextures\\CommandButtons\\BTNZeusBolt.blp",
    "animationTags": [
      "spell"
    ]
  }
};

export const ARENA_ATTACK_VFX = {
  "lina": {
    "path": "war3mapImported\\LinaHandAttachments.mdl",
    "variantPaths": [
      "war3mapImported\\LinaHandAttachments.mdl"
    ],
    "speed": 1000.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions H004 missileart/missilespeed/missilearc"
  },
  "viper": {
    "path": "Abilities\\Spells\\Items\\OrbVenom\\OrbVenomMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Items\\OrbVenom\\OrbVenomMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions EC77 missileart/missilespeed/missilearc"
  },
  "bane": {
    "path": "Abilities\\Weapons\\VoidWalkerMissile\\VoidWalkerMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\VoidWalkerMissile\\VoidWalkerMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Oshd missileart/missilespeed/missilearc"
  },
  "shadow-fiend": {
    "path": "war3mapImported\\BlackDragonMissile.mdl",
    "variantPaths": [
      "war3mapImported\\BlackDragonMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.08,
    "source": "v7.07b1 object-functions Nfir missileart/missilespeed/missilearc"
  },
  "enigma": {
    "path": "Abilities\\Weapons\\SpiritOfVengeanceMissile\\SpiritOfVengeanceMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\SpiritOfVengeanceMissile\\SpiritOfVengeanceMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Uktl missileart/missilespeed/missilearc"
  },
  "ancient-apparition": {
    "path": "war3mapImported\\SoulMissile.mdl",
    "variantPaths": [
      "war3mapImported\\SoulMissile.mdl"
    ],
    "speed": 1250.0,
    "arc": 0.05,
    "source": "v7.07b1 object-functions N0HP missileart/missilespeed/missilearc"
  },
  "death-prophet": {
    "path": "Abilities\\Weapons\\DragonHawkMissile\\DragonHawkMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DragonHawkMissile\\DragonHawkMissile.mdl"
    ],
    "speed": 1000.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions UC76 missileart/missilespeed/missilearc"
  },
  "venomancer": {
    "path": "Abilities\\Weapons\\ChimaeraAcidMissile\\ChimaeraAcidMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\ChimaeraAcidMissile\\ChimaeraAcidMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions EC57 missileart/missilespeed/missilearc"
  },
  "vengeful-spirit": {
    "path": "units\\nightelf\\Vengeance\\Vengeance.mdl",
    "variantPaths": [
      "units\\nightelf\\Vengeance\\Vengeance.mdl"
    ],
    "speed": 1500.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Hvwd missileart/missilespeed/missilearc"
  },
  "zeus": {
    "path": "Abilities\\Weapons\\GryphonRiderMissile\\GryphonRiderMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\GryphonRiderMissile\\GryphonRiderMissile.mdl"
    ],
    "speed": 1100.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Hmbr missileart/missilespeed/missilearc"
  },
  "enchantress": {
    "path": "Abilities\\Weapons\\Dryadmissile\\Dryadmissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Dryadmissile\\Dryadmissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions Emoo missileart/missilespeed/missilearc"
  },
  "morphling": {
    "path": "Abilities\\Weapons\\SeaElementalMissile\\SeaElementalMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\SeaElementalMissile\\SeaElementalMissile.mdl"
    ],
    "speed": 1300.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions O00P missileart/missilespeed/missilearc"
  },
  "crystal-maiden": {
    "path": "Abilities\\Spells\\Undead\\DarkRitual\\DarkRitualTarget.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Undead\\DarkRitual\\DarkRitualTarget.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Hjai missileart/missilespeed/missilearc"
  },
  "lone-druid": {
    "path": "Abilities\\Weapons\\RexxarMissile\\RexxarMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\RexxarMissile\\RexxarMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions N01O missileart/missilespeed/missilearc"
  },
  "silencer": {
    "path": "Abilities\\Weapons\\BloodElfSpellThiefMISSILE\\BloodElfSpellThiefMISSILE.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\BloodElfSpellThiefMISSILE\\BloodElfSpellThiefMISSILE.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions N01A missileart/missilespeed/missilearc"
  },
  "keeper-of-the-light": {
    "path": "Abilities\\Weapons\\FaerieDragonMissile\\FaerieDragonMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\FaerieDragonMissile\\FaerieDragonMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions Hblm missileart/missilespeed/missilearc"
  },
  "tinker": {
    "path": "Abilities\\Spells\\Orc\\LightningBolt\\LightningBoltMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Orc\\LightningBolt\\LightningBoltMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Ntin missileart/missilespeed/missilearc"
  },
  "natures-prophet": {
    "path": "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl"
    ],
    "speed": 1125.0,
    "arc": 0.1,
    "source": "v7.07b1 object-functions Emns missileart/missilespeed/missilearc"
  },
  "techies": {
    "path": "Abilities\\Weapons\\Mortar\\MortarMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Mortar\\MortarMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.35,
    "source": "v7.07b1 object-functions H00K missileart/missilespeed/missilearc"
  },
  "chen": {
    "path": "Abilities\\Weapons\\FarseerMissile\\FarseerMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\FarseerMissile\\FarseerMissile.mdl"
    ],
    "speed": 1100.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions H00A missileart/missilespeed/missilearc"
  },
  "luna": {
    "path": "Abilities\\Weapons\\SentinelMissile\\SentinelMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\SentinelMissile\\SentinelMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E005 missileart/missilespeed/missilearc"
  },
  "sniper": {
    "path": "Abilities\\Weapons\\Rifle\\RifleImpact.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Rifle\\RifleImpact.mdl"
    ],
    "speed": 3000.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Usyl missileart/missilespeed/missilearc"
  },
  "troll": {
    "path": "Abilities\\Weapons\\Axe\\AxeMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Axe\\AxeMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions N016 missileart/missilespeed/missilearc"
  },
  "shadow-shaman": {
    "path": "Abilities\\Weapons\\ShadowHunterMissile\\ShadowHunterMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\ShadowHunterMissile\\ShadowHunterMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions Orkn missileart/missilespeed/missilearc"
  },
  "io": {
    "path": "Abilities\\Spells\\NightElf\\SpiritOfVengeance\\SpiritOfVengeanceBirthMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\NightElf\\SpiritOfVengeance\\SpiritOfVengeanceBirthMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions O01F missileart/missilespeed/missilearc"
  },
  "drow": {
    "path": "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl"
    ],
    "speed": 1250.0,
    "arc": 0.05,
    "source": "v7.07b1 object-functions Nbrn missileart/missilespeed/missilearc"
  },
  "jakiro": {
    "path": "Abilities\\Spells\\Other\\ForkedLightning\\ForkedLightningTarget.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Other\\ForkedLightning\\ForkedLightningTarget.mdl"
    ],
    "speed": 1100.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E00P missileart/missilespeed/missilearc"
  },
  "mirana": {
    "path": "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions N01V missileart/missilespeed/missilearc"
  },
  "storm-spirit": {
    "path": "war3mapImported\\BlueMissile.mdl",
    "variantPaths": [
      "war3mapImported\\BlueMissile.mdl"
    ],
    "speed": 1100.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions H00S missileart/missilespeed/missilearc"
  },
  "huskar": {
    "path": "abilities\\weapons\\huntermissile\\huntermissile.mdl",
    "variantPaths": [
      "abilities\\weapons\\huntermissile\\huntermissile.mdl"
    ],
    "speed": 1400.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions H00Q missileart/missilespeed/missilearc"
  },
  "templar-assassin": {
    "path": "Abilities\\Weapons\\WardenMissile\\WardenMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\WardenMissile\\WardenMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E01Y missileart/missilespeed/missilearc"
  },
  "puck": {
    "path": "Abilities\\Weapons\\FaerieDragonMissile\\FaerieDragonMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\FaerieDragonMissile\\FaerieDragonMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions N00B missileart/missilespeed/missilearc"
  },
  "windrunner": {
    "path": "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Arrow\\ArrowMissile.mdl"
    ],
    "speed": 1250.0,
    "arc": 0.05,
    "source": "v7.07b1 object-functions N0EG missileart/missilespeed/missilearc"
  },
  "gyrocopter": {
    "path": "Abilities\\Weapons\\Rifle\\RifleImpact.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\Rifle\\RifleImpact.mdl"
    ],
    "speed": 3000.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E02N missileart/missilespeed/missilearc"
  },
  "disruptor": {
    "path": "Abilities\\Spells\\Human\\StormBolt\\StormBoltMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Human\\StormBolt\\StormBoltMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E02J missileart/missilespeed/missilearc"
  },
  "tusk": {
    "path": "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E02I missileart/missilespeed/missilearc"
  },
  "phoenix": {
    "path": "war3mapImported\\Phoenix_Missile_smaller.mdl",
    "variantPaths": [
      "war3mapImported\\Phoenix_Missile_smaller.mdl"
    ],
    "speed": 1100.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions E02F missileart/missilespeed/missilearc"
  },
  "rubick": {
    "path": "Abilities\\Weapons\\PriestMissile\\PriestMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\PriestMissile\\PriestMissile.mdl"
    ],
    "speed": 1125.0,
    "arc": 0.1,
    "source": "v7.07b1 object-functions E02X missileart/missilespeed/missilearc"
  },
  "legion-commander": {
    "path": "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E02K missileart/missilespeed/missilearc"
  },
  "skywrath-mage": {
    "path": "Abilities\\Weapons\\DragonHawkMissile\\DragonHawkMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DragonHawkMissile\\DragonHawkMissile.mdl"
    ],
    "speed": 1000.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions H0DO missileart/missilespeed/missilearc"
  },
  "timbersaw": {
    "path": "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\DemonHunterMissile\\DemonHunterMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E032 missileart/missilespeed/missilearc"
  },
  "oracle": {
    "path": "Abilities\\Weapons\\PriestMissile\\PriestMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\PriestMissile\\PriestMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions N0MD missileart/missilespeed/missilearc"
  },
  "phantom-assassin": {
    "path": "Abilities\\Weapons\\WardenMissile\\WardenMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\WardenMissile\\WardenMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions Ewar missileart/missilespeed/missilearc"
  },
  "medusa": {
    "path": "Abilities\\Weapons\\NagaArrowMissile\\NagaArrowMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\NagaArrowMissile\\NagaArrowMissile.mdl",
      "Abilities\\Weapons\\NagaArrowMissile\\NagaArrowMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.08,
    "source": "v7.07b1 object-functions H00V missileart/missilespeed/missilearc"
  },
  "queen-of-pain": {
    "path": "war3mapImported\\KnifeMissile.mdl",
    "variantPaths": [
      "war3mapImported\\KnifeMissile.mdl"
    ],
    "speed": 1500.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions UC01 missileart/missilespeed/missilearc"
  },
  "clinkz": {
    "path": "Abilities\\Weapons\\MoonPriestessMissile\\MoonPriestessMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\MoonPriestessMissile\\MoonPriestessMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions E004 missileart/missilespeed/missilearc"
  },
  "razor": {
    "path": "Abilities\\Spells\\Demon\\DemonBoltImpact\\DemonBoltImpact.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Demon\\DemonBoltImpact\\DemonBoltImpact.mdl"
    ],
    "speed": 2000.0,
    "arc": 0.05,
    "source": "v7.07b1 object-functions E002 missileart/missilespeed/missilearc"
  },
  "pugna": {
    "path": "Abilities\\Weapons\\GreenDragonMissile\\GreenDragonMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\GreenDragonMissile\\GreenDragonMissile.mdl",
      "Abilities\\Weapons\\IllidanMissile\\IllidanMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions H00H missileart/missilespeed/missilearc"
  },
  "necrophos": {
    "path": "Abilities\\Spells\\Undead\\OrbOfDeath\\AnnihilationMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Undead\\OrbOfDeath\\AnnihilationMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions U00E missileart/missilespeed/missilearc"
  },
  "weaver": {
    "path": "Abilities\\Weapons\\CryptFiendMissile\\CryptFiendMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\CryptFiendMissile\\CryptFiendMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Ubal missileart/missilespeed/missilearc"
  },
  "witch-doctor": {
    "path": "Abilities\\Weapons\\WitchDoctorMissile\\WitchDoctorMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\WitchDoctorMissile\\WitchDoctorMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions E01A missileart/missilespeed/missilearc"
  },
  "outworld-destroyer": {
    "path": "Abilities\\Weapons\\AvengerMissile\\AvengerMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\AvengerMissile\\AvengerMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions U00P missileart/missilespeed/missilearc"
  },
  "warlock": {
    "path": "Abilities\\Weapons\\VengeanceMissile\\VengeanceMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\VengeanceMissile\\VengeanceMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions E01C missileart/missilespeed/missilearc"
  },
  "dazzle": {
    "path": "Abilities\\Weapons\\WingedSerpentMissile\\WingedSerpentMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\WingedSerpentMissile\\WingedSerpentMissile.mdl"
    ],
    "speed": 1200.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions N01W missileart/missilespeed/missilearc"
  },
  "invoker": {
    "path": "Abilities\\Weapons\\BloodElfMissile\\BloodElfMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\BloodElfMissile\\BloodElfMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions H00U missileart/missilespeed/missilearc"
  },
  "batrider": {
    "path": "Abilities\\Weapons\\BatTrollMissile\\BatTrollMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\BatTrollMissile\\BatTrollMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.15,
    "source": "v7.07b1 object-functions O016 missileart/missilespeed/missilearc"
  },
  "terrorblade": {
    "path": "Abilities\\Weapons\\IllidanMissile\\IllidanMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\IllidanMissile\\IllidanMissile.mdl",
      "Abilities\\Weapons\\IllidanMissile\\IllidanMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Eevi missileart/missilespeed/missilearc"
  },
  "leshrac": {
    "path": "Abilities\\Weapons\\KeeperGroveMissile\\KeeperGroveMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\KeeperGroveMissile\\KeeperGroveMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.1,
    "source": "v7.07b1 object-functions Ekee missileart/missilespeed/missilearc"
  },
  "shadow-demon": {
    "path": "war3mapImported\\EredarMissile.mdl",
    "variantPaths": [
      "war3mapImported\\EredarMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions E02H missileart/missilespeed/missilearc"
  },
  "lich": {
    "path": "Abilities\\Weapons\\LichMissile\\LichMissile.mdl",
    "variantPaths": [
      "Abilities\\Weapons\\LichMissile\\LichMissile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions Ulic missileart/missilespeed/missilearc"
  },
  "lion": {
    "path": "war3mapImported\\Warlock_Projectile.mdl",
    "variantPaths": [
      "war3mapImported\\Warlock_Projectile.mdl"
    ],
    "speed": 900.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions UC18 missileart/missilespeed/missilearc"
  },
  "visage": {
    "path": "Abilities\\Spells\\Other\\BlackArrow\\BlackArrowMissile.mdl",
    "variantPaths": [
      "Abilities\\Spells\\Other\\BlackArrow\\BlackArrowMissile.mdl"
    ],
    "speed": 1400.0,
    "arc": 0.0,
    "source": "v7.07b1 object-functions UC60 missileart/missilespeed/missilearc"
  },
  "winter-wyvern": {
    "path": "war3mapImported\\WinterWyvernMissile.mdl",
    "variantPaths": [
      "war3mapImported\\WinterWyvernMissile.mdl"
    ],
    "speed": 700.0,
    "arc": 0.1,
    "source": "v7.07b1 object-functions N0M7 missileart/missilespeed/missilearc"
  },
  "arc-warden": {
    "path": "war3mapImported\\GnollMissile.mdl",
    "variantPaths": [
      "war3mapImported\\GnollMissile.mdl"
    ],
    "speed": 800.0,
    "arc": 0.1,
    "source": "v7.07b1 object-functions N0MK missileart/missilespeed/missilearc"
  }
};

export function getArenaSkillVfx(abilityId){return ARENA_SKILL_VFX[abilityId]?structuredClone(ARENA_SKILL_VFX[abilityId]):null;}
export function getArenaAttackVfx(heroId){return ARENA_ATTACK_VFX[heroId]?{...ARENA_ATTACK_VFX[heroId]}:null;}
