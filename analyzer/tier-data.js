(function(root){
"use strict";
const api=(function (data) {
  const colors = {'S-Tier':[0,242,255],'A-Tier':[0,242,143],'B-Tier':[255,234,0],
    'C-Tier':[255,143,0],'D-Tier':[226,85,0],'F-Tier':[139,139,148]};
  const comparable = value => String(value ?? '').normalize('NFKC').replace(/\*$/,'').trim().toLowerCase();
  const byName = new Map(data.nodes.map(node => [comparable(node.name),node]));
  const [specialSection] = data.SPECIAL_SECTIONS;
  return {
    SPECIAL_SECTIONS:data.SPECIAL_SECTIONS,TIERS:data.TIERS,TIER_COLORS:colors,
    findTier(name) {
      const node = byName.get(comparable(name));
      if (!node) return null;
      if (node.tier === 'Special') {
        return {name:specialSection.name,subname:specialSection.subname,color:[...specialSection.color]};
      }
      const key = node.tier + '-Tier';
      return {name:key,color:[...colors[key]]};
    },
  };
})({
  "TIERS": {
    "S-Tier": [
      "Tyana Pass",
      "Alator",
      "Callisto",
      "Cytherean",
      "Xini",
      "Munio"
    ],
    "A-Tier": [
      "Sinai",
      "Seimeni*",
      "Casta*",
      "Cinxia"
    ],
    "B-Tier": [
      "Spear",
      "Kadesh",
      "Akkad",
      "Kala-Azar",
      "Coba",
      "Lith",
      "Sechura*",
      "Larzac",
      "Belenus",
      "Taranis",
      "Hyf",
      "Oestrus"
    ],
    "C-Tier": [
      "Hydron",
      "Helene",
      "Ose",
      "Mithra",
      "Paimon",
      "Tessera*",
      "Odin",
      "Io",
      "Stephano",
      "Gulliver",
      "Romula",
      "Proteus",
      "Outer Terminus*"
    ],
    "D-Tier": [
      "Umbriel",
      "Cerberus",
      "Gaia",
      "Stöfler",
      "Sangeru",
      "Lares"
    ]
  },
  "SPECIAL_SECTIONS": [
    {
      "name": "Special",
      "subname": "Survival / Disruption",
      "color": [
        147,
        112,
        219
      ],
      "items": [
        "Malva",
        "Cameria",
        "Wahiba",
        "Zeugma",
        "Piscinas",
        "Amarna",
        "Ur",
        "Assur",
        "Zabala",
        "Kelashin",
        "Gabii",
        "Stickney",
        "Olympus",
        "Ophelia",
        "Palus",
        "Ganymede",
        "Apollodorus",
        "Titan",
        "Elara",
        "Laomedeia",
        "V Prime",
        "Draco",
        "Nimus",
        "Kappa",
        "Selkie",
        "Tycho",
        "Apollo",
        "Yuvarium",
        "Ani",
        "Mot",
        "Terrorem",
        "Taveuni",
        "Tamu"
      ]
    }
  ],
  "nodes": [
    {
      "name": "Callisto",
      "tier": "S"
    },
    {
      "name": "Sinai",
      "tier": "A"
    },
    {
      "name": "Io",
      "tier": "C"
    },
    {
      "name": "Umbriel",
      "tier": "D"
    },
    {
      "name": "Stephano",
      "tier": "C"
    },
    {
      "name": "Cytherean",
      "tier": "S"
    },
    {
      "name": "Xini",
      "tier": "S"
    },
    {
      "name": "Gulliver",
      "tier": "C"
    },
    {
      "name": "Romula",
      "tier": "C"
    },
    {
      "name": "Proteus",
      "tier": "C"
    },
    {
      "name": "Alator",
      "tier": "S"
    },
    {
      "name": "Kadesh",
      "tier": "B"
    },
    {
      "name": "Spear",
      "tier": "B"
    },
    {
      "name": "Tyana Pass",
      "tier": "S"
    },
    {
      "name": "Munio",
      "tier": "S"
    },
    {
      "name": "Mithra",
      "tier": "C"
    },
    {
      "name": "Taranis",
      "tier": "B"
    },
    {
      "name": "Belenus",
      "tier": "B"
    },
    {
      "name": "Casta",
      "tier": "A"
    },
    {
      "name": "Seimeni",
      "tier": "A"
    },
    {
      "name": "Cinxia",
      "tier": "A"
    },
    {
      "name": "Hydron",
      "tier": "C"
    },
    {
      "name": "Helene",
      "tier": "C"
    },
    {
      "name": "Odin",
      "tier": "C"
    },
    {
      "name": "Sechura",
      "tier": "B"
    },
    {
      "name": "Tessera",
      "tier": "C"
    },
    {
      "name": "Outer Terminus",
      "tier": "C"
    },
    {
      "name": "Cerberus",
      "tier": "D"
    },
    {
      "name": "Ose",
      "tier": "C"
    },
    {
      "name": "Paimon",
      "tier": "C"
    },
    {
      "name": "Larzac",
      "tier": "B"
    },
    {
      "name": "Rhea",
      "tier": "F"
    },
    {
      "name": "Lares",
      "tier": "D"
    },
    {
      "name": "Sangeru",
      "tier": "D"
    },
    {
      "name": "Akkad",
      "tier": "B"
    },
    {
      "name": "Kala-Azar",
      "tier": "B"
    },
    {
      "name": "Coba",
      "tier": "B"
    },
    {
      "name": "Lith",
      "tier": "B"
    },
    {
      "name": "Berehynia",
      "tier": "F"
    },
    {
      "name": "Oestrus",
      "tier": "B"
    },
    {
      "name": "Gaia",
      "tier": "D"
    },
    {
      "name": "Hyf",
      "tier": "B"
    },
    {
      "name": "Stöfler",
      "tier": "D"
    },
    {
      "name": "Malva",
      "tier": "Special"
    },
    {
      "name": "Tikal",
      "tier": "F"
    },
    {
      "name": "Cameria",
      "tier": "Special"
    },
    {
      "name": "Cholistan",
      "tier": "F"
    },
    {
      "name": "Wahiba",
      "tier": "Special"
    },
    {
      "name": "Memphis",
      "tier": "F"
    },
    {
      "name": "Zeugma",
      "tier": "Special"
    },
    {
      "name": "Caracol",
      "tier": "F"
    },
    {
      "name": "Piscinas",
      "tier": "Special"
    },
    {
      "name": "Amarna",
      "tier": "Special"
    },
    {
      "name": "Ur",
      "tier": "Special"
    },
    {
      "name": "Assur",
      "tier": "Special"
    },
    {
      "name": "Zabala",
      "tier": "Special"
    },
    {
      "name": "Yursa",
      "tier": "F"
    },
    {
      "name": "Kelashin",
      "tier": "Special"
    },
    {
      "name": "Gabii",
      "tier": "Special"
    },
    {
      "name": "Hieracon",
      "tier": "F"
    },
    {
      "name": "Stickney",
      "tier": "Special"
    },
    {
      "name": "Despina",
      "tier": "F"
    },
    {
      "name": "Augustus",
      "tier": "F"
    },
    {
      "name": "Olympus",
      "tier": "Special"
    },
    {
      "name": "Everest",
      "tier": "F"
    },
    {
      "name": "Ophelia",
      "tier": "Special"
    },
    {
      "name": "Palus",
      "tier": "Special"
    },
    {
      "name": "Ganymede",
      "tier": "Special"
    },
    {
      "name": "Apollodorus",
      "tier": "Special"
    },
    {
      "name": "Titan",
      "tier": "Special"
    },
    {
      "name": "Elara",
      "tier": "Special"
    },
    {
      "name": "Kiliken",
      "tier": "F"
    },
    {
      "name": "Laomedeia",
      "tier": "Special"
    },
    {
      "name": "V Prime",
      "tier": "Special"
    },
    {
      "name": "Draco",
      "tier": "Special"
    },
    {
      "name": "Nimus",
      "tier": "Special"
    },
    {
      "name": "Kappa",
      "tier": "Special"
    },
    {
      "name": "Selkie",
      "tier": "Special"
    },
    {
      "name": "Valefor",
      "tier": "F"
    },
    {
      "name": "Tycho",
      "tier": "Special"
    },
    {
      "name": "Apollo",
      "tier": "Special"
    },
    {
      "name": "Yuvarium",
      "tier": "Special"
    },
    {
      "name": "Ani",
      "tier": "Special"
    },
    {
      "name": "Mot",
      "tier": "Special"
    },
    {
      "name": "Terrorem",
      "tier": "Special"
    },
    {
      "name": "Taveuni",
      "tier": "Special"
    },
    {
      "name": "Tamu",
      "tier": "Special"
    },
    {
      "name": "Tuvul Commons",
      "tier": "F"
    },
    {
      "name": "Cambire",
      "tier": "F"
    }
  ]
});
if(typeof module==="object"&&module.exports)module.exports=api;
root.ArbitrationTierData=api;
})(typeof globalThis!=="undefined"?globalThis:this);
