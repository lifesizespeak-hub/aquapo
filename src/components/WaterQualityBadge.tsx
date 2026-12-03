import { toneFor, type Tone } from "@/lib/waterQuality";

type Props = {
  label: string;
  value: number | null;
  unit?: string; // 数値の直後に付ける単位（例: "ppm", "℃"）。ラベルと数値の間の区切り記号(：)と分けて表示することで、NO2-のような末尾が"-"の記号でも読み違えないようにする
  plain?: boolean; // trueの場合は危険域の色分けを行わず数値のみ表示する（水温など安全域が種によって異なる項目向け）
  tone?: Tone; // 指定した場合はこの色で表示する（EC・TDSのように別の判定ルールを使う項目向け）
  small?: boolean; // trueの場合はカードグリッドなど省スペース箇所向けの小型表示にする
};

export const toneClass: Record<Tone, string> = {
  ideal: "bg-water-800 text-white",
  safe: "bg-leaf-100 text-leaf-800",
  caution: "bg-amber-100 text-amber-800",
  warning: "bg-orange-200 text-orange-900",
  danger: "bg-red-100 text-red-800",
  severe: "bg-red-600 text-white",
};

export default function WaterQualityBadge({
  label,
  value,
  unit = "",
  plain = false,
  tone,
  small = false,
}: Props) {
  const sizeClass = small ? "px-2 py-0.5 text-xs" : "px-3 py-1 text-sm";

  if (value === null) {
    return (
      <span className={`inline-flex items-center gap-1 rounded-full bg-water-50 text-water-400 ${sizeClass}`}>
        {label}：—
      </span>
    );
  }

  const toneClassName = tone
    ? toneClass[tone]
    : plain
      ? "bg-water-100 text-water-700"
      : toneClass[toneFor(label, value)];

  return (
    <span className={`inline-flex items-center gap-1 rounded-full ${sizeClass} ${toneClassName}`}>
      {label}：{value}
      {unit}
    </span>
  );
}
