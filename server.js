const express = require("express");
const path = require("path");
const multer = require("multer");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;// --- BLOOD STRIKE (BC y Pases) ---
  {
    id: "bs-105-bc",
    game: "Blood Strike",
    category: "BC",
    label: "105 BC",
    salePriceVes: 880,
    salePriceUsd: 0.88,
    catalogItemId: "REEMPLAZAR_UUID_BS_105",
    hidden: false
  },const allowedPacks = [
  // --- BLOOD STRIKE (BC y Pases) ---
  {
    id: "bs-105-bc",
    game: "Blood Strike",
    category: "BC",
    label: "105 BC",
    salePriceVes: 880,
    salePriceUsd: 0.88,
    catalogItemId: "REEMPLAZAR_UUID_BS_105",
    hidden: false
  },
  {
    id: "bs-320-bc",
    game: "Blood Strike",
    category: "BC",
    label: "320 BC",
    salePriceVes: 2640,
    salePriceUsd: 2.64,
    catalogItemId: "REEMPLAZAR_UUID_BS_320",
    hidden: false
  },
  {
    id: "bs-540-bc",
    game: "Blood Strike",
    category: "BC",
    label: "540 BC",
    salePriceVes: 4400,
    salePriceUsd: 4.40,
    catalogItemId: "REEMPLAZAR_UUID_BS_540",
    hidden: false
  },
  {
    id: "bs-645-bc",
    game: "Blood Strike",
    category: "BC",
    label: "645 BC",
    salePriceVes: 5315,
    salePriceUsd: 5.32,
    catalogItemId: "REEMPLAZAR_UUID_BS_645",
    hidden: false
  },
  {
    id: "bs-860-bc",
    game: "Blood Strike",
    category: "BC",
    label: "860 BC",
    salePriceVes: 7090,
    salePriceUsd: 7.09,
    catalogItemId: "REEMPLAZAR_UUID_BS_860",
    hidden: false
  },
  {
    id: "bs-1100-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.100 BC",
    salePriceVes: 8800,
    salePriceUsd: 8.80,
    catalogItemId: "REEMPLAZAR_UUID_BS_1100",
    hidden: false
  },
  {
    id: "bs-1310-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.310 BC",
    salePriceVes: 10655,
    salePriceUsd: 10.66,
    catalogItemId: "REEMPLAZAR_UUID_BS_1310",
    hidden: false
  },
  {
    id: "bs-1640-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.640 BC",
    salePriceVes: 13315,
    salePriceUsd: 13.32,
    catalogItemId: "REEMPLAZAR_UUID_BS_1640",
    hidden: false
  },
  {
    id: "bs-2260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.260 BC",
    salePriceVes: 17590,
    salePriceUsd: 17.59,
    catalogItemId: "REEMPLAZAR_UUID_BS_2260",
    hidden: false
  },
  {
    id: "bs-2800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.800 BC",
    salePriceVes: 22195,
    salePriceUsd: 22.20,
    catalogItemId: "REEMPLAZAR_UUID_BS_2800",
    hidden: false
  },
  {
    id: "bs-3360-bc",
    game: "Blood Strike",
    category: "BC",
    label: "3.360 BC",
    salePriceVes: 26650,
    salePriceUsd: 26.65,
    catalogItemId: "REEMPLAZAR_UUID_BS_3360",
    hidden: false
  },
  {
    id: "bs-5800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "5.800 BC",
    salePriceVes: 43970,
    salePriceUsd: 43.97,
    catalogItemId: "REEMPLAZAR_UUID_BS_5800",
    hidden: false
  },
  {
    id: "bs-9160-bc",
    game: "Blood Strike",
    category: "BC",
    label: "9.160 BC",
    salePriceVes: 71065,
    salePriceUsd: 71.07,
    catalogItemId: "REEMPLAZAR_UUID_BS_9160",
    hidden: false
  },
  {
    id: "bs-10260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "10.260 BC",
    salePriceVes: 79945,
    salePriceUsd: 79.95,
    catalogItemId: "REEMPLAZAR_UUID_BS_10260",
    hidden: false
  },
  {
    id: "bs-17400-bc",
    game: "Blood Strike",
    category: "BC",
    label: "17.400 BC",
    salePriceVes: 133240,
    salePriceUsd: 133.24,
    catalogItemId: "REEMPLAZAR_UUID_BS_17400",
    hidden: false
  },
  {
    id: "bs-23200-bc",
    game: "Blood Strike",
    category: "BC",
    label: "23.200 BC",
    salePriceVes: 177655,
    salePriceUsd: 177.66,
    catalogItemId: "REEMPLAZAR_UUID_BS_23200",
    hidden: false
  },
  {
    id: "bs-29000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "29.000 BC",
    salePriceVes: 222070,
    salePriceUsd: 222.07,
    catalogItemId: "REEMPLAZAR_UUID_BS_29000",
    hidden: false
  },
  {
    id: "bs-58000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "58.000 BC",
    salePriceVes: 444140,
    salePriceUsd: 444.14,
    catalogItemId: "REEMPLAZAR_UUID_BS_58000",
    hidden: false
  },
  {
    id: "bs-lucky-bag-week",
    game: "Blood Strike",
    category: "Pases",
    label: "Lucky Bag Week",
    salePriceVes: 955,
    salePriceUsd: 0.96,
    catalogItemId: "REEMPLAZAR_UUID_BS_LUCKY_BAG",
    hidden: false
  },
  {
    id: "bs-season-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Season Pass",
    salePriceVes: 1040,
    salePriceUsd: 1.04,
    catalogItemId: "REEMPLAZAR_UUID_BS_SEASON_PASS",
    hidden: false
  },
  {
    id: "bs-level-up-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Level Up Pass",
    salePriceVes: 1940,
    salePriceUsd: 1.94,
    catalogItemId: "REEMPLAZAR_UUID_BS_LEVEL_UP",
    hidden: false
  },
  {
    id: "bs-strike-pass-elite",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Elite",
    salePriceVes: 3765,
    salePriceUsd: 3.77,
    catalogItemId: "REEMPLAZAR_UUID_BS_ELITE",
    hidden: false
  },
  {
    id: "bs-strike-pass-premium",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Premium",
    salePriceVes: 8610,
    salePriceUsd: 8.61,
    catalogItemId: "REEMPLAZAR_UUID_BS_PREMIUM",
    hidden: false
  },

  // --- ARENA BREAKOUT GLOBAL (Bonos y Pases) ---
  {
    id: "ab-66-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "66 Bonds",
    salePriceUsd: 0.95,
    salePriceVes: 1060,
    catalogItemId: "REEMPLAZAR_UUID_AB_66",
    hidden: false
  },
  {
    id: "ab-335-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "335 Bonds",
    salePriceUsd: 4.65,
    salePriceVes: 5000,
    catalogItemId: "REEMPLAZAR_UUID_AB_335",
    hidden: false
  },
  {
    id: "ab-675-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "675 Bonds",
    salePriceUsd: 9.15,
    salePriceVes: 10000,
    catalogItemId: "REEMPLAZAR_UUID_AB_675",
    hidden: false
  },
  {
    id: "ab-monthly-advanced",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Advanced",
    salePriceUsd: 1.05,
    salePriceVes: 1170,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_ADV",
    hidden: false
  },
  {
    id: "ab-monthly-premium",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Premium",
    salePriceUsd: 4.10,
    salePriceVes: 4270,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_PREM",
    hidden: false
  },

  // --- HONOR OF KINGS GLOBAL (Tokens y Tarjetas) ---
  {
    id: "hok-16-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "16 Tokens",
    salePriceUsd: 0.22,
    salePriceVes: 245,
    catalogItemId: "REEMPLAZAR_UUID_HOK_16",
    hidden: false
  },
  {
    id: "hok-80-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "80 Tokens",
    salePriceUsd: 1.02,
    salePriceVes: 1140,
    catalogItemId: "REEMPLAZAR_UUID_HOK_80",
    hidden: false
  },
  {
    id: "hok-240-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "240 Tokens",
    salePriceUsd: 3.00,
    salePriceVes: 3150,
    catalogItemId: "REEMPLAZAR_UUID_HOK_240",
    hidden: false
  },
  {
    id: "hok-400-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "400 Tokens",
    salePriceUsd: 4.95,
    salePriceVes: 5300,
    catalogItemId: "REEMPLAZAR_UUID_HOK_400",
    hidden: false
  },
  {
    id: "hok-560-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "560 Tokens",
    salePriceUsd: 6.90,
    salePriceVes: 7325,
    catalogItemId: "REEMPLAZAR_UUID_HOK_560",
    hidden: false
  },
  {
    id: "hok-830-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "830 Tokens",
    salePriceUsd: 9.75,
    salePriceVes: 10170,
    catalogItemId: "REEMPLAZAR_UUID_HOK_830",
    hidden: false
  },
  {
    id: "hok-weekly-card",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card",
    salePriceUsd: 1.12,
    salePriceVes: 1250,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY",
    hidden: false
  },
  {
    id: "hok-weekly-card-plus",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card Plus",
    salePriceUsd: 3.30,
    salePriceVes: 3400,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY_PLUS",
    hidden: false
  },

  // --- MOBILE LEGENDS GLOBAL (Diamantes y Pases) ---
  {
    id: "mlbb-86-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "86 Diamantes",
    salePriceUsd: 1.50,
    salePriceVes: 1675,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_86",
    hidden: false
  },
  {
    id: "mlbb-172-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "172 Diamantes",
    salePriceUsd: 2.95,
    salePriceVes: 3190,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_172",
    hidden: false
  },
  {
    id: "mlbb-257-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "257 Diamantes",
    salePriceUsd: 4.10,
    salePriceVes: 4270,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_257",
    hidden: false
  },
  {
    id: "mlbb-343-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "343 Diamantes",
    salePriceUsd: 5.45,
    salePriceVes: 6075,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_343",
    hidden: false
  },
  {
    id: "mlbb-514-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "514 Diamantes",
    salePriceUsd: 8.10,
    salePriceVes: 9020,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_514",
    hidden: false
  },
  {
    id: "mlbb-elite-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Semanal",
    salePriceUsd: 0.95,
    salePriceVes: 1060,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_SEM",
    hidden: false
  },
  {
    id: "mlbb-pase-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Pase Semanal",
    salePriceUsd: 1.80,
    salePriceVes: 2010,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_PASE_SEM",
    hidden: false
  },
  {
    id: "mlbb-elite-mensual",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Mensual",
    salePriceUsd: 4.50,
    salePriceVes: 4080,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_MEN",
    hidden: false
  },
  {
    id: "mlbb-twilight-pass",
    game: "Mobile Legends",
    category: "Pases",
    label: "Twilight Pass",
    salePriceUsd: 9.15,
    salePriceVes: 10100,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_TWILIGHT",
    hidden: false
  }
];
  {
    id: "bs-320-bc",
    game: "Blood Strike",
    category: "BC",
    label: "320 BC",
    salePriceVes: 2640,
    salePriceUsd: 2.64,
    catalogItemId: "REEMPLAZAR_UUID_BS_320",
    hidden: false
  },
  {
    id: "bs-540-bc",
    game: "Blood Strike",
    category: "BC",
    label: "540 BC",
    salePriceVes: 4400,
    salePriceUsd: 4.40,
    catalogItemId: "REEMPLAZAR_UUID_BS_540",
    hidden: false
  },
  {
    id: "bs-645-bc",
    game: "Blood Strike",
    category: "BC",
    label: "645 BC",
    salePriceVes: 5315,
    salePriceUsd: 5.32,
    catalogItemId: "REEMPLAZAR_UUID_BS_645",
    hidden: false
  },
  {
    id: "bs-860-bc",
    game: "Blood Strike",
    category: "BC",
    label: "860 BC",
    salePriceVes: 7090,
    salePriceUsd: 7.09,
    catalogItemId: "REEMPLAZAR_UUID_BS_860",
    hidden: false
  },
  {
    id: "bs-1100-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.100 BC",
    salePriceVes: 8800,
    salePriceUsd: 8.80,
    catalogItemId: "REEMPLAZAR_UUID_BS_1100",
    hidden: false
  },
  {
    id: "bs-1310-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.310 BC",
    salePriceVes: 10655,
    salePriceUsd: 10.66,
    catalogItemId: "REEMPLAZAR_UUID_BS_1310",
    hidden: false
  },
  {
    id: "bs-1640-bc",
    game: "Blood Strike",
    category: "BC",
    label: "1.640 BC",
    salePriceVes: 13315,
    salePriceUsd: 13.32,
    catalogItemId: "REEMPLAZAR_UUID_BS_1640",
    hidden: false
  },
  {
    id: "bs-2260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.260 BC",
    salePriceVes: 17590,
    salePriceUsd: 17.59,
    catalogItemId: "REEMPLAZAR_UUID_BS_2260",
    hidden: false
  },
  {
    id: "bs-2800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "2.800 BC",
    salePriceVes: 22195,
    salePriceUsd: 22.20,
    catalogItemId: "REEMPLAZAR_UUID_BS_2800",
    hidden: false
  },
  {
    id: "bs-3360-bc",
    game: "Blood Strike",
    category: "BC",
    label: "3.360 BC",
    salePriceVes: 26650,
    salePriceUsd: 26.65,
    catalogItemId: "REEMPLAZAR_UUID_BS_3360",
    hidden: false
  },
  {
    id: "bs-5800-bc",
    game: "Blood Strike",
    category: "BC",
    label: "5.800 BC",
    salePriceVes: 43970,
    salePriceUsd: 43.97,
    catalogItemId: "REEMPLAZAR_UUID_BS_5800",
    hidden: false
  },
  {
    id: "bs-9160-bc",
    game: "Blood Strike",
    category: "BC",
    label: "9.160 BC",
    salePriceVes: 71065,
    salePriceUsd: 71.07,
    catalogItemId: "REEMPLAZAR_UUID_BS_9160",
    hidden: false
  },
  {
    id: "bs-10260-bc",
    game: "Blood Strike",
    category: "BC",
    label: "10.260 BC",
    salePriceVes: 79945,
    salePriceUsd: 79.95,
    catalogItemId: "REEMPLAZAR_UUID_BS_10260",
    hidden: false
  },
  {
    id: "bs-17400-bc",
    game: "Blood Strike",
    category: "BC",
    label: "17.400 BC",
    salePriceVes: 133240,
    salePriceUsd: 133.24,
    catalogItemId: "REEMPLAZAR_UUID_BS_17400",
    hidden: false
  },
  {
    id: "bs-23200-bc",
    game: "Blood Strike",
    category: "BC",
    label: "23.200 BC",
    salePriceVes: 177655,
    salePriceUsd: 177.66,
    catalogItemId: "REEMPLAZAR_UUID_BS_23200",
    hidden: false
  },
  {
    id: "bs-29000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "29.000 BC",
    salePriceVes: 222070,
    salePriceUsd: 222.07,
    catalogItemId: "REEMPLAZAR_UUID_BS_29000",
    hidden: false
  },
  {
    id: "bs-58000-bc",
    game: "Blood Strike",
    category: "BC",
    label: "58.000 BC",
    salePriceVes: 444140,
    salePriceUsd: 444.14,
    catalogItemId: "REEMPLAZAR_UUID_BS_58000",
    hidden: false
  },
  {
    id: "bs-lucky-bag-week",
    game: "Blood Strike",
    category: "Pases",
    label: "Lucky Bag Week",
    salePriceVes: 955,
    salePriceUsd: 0.96,
    catalogItemId: "REEMPLAZAR_UUID_BS_LUCKY_BAG",
    hidden: false
  },
  {
    id: "bs-season-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Season Pass",
    salePriceVes: 1040,
    salePriceUsd: 1.04,
    catalogItemId: "REEMPLAZAR_UUID_BS_SEASON_PASS",
    hidden: false
  },
  {
    id: "bs-level-up-pass",
    game: "Blood Strike",
    category: "Pases",
    label: "Level Up Pass",
    salePriceVes: 1940,
    salePriceUsd: 1.94,
    catalogItemId: "REEMPLAZAR_UUID_BS_LEVEL_UP",
    hidden: false
  },
  {
    id: "bs-strike-pass-elite",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Elite",
    salePriceVes: 3765,
    salePriceUsd: 3.77,
    catalogItemId: "REEMPLAZAR_UUID_BS_ELITE",
    hidden: false
  },
  {
    id: "bs-strike-pass-premium",
    game: "Blood Strike",
    category: "Pases",
    label: "Strike Pass Premium",
    salePriceVes: 8610,
    salePriceUsd: 8.61,
    catalogItemId: "REEMPLAZAR_UUID_BS_PREMIUM",
    hidden: false
  },

  // --- ARENA BREAKOUT GLOBAL (Bonos y Pases) ---
  {
    id: "ab-66-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "66 Bonds",
    salePriceUsd: 0.95,
    salePriceVes: 1060,
    catalogItemId: "REEMPLAZAR_UUID_AB_66",
    hidden: false
  },
  {
    id: "ab-335-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "335 Bonds",
    salePriceUsd: 4.65,
    salePriceVes: 5000,
    catalogItemId: "REEMPLAZAR_UUID_AB_335",
    hidden: false
  },
  {
    id: "ab-675-bonds",
    game: "Arena Breakout",
    category: "Bonos",
    label: "675 Bonds",
    salePriceUsd: 9.15,
    salePriceVes: 10000,
    catalogItemId: "REEMPLAZAR_UUID_AB_675",
    hidden: false
  },
  {
    id: "ab-monthly-advanced",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Advanced",
    salePriceUsd: 1.05,
    salePriceVes: 1170,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_ADV",
    hidden: false
  },
  {
    id: "ab-monthly-premium",
    game: "Arena Breakout",
    category: "Pases",
    label: "Monthly Premium",
    salePriceUsd: 4.10,
    salePriceVes: 4270,
    catalogItemId: "REEMPLAZAR_UUID_AB_MONTHLY_PREM",
    hidden: false
  },

  // --- HONOR OF KINGS GLOBAL (Tokens y Tarjetas) ---
  {
    id: "hok-16-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "16 Tokens",
    salePriceUsd: 0.22,
    salePriceVes: 245,
    catalogItemId: "REEMPLAZAR_UUID_HOK_16",
    hidden: false
  },
  {
    id: "hok-80-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "80 Tokens",
    salePriceUsd: 1.02,
    salePriceVes: 1140,
    catalogItemId: "REEMPLAZAR_UUID_HOK_80",
    hidden: false
  },
  {
    id: "hok-240-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "240 Tokens",
    salePriceUsd: 3.00,
    salePriceVes: 3150,
    catalogItemId: "REEMPLAZAR_UUID_HOK_240",
    hidden: false
  },
  {
    id: "hok-400-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "400 Tokens",
    salePriceUsd: 4.95,
    salePriceVes: 5300,
    catalogItemId: "REEMPLAZAR_UUID_HOK_400",
    hidden: false
  },
  {
    id: "hok-560-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "560 Tokens",
    salePriceUsd: 6.90,
    salePriceVes: 7325,
    catalogItemId: "REEMPLAZAR_UUID_HOK_560",
    hidden: false
  },
  {
    id: "hok-830-tokens",
    game: "Honor of Kings",
    category: "Tokens",
    label: "830 Tokens",
    salePriceUsd: 9.75,
    salePriceVes: 10170,
    catalogItemId: "REEMPLAZAR_UUID_HOK_830",
    hidden: false
  },
  {
    id: "hok-weekly-card",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card",
    salePriceUsd: 1.12,
    salePriceVes: 1250,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY",
    hidden: false
  },
  {
    id: "hok-weekly-card-plus",
    game: "Honor of Kings",
    category: "Tarjetas",
    label: "Weekly Card Plus",
    salePriceUsd: 3.30,
    salePriceVes: 3400,
    catalogItemId: "REEMPLAZAR_UUID_HOK_WEEKLY_PLUS",
    hidden: false
  },

  // --- MOBILE LEGENDS GLOBAL (Diamantes y Pases) ---
  {
    id: "mlbb-86-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "86 Diamantes",
    salePriceUsd: 1.50,
    salePriceVes: 1675,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_86",
    hidden: false
  },
  {
    id: "mlbb-172-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "172 Diamantes",
    salePriceUsd: 2.95,
    salePriceVes: 3190,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_172",
    hidden: false
  },
  {
    id: "mlbb-257-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "257 Diamantes",
    salePriceUsd: 4.10,
    salePriceVes: 4270,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_257",
    hidden: false
  },
  {
    id: "mlbb-343-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "343 Diamantes",
    salePriceUsd: 5.45,
    salePriceVes: 6075,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_343",
    hidden: false
  },
  {
    id: "mlbb-514-diamantes",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "514 Diamantes",
    salePriceUsd: 8.10,
    salePriceVes: 9020,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_514",
    hidden: false
  },
  {
    id: "mlbb-elite-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Semanal",
    salePriceUsd: 0.95,
    salePriceVes: 1060,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_SEM",
    hidden: false
  },
  {
    id: "mlbb-pase-semanal",
    game: "Mobile Legends",
    category: "Pases",
    label: "Pase Semanal",
    salePriceUsd: 1.80,
    salePriceVes: 2010,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_PASE_SEM",
    hidden: false
  },
  {
    id: "mlbb-elite-mensual",
    game: "Mobile Legends",
    category: "Pases",
    label: "Paquete Élite Mensual",
    salePriceUsd: 4.50,
    salePriceVes: 4080,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_ELITE_MEN",
    hidden: false
  },
  {
    id: "mlbb-twilight-pass",
    game: "Mobile Legends",
    category: "Pases",
    label: "Twilight Pass",
    salePriceUsd: 9.15,
    salePriceVes: 10100,
    catalogItemId: "REEMPLAZAR_UUID_MLBB_TWILIGHT",
    hidden: false
  }

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }document.getElementById("verifyIdBtn").addEventListener("click", async () => {
  const playerId = document.getElementById("playerIdInput").value.trim();
  const serverId = document.getElementById("serverIdInput").value.trim();
  const statusEl = document.getElementById("verifiedStatus");
  const btn = document.getElementById("verifyIdBtn");

  statusEl.className = "status-msg";
  if (!playerId || playerId.length < 3) {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Ingresa un ID válido antes de verificar.";
    return;
  }

  const samplePack = state.selectedItem || getGameItems(state.selectedGame)[0];
  if (!samplePack || !samplePack.catalogItemId) {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Selecciona primero un paquete del juego para validar el ID.";
    return;
  }

  btn.disabled = true;
  btn.textContent = "Verificando...";
  try {
    const res = await fetch("/api/verify-id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        product_id: samplePack.catalogItemId,
        playerId,
        serverId
      })
    });
    const data = await res.json();
    if (data.ok) {
      statusEl.classList.add("status-ok");
      statusEl.textContent = data.nickname
        ? `ID verificado: ${data.nickname} (${playerId})`
        : `ID verificado correctamente (${playerId}).`;
    } else {
      statusEl.classList.add("status-err");
      statusEl.textContent = data.error || "No se pudo verificar el nombre. Revisa tu ID.";
    }
  } catch {
    statusEl.classList.add("status-err");
    statusEl.textContent = "Error al conectar con el verificador.";
  } finally {
    btn.disabled = false;
    btn.textContent = "Verificar ID";
  }
});
});

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));app.post("/api/verify-id", async (req, res) => {
  try {
    const { product_id, playerId, serverId } = req.body;
    if (!product_id || !playerId) {
      return res.status(400).json({ ok: false, error: "Faltan datos para verificar el ID." });
    }

    const target_payload = { player_id: String(playerId).trim() };
    if (serverId) target_payload.server = String(serverId).trim();

    const response = await fetch("https://portal.centraloneglobal.com/api/v1/player/validate", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${process.env.CENTRAL_ONE_API_KEY}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ product_id, target_payload })
    });

    const data = await response.json();

    if (data.status === "valid") {
      return res.json({ ok: true, status: "valid", nickname: data.player?.name || null });
    }
    if (data.status === "invalid") {
      return res.json({ ok: false, status: "invalid", error: "Ese ID no existe para este juego." });
    }
    return res.json({
      ok: false,
      status: "unverified",
      error: "No se pudo verificar el nombre automáticamente. Revisa bien tu ID."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: "Error conectando con el verificador." });
  }
});

const DEFAULT_MARGIN = Number(process.env.PROFIT_MARGIN || 0.25);
const VES_RATE = Number(process.env.VES_RATE || 1000);

// Configura tus paquetes y catalogItemId reales.
// hidden: true oculta el paquete de la pagina web y bloquea pedidos para ese item.
const allowedPacks = [
  {
    id: "ff-110-diamantes",
    game: "Free Fire",
    category: "Diamantes",
    label: "110 Diamantes (100 + 10% bono)",
    costUsd: 0.7088,
    fixedSaleUsd: 0.89,
    fixedSaleVes: 890.0,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_110",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-pase-1",
    game: "Free Fire",
    category: "Pases",
    label: "Pase Free Fire",
    costUsd: 1.5,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_PASE",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-tarjeta-1",
    game: "Free Fire",
    category: "Tarjetas",
    label: "Tarjeta Free Fire",
    costUsd: 2.0,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_TARJETA",
    targetFieldKey: "player_id"
  },
  {
    id: "ff-subida-nivel-1",
    game: "Free Fire",
    category: "Subida de nivel",
    label: "Subida de nivel Free Fire",
    costUsd: 1.2,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_FF_NIVEL",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-50-oro",
    game: "Blood Strike",
    category: "Oro",
    label: "50 de oro",
    costUsd: 0.3971,
    margin: 0.25,
    hidden: true,
    catalogItemId: "REEMPLAZAR_UUID_BS_50_ORO",
    targetFieldKey: "player_id"
  },
  {
    id: "bs-pack-2",
    game: "Blood Strike",
    category: "Oro",
    label: "Paquete Blood Strike 2",
    costUsd: 0.8,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_BS_2",
    targetFieldKey: "player_id"
  },
  {
    id: "ml-pack-1",
    game: "Mobile Legends",
    category: "Diamantes",
    label: "Paquete Mobile Legends 1",
    costUsd: 0.0819,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_ML_1",
    targetFieldKey: "user_id",
    serverFieldKey: "server_id"
  },
  {
    id: "ab-pack-1",
    game: "Arena Breakout",
    category: "Bonos",
    label: "Paquete Arena Breakout 1",
    costUsd: 0.7237,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_AB_1",
    targetFieldKey: "player_id"
  },
  {
    id: "pubg-pack-1",
    game: "PUBG Mobile",
    category: "UC",
    label: "Paquete PUBG Mobile 1",
    costUsd: 0.3333,
    margin: 0.25,
    hidden: false,
    catalogItemId: "REEMPLAZAR_UUID_PUBG_1",
    targetFieldKey: "player_id"
  }
];

function getPackWithPrices(packId) {
  const pack = allowedPacks.find((p) => p.id === packId && !p.hidden);
  if (!pack) return null;

  const activeMargin = typeof pack.margin === "number" ? pack.margin : DEFAULT_MARGIN;
  const salePriceUsd =
    typeof pack.fixedSaleUsd === "number"
      ? Number(pack.fixedSaleUsd.toFixed(2))
      : Number((pack.costUsd * (1 + activeMargin)).toFixed(2));

  const salePriceVes =
    typeof pack.fixedSaleVes === "number"
      ? Number(pack.fixedSaleVes.toFixed(2))
      : Number((salePriceUsd * VES_RATE).toFixed(2));

  const profitUsd = Number((salePriceUsd - pack.costUsd).toFixed(4));

  return {
    ...pack,
    salePriceUsd,
    salePriceVes,
    profitUsd
  };
}

function buildPublicCatalog() {
  const games = [
    "Free Fire",
    "Blood Strike",
    "Mobile Legends",
    "Arena Breakout",
    "PUBG Mobile"
  ];

  const items = allowedPacks
    .filter((p) => games.includes(p.game) && !p.hidden)
    .map((p) => {
      const full = getPackWithPrices(p.id);
      return {
        id: full.id,
        game: full.game,
        category: full.category,
        label: full.label,
        salePriceUsd: full.salePriceUsd,
        salePriceVes: full.salePriceVes
      };
    });

  return { games, items, vesRate: VES_RATE };
}

function buildTargetPayload(order, pack) {
  const payload = {};
  const primaryKey = pack.targetFieldKey || "player_id";
  payload[primaryKey] = order.playerId;

  if (order.serverId && pack.serverFieldKey) {
    payload[pack.serverFieldKey] = order.serverId;
  } else if (order.serverId) {
    payload.server_id = order.serverId;
  }

  return payload;
}

async function createCentralOneOrder(order, pack) {
  const baseUrl =
    process.env.CENTRAL_ONE_API_URL || "https://portal.centraloneglobal.com/api/v1";
  const apiKey = process.env.CENTRAL_ONE_API_KEY;

  if (!apiKey) {
    throw new Error("Falta CENTRAL_ONE_API_KEY en las variables de entorno.");
  }

  if (!pack.catalogItemId || pack.catalogItemId.startsWith("REEMPLAZAR_")) {
    throw new Error(`Configura un catalogItemId valido para ${pack.game} (${pack.label}).`);
  }

  const response = await fetch(`${baseUrl}/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "Idempotency-Key": order.idempotencyKey
    },
    body: JSON.stringify({
      items: [
        {
          catalog_item_id: pack.catalogItemId,
          quantity: 1,
          target_payload: buildTargetPayload(order, pack),
          expected_unit_price: Number(pack.costUsd.toFixed(4))
        }
      ],
      note: `Pedido ${order.orderId} (${order.paymentMethod}: ${order.paymentReference})`.slice(0, 500)
    })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const err = new Error(data?.error?.message || `Error de Central One (${response.status})`);
    err.statusCode = response.status;
    err.code = data?.error?.code || `HTTP_${response.status}`;
    err.details = data?.error || data;
    throw err;
  }

  return data;
}

const orders = new Map();

app.get("/api/catalog", (req, res) => {
  const { games, items, vesRate } = buildPublicCatalog();
  res.json({ ok: true, games, items, vesRate });
});

app.post("/api/orders", upload.single("receipt"), async (req, res) => {
  try {
    const { game, itemId, playerId, serverId, paymentMethod, paymentReference } = req.body;
    const pack = getPackWithPrices(itemId);

    if (!pack || pack.game !== game || !playerId || String(playerId).trim().length < 3) {
      return res.status(400).json({
        ok: false,
        error: "Selecciona uno de los 5 juegos, un paquete valido y el ID del jugador."
      });
    }

    if (!["pago_movil", "binance"].includes(paymentMethod)) {
      return res.status(400).json({
        ok: false,
        error: "El metodo de pago debe ser pago_movil o binance."
      });
    }

    if (!paymentReference || String(paymentReference).trim().length < 4) {
      return res.status(400).json({
        ok: false,
        error: "Ingresa el numero de referencia o ID de transaccion."
      });
    }

    const orderId = "SKV-" + crypto.randomBytes(3).toString("hex").toUpperCase();
    const idempotencyKey = `sokovmc_${orderId}_${crypto.randomUUID().replace(/-/g, "")}`;

    const order = {
      orderId,
      idempotencyKey,
      packId: pack.id,
      game: pack.game,
      category: pack.category,
      pack: pack.label,
      salePriceUsd: pack.salePriceUsd,
      salePriceVes: pack.salePriceVes,
      costUsd: pack.costUsd,
      profitUsd: pack.profitUsd,
      playerId: String(playerId).trim(),
      serverId: serverId ? String(serverId).trim() : null,
      paymentMethod,
      paymentReference: String(paymentReference).trim(),
      hasReceipt: Boolean(req.file),
      status: "PENDING_PAYMENT_REVIEW",
      providerOrder: null,
      createdAt: new Date().toISOString()
    };

    orders.set(orderId, order);

    return res.json({
      ok: true,
      orderId,
      status: order.status,
      summary: {
        game: order.game,
        pack: order.pack,
        playerId: order.playerId,
        paymentMethod: order.paymentMethod,
        priceUsd: order.salePriceUsd,
        priceVes: order.salePriceVes
      },
      message: "Pedido creado en espera de verificacion de pago."
    });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message });
  }
});

app.get("/api/admin/orders", (req, res) => {
  if (!process.env.ADMIN_TOKEN || req.headers["x-admin-token"] !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "No autorizado." });
  }

  const list = Array.from(orders.values()).sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return res.json({ ok: true, orders: list });
});

app.post("/api/admin/orders/:orderId/approve", async (req, res) => {
  if (!process.env.ADMIN_TOKEN || req.headers["x-admin-token"] !== process.env.ADMIN_TOKEN) {
    return res.status(401).json({ ok: false, error: "No autorizado." });
  }

  const order = orders.get(req.params.orderId);
  if (!order) {
    return res.status(404).json({ ok: false, error: "Pedido no encontrado." });
  }

  if (order.providerOrder?.id) {
    return res.json({
      ok: true,
      message: "La orden ya fue enviada a Central One anteriormente.",
      order
    });
  }

  const pack = getPackWithPrices(order.packId);
  if (!pack) {
    return res.status(400).json({ ok: false, error: "Paquete no encontrado en configuracion." });
  }

  try {
    order.status = "SENDING_TO_PROVIDER";
    orders.set(order.orderId, order);

    const providerResponse = await createCentralOneOrder(order, pack);
    const createdOrder = providerResponse.order || providerResponse;

    order.status = createdOrder.status || "PROCESSING";
    order.providerOrder = createdOrder;
    order.priceChanges = providerResponse.price_changes || null;
    order.approvedAt = new Date().toISOString();
    delete order.lastError;
    orders.set(order.orderId, order);

    return res.json({
      ok: true,
      message: "Pago aprobado y pedido enviado a Central One.",
      order
    });
  } catch (err) {
    order.status = "PROVIDER_ERROR";
    order.lastError = {
      code: err.code || "UNKNOWN",
      message: err.message,
      details: err.details || null
    };
    orders.set(order.orderId, order);

    return res.status(502).json({
      ok: false,
      error: `Error al enviar a Central One: ${err.message}`,
      order
    });
  }
});

app.listen(PORT, () => {
  console.log(`SokovMC Digital corriendo en puerto ${PORT}`);
});
