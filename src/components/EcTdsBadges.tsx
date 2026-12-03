import WaterQualityBadge from "@/components/WaterQualityBadge";
import { effectiveEc, judgeEc, toMilli } from "@/lib/ecTds";
import type { WaterRecord } from "@/lib/types";

// ECとTDSは重複して判定しないため、色分けするのは片方だけ（ECを優先）
export default function EcTdsBadges({ record, small }: { record: WaterRecord; small?: boolean }) {
  const ec = effectiveEc(record);
  const tone = ec === null ? undefined : judgeEc(ec).tone;

  return (
    <>
      <WaterQualityBadge
        label="EC"
        value={record.ec === null ? null : toMilli(record.ec)}
        unit=" mS/cm"
        plain
        tone={record.ec !== null ? tone : undefined}
        small={small}
      />
      <WaterQualityBadge
        label="TDS"
        value={record.tds}
        unit=" ppm"
        plain
        tone={record.ec === null ? tone : undefined}
        small={small}
      />
    </>
  );
}
