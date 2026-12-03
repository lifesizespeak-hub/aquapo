// EC・TDSの判定ルール（錦鯉とリーフレタスの循環式アクアポニックス向けの運用上の目安。魚の安全限界ではない）
// ・判定基準は濃度なので、水量が変わっても同じ値を使う
// ・ECとTDSは同じ溶存物質の量を表すため、判定は1回だけ行う（ECを優先し、無ければTDSから換算する）
import type { Tone } from "@/lib/waterQuality";

// 測定器のTDS換算係数0.5：TDS(ppm) = EC(µS/cm) × 0.5 = EC(mS/cm) × 500
const TDS_PER_MS = 500;

// 前回の記録からの急変とみなす条件（両方を満たす場合）
const SUDDEN_CHANGE_RATIO = 0.2; // 前回比20%以上
const SUDDEN_CHANGE_MS = 0.1; // かつ0.1mS/cm(=50ppm)以上

type EcTds = { ec: number | null; tds: number | null }; // ecは保存値(µS/cm)

export type Judgement = { tone: Tone; label: string; advice: string[] };

const LOW_ADVICE = "すぐに肥料を追加せず、植物の生育状況と個別の栄養素の不足を確認してください。";
const HIGH_ADVICE = "すぐに大量換水せず、カルシウム・カリウム・ナトリウムなどの蓄積原因を確認してください。";
const FISH_ADVICE = "魚の状態、NH3、NO2-、PH、水温、溶存酸素も確認してください。";

// 保存値(µS/cm)と表示・入力値(mS/cm)の変換
export const toMilli = (micro: number) => Math.round(micro * 10) / 10000;
export const toMicro = (milli: number) => Math.round(milli * 10000) / 10;

export const ecToTds = (ecMilli: number) => Math.round(ecMilli * TDS_PER_MS * 10) / 10;
export const tdsToEc = (tds: number) => tds / TDS_PER_MS;

// ECの判定（単位: mS/cm）。TDSの区分はこの値を500倍したものと一致する
export function judgeEc(ec: number): Judgement {
  if (ec < 0.2) return { tone: "caution", label: "低すぎ", advice: [LOW_ADVICE] };
  if (ec < 0.4) return { tone: "safe", label: "やや低い", advice: [LOW_ADVICE] };
  if (ec <= 0.8) return { tone: "ideal", label: "適正", advice: [] };
  if (ec <= 1.0) return { tone: "caution", label: "注意", advice: [HIGH_ADVICE] };
  if (ec <= 1.4) return { tone: "warning", label: "警戒", advice: [HIGH_ADVICE] };
  if (ec <= 2.0) return { tone: "danger", label: "危険・要対応", advice: [HIGH_ADVICE, FISH_ADVICE] };
  return { tone: "severe", label: "重大警戒", advice: [HIGH_ADVICE, FISH_ADVICE] };
}

// 判定に使うEC(mS/cm)。ECがあれば優先し、無ければTDSから換算する
export function effectiveEc({ ec, tds }: EcTds): number | null {
  if (ec !== null) return toMilli(ec);
  if (tds !== null) return tdsToEc(tds);
  return null;
}

// 前回の記録から急変していれば注意文を返す
export function suddenChange(current: EcTds, previous: EcTds): string | null {
  const now = effectiveEc(current);
  const before = effectiveEc(previous);
  if (now === null || before === null) return null;

  const diff = Math.abs(now - before);
  // 浮動小数点の誤差を許容する
  if (diff < SUDDEN_CHANGE_MS - 1e-9 || diff < before * SUDDEN_CHANGE_RATIO - 1e-9) return null;

  const direction = now > before ? "上昇" : "低下";
  return `EC・TDSが急に${direction}しています（EC換算 ${Number(before.toFixed(2))} → ${Number(now.toFixed(2))} mS/cm）`;
}
