export const SOKOV77_DISCOUNT_RATE = 0.025; // 2.5%

export function calculateCatalogPriceBs({
  resellerPriceUsd,
  binanceP2pRateBs,
  marginBufferPercent = 8,
  couponCode = "",
  decimals = 2,
}) {
  const costUsd = Number(resellerPriceUsd);
  const rateBs = Number(binanceP2pRateBs);

  if (!Number.isFinite(costUsd) || costUsd <= 0) {
    throw new Error("resellerPriceUsd invalido");
  }
  if (!Number.isFinite(rateBs) || rateBs <= 0) {
    throw new Error("Tasa Binance P2P invalida");
  }

  const baseWithMarginBs = costUsd * rateBs * (1 + marginBufferPercent / 100);
  const normalizedCoupon = String(couponCode || "").trim().toUpperCase();
  const isSokov77 = normalizedCoupon === "SOKOV77";

  const finalBs = isSokov77
    ? baseWithMarginBs * (1 - SOKOV77_DISCOUNT_RATE)
    : baseWithMarginBs;

  const factor = 10 ** decimals;
  const roundedBs = Math.ceil(finalBs * factor) / factor;

  return {
    costUsd,
    rateBs,
    baseWithMarginBs: Number(baseWithMarginBs.toFixed(decimals)),
    couponApplied: isSokov77 ? "Sokov77" : null,
    discountPercent: isSokov77 ? 2.5 : 0,
    finalPriceBs: roundedBs.toFixed(decimals),
  };
}
