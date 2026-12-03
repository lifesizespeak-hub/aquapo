import { toneClass } from "@/components/WaterQualityBadge";
import type { Tone } from "@/lib/waterQuality";

// 入力欄の下に出す判定の表示
export default function ToneHint({ tone, label }: { tone: Tone; label: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-0.5 text-xs font-medium ${toneClass[tone]}`}>
      {label}
    </span>
  );
}
