import "server-only";
import { getSettings } from "@/models/Settings";

/** Current INR-per-USD rate: Settings doc, falling back to env default. */
export async function getFxRate(): Promise<number> {
  try {
    const settings = await getSettings();
    if (settings?.fxRateINRPerUSD && settings.fxRateINRPerUSD > 0) {
      return settings.fxRateINRPerUSD;
    }
  } catch {
    // fall through to env
  }
  const envRate = Number(process.env.DEFAULT_FX_RATE_INR_PER_USD);
  return envRate > 0 ? envRate : 83.5;
}

/** Convert INR to a USD amount string with 2 decimals (PayPal format). */
export function inrToUsd(amountINR: number, fxRate: number): string {
  return (amountINR / fxRate).toFixed(2);
}
