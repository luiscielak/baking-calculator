import type { Settings } from "./types";

export const GRAMS_PER_OZ = 28.349523125;

export function formatPct(fraction: number): string {
  if (!Number.isFinite(fraction)) return "—";
  const rounded = Math.round(fraction * 1000) / 10;
  return `${rounded.toFixed(1)}%`;
}

export function formatFactor(factor: number): string {
  if (!Number.isFinite(factor)) return "—";
  const thousandths = Math.round(factor * 1000) / 1000;
  const hundredths = Math.round(factor * 100) / 100;
  if (Math.abs(thousandths - hundredths) < 1e-9) return `×${hundredths.toFixed(2)}`;
  return `×${thousandths.toFixed(3)}`;
}

export function formatLoaves(value: number): string {
  if (!Number.isFinite(value)) return "";
  const thousandths = Math.round(value * 1000) / 1000;
  if (Math.abs(thousandths - Math.round(thousandths)) < 1e-9) return String(Math.round(thousandths));
  const hundredths = Math.round(value * 100) / 100;
  const text =
    Math.abs(thousandths - hundredths) < 1e-9 ? hundredths.toFixed(2) : thousandths.toFixed(3);
  return text.replace(/0+$/, "").replace(/\.$/, "");
}

export function displayDigits(settings: Settings): number {
  if (settings.unit === "oz") return settings.rounding === "whole" ? 1 : 2;
  return settings.rounding === "whole" ? 0 : 1;
}

export function gramsToDisplayNumber(grams: number, settings: Settings): number {
  const digits = displayDigits(settings);
  const raw = settings.unit === "oz" ? grams / GRAMS_PER_OZ : grams;
  const factor = 10 ** digits;
  return Math.round(raw * factor) / factor;
}

export function displayNumberToGrams(value: number, settings: Settings): number {
  return settings.unit === "oz" ? value * GRAMS_PER_OZ : value;
}

export function formatNumber(value: number, digits: number): string {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Plain number for a focused field: no thousands separator. */
export function formatInputAmount(grams: number, settings: Settings): string {
  if (!Number.isFinite(grams)) return "";
  const digits = displayDigits(settings);
  const value = gramsToDisplayNumber(grams, settings);
  if (digits === 0) return String(value);
  return value.toFixed(digits);
}

export function formatWeight(grams: number, settings: Settings, withUnit = true): string {
  if (!Number.isFinite(grams)) return "—";
  const digits = displayDigits(settings);
  const body = formatNumber(gramsToDisplayNumber(grams, settings), digits);
  if (!withUnit) return body;
  return `${body} ${settings.unit}`;
}

/** Compact chip value: grouped digits, no unit. */
export function formatChip(grams: number, settings: Settings): string {
  return formatWeight(grams, settings, false);
}

export function formatLoafCount(loaves: number): string {
  const label = formatLoaves(loaves);
  const numeric = Number(label);
  const plural = Math.abs(numeric - 1) > 1e-9;
  return `${label} ${plural ? "loaves" : "loaf"}`;
}

export function shortFlourName(name: string): string {
  const trimmed = name.trim();
  if (/^bread flour$/i.test(trimmed)) return "bread";
  if (/^ap flour$/i.test(trimmed)) return "AP";
  if (/^einkorn$/i.test(trimmed)) return "einkorn";
  return trimmed.replace(/ flour$/i, "");
}

export function flourBlendPhrase(flours: { name: string; grams: number }[], settings: Settings): string {
  return flours
    .map((flour) => `${formatWeight(flour.grams, settings)} ${shortFlourName(flour.name)}`)
    .join(" + ");
}

export function parseDecimal(text: string): { ok: true; value: number } | { ok: false; error: string } {
  const trimmed = text.trim().replace(/,/g, "");
  if (trimmed === "") return { ok: false, error: "Enter an amount." };
  if (!/^-?\d*\.?\d+$/.test(trimmed)) return { ok: false, error: "Enter a number." };
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { ok: false, error: "Enter a number." };
  return { ok: true, value };
}

export function amountsDiffer(a: number, b: number, settings: Settings): boolean {
  return gramsToDisplayNumber(a, settings) !== gramsToDisplayNumber(b, settings);
}
