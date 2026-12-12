// Configuración oficial del proveedor: Central One
// Incluye los paquetes y montos US$ de referencia de Central One junto con su conversión a Bs
// con y sin descuento (-2.5% / código Sokov77, calibrado con ancla 110 Diamantes = Bs 885,00 / Bs 858,00).

const SUPPLIER_CONFIG = Object.freeze({
  provider: "Central One",
  whatsappSupport: "04128043503",
  couponCode: "Sokov77",
  discountPercent: 2.5,
  editablePrices: false,
  games: Object.freeze({
  "Free Fire": [
      { name: "110 Diamantes", category: "Diamantes", supplierUsd: 0.7052, priceBs: 885.00, discountBs: 858.00 },
      { name: "341 Diamantes", category: "Diamantes", supplierUsd: 2.1231, priceBs: 2664.41, discountBs: 2583.12 },
      { name: "572 Diamantes", category: "Diamantes", supplierUsd: 3.4881, priceBs: 4377.44, discountBs: 4243.89 },
      { name: "1166 Diamantes", category: "Diamantes", supplierUsd: 6.6727, priceBs: 8373.99, discountBs: 8118.51 },
      { name: "2398 Diamantes", category: "Diamantes", supplierUsd: 13.1938, priceBs: 16557.73, discountBs: 16052.58 },
      { name: "6160 Diamantes", category: "Diamantes", supplierUsd: 33.5910, priceBs: 42155.47, discountBs: 40869.37 },
      { name: "Pase Booyah", category: "Pases", supplierUsd: 2.3860, priceBs: 2994.34, discountBs: 2902.99 }
  ],
  "Blood Strike": [
      { name: "105 BC", category: "Oro", supplierUsd: 0.7078, priceBs: 888.26, discountBs: 861.16 },
      { name: "210 BC", category: "Oro", supplierUsd: 1.4234, priceBs: 1786.31, discountBs: 1731.81 },
      { name: "320 BC", category: "Oro", supplierUsd: 2.1232, priceBs: 2664.54, discountBs: 2583.25 },
      { name: "540 BC", category: "Oro", supplierUsd: 3.5401, priceBs: 4442.69, discountBs: 4307.15 },
      { name: "640 BC", category: "Oro", supplierUsd: 4.2407, priceBs: 5321.92, discountBs: 5159.56 },
      { name: "750 BC", category: "Oro", supplierUsd: 4.9476, priceBs: 6209.06, discountBs: 6019.63 },
      { name: "860 BC", category: "Oro", supplierUsd: 5.6486, priceBs: 7088.78, discountBs: 6872.51 },
      { name: "965 BC", category: "Oro", supplierUsd: 6.3548, priceBs: 7975.04, discountBs: 7731.73 },
      { name: "1100 BC", category: "Oro", supplierUsd: 7.0738, priceBs: 8877.36, discountBs: 8606.53 },
      { name: "Season Pass", category: "Pases", supplierUsd: 0.8396, priceBs: 1053.67, discountBs: 1021.52 },
      { name: "Lucky Bag Week", category: "Membresía", supplierUsd: 0.7858, priceBs: 986.15, discountBs: 956.06 }
  ],
  "Mobile Legends": [
      { name: "86 Diamantes", category: "Recomendado", supplierUsd: 1.2113, priceBs: 1520.14, discountBs: 1473.76 },
      { name: "172 Diamantes", category: "Recomendado", supplierUsd: 2.4862, priceBs: 3120.09, discountBs: 3024.90 },
      { name: "257 Diamantes", category: "Recomendado", supplierUsd: 3.6407, priceBs: 4568.94, discountBs: 4429.55 },
      { name: "344 Diamantes", category: "Recomendado", supplierUsd: 4.9599, priceBs: 6224.49, discountBs: 6034.59 },
      { name: "600 Diamantes", category: "Recomendado", supplierUsd: 8.5206, priceBs: 10693.04, discountBs: 10366.81 },
      { name: "706 Diamantes", category: "Recomendado", supplierUsd: 9.7963, priceBs: 12294.00, discountBs: 11918.93 },
      { name: "1050 Diamantes", category: "Recomendado", supplierUsd: 14.7615, priceBs: 18525.14, discountBs: 17959.97 }
  ],
  "PUBG Mobile": [
      { name: "60 UC", category: "Recomendado", supplierUsd: 0.9037, priceBs: 1134.11, discountBs: 1099.51 },
      { name: "325 UC", category: "Recomendado", supplierUsd: 4.5612, priceBs: 5724.14, discountBs: 5549.51 },
      { name: "660 UC", category: "Recomendado", supplierUsd: 9.1074, priceBs: 11429.45, discountBs: 11080.75 },
      { name: "1800 UC", category: "Recomendado", supplierUsd: 22.8532, priceBs: 28679.92, discountBs: 27804.94 },
      { name: "3850 UC", category: "Recomendado", supplierUsd: 45.5841, priceBs: 57206.36, discountBs: 55461.08 },
      { name: "8100 UC", category: "Recomendado", supplierUsd: 90.3227, priceBs: 113351.66, discountBs: 109893.47 }
  ],
  "Arena Breakout": [
      { name: "66 Bonds", category: "Recomendado", supplierUsd: 0.7830, priceBs: 982.64, discountBs: 952.66 },
      { name: "335 Bonds", category: "Recomendado", supplierUsd: 3.9704, priceBs: 4982.71, discountBs: 4830.70 },
      { name: "675 Bonds", category: "Recomendado", supplierUsd: 7.9639, priceBs: 9994.40, discountBs: 9689.49 },
      { name: "1690 Bonds", category: "Recomendado", supplierUsd: 19.8604, priceBs: 24924.07, discountBs: 24163.67 },
      { name: "3400 Bonds", category: "Recomendado", supplierUsd: 39.7720, priceBs: 49912.39, discountBs: 48389.64 },
      { name: "6820 Bonds", category: "Recomendado", supplierUsd: 79.5492, priceBs: 99831.31, discountBs: 96785.61 }
  ]
  }),
});

module.exports = SUPPLIER_CONFIG;
