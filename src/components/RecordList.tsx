import { Link } from "react-router-dom";
import type { WaterRecord } from "@/lib/types";
import { additionsOf } from "@/lib/additions";
import WaterQualityBadge from "@/components/WaterQualityBadge";
import EcTdsBadges from "@/components/EcTdsBadges";

export default function RecordList({
  tankId,
  records,
}: {
  tankId: string;
  records: WaterRecord[];
}) {
  // 新しい順に表示する
  const sorted = [...records].sort((a, b) => (a.record_date < b.record_date ? 1 : -1));

  if (sorted.length === 0) {
    return <p className="py-8 text-center text-water-400">まだ記録がありません。</p>;
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {sorted.map((r) => (
        <Link
          key={r.id}
          to={`/tanks/${tankId}/records/${r.record_date}`}
          className="card flex flex-col justify-between gap-3 p-4 transition hover:ring-leaf-300"
        >
          <div className="space-y-2">
            <span className="block font-medium text-water-800">{r.record_date}</span>
            {additionsOf(r).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {additionsOf(r).map((a) => (
                  <span key={a.key} className={`rounded-full px-2 py-0.5 text-xs ${a.color}`}>
                    {a.label}
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-1">
              <WaterQualityBadge label="PH" value={r.ph} small />
              <WaterQualityBadge label="NH3" value={r.nh3} unit=" ppm" small />
              <WaterQualityBadge label="NO2-" value={r.no2} unit=" ppm" small />
              <WaterQualityBadge label="NO3-" value={r.no3} unit=" ppm" small />
              <WaterQualityBadge label="水温" value={r.water_temp} unit="℃" plain small />
              <EcTdsBadges record={r} small />
            </div>
          </div>

          <div className="flex items-end justify-between gap-2">
            {r.work_note ? (
              <p className="line-clamp-2 text-xs text-water-600">{r.work_note}</p>
            ) : (
              <span />
            )}
            <span className="btn-secondary shrink-0 px-2 py-0.5 text-xs">✎ 訂正</span>
          </div>
        </Link>
      ))}
    </div>
  );
}
