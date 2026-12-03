import { useEffect, useState } from "react";
import { fetchPreviousEcTdsRecord } from "@/lib/api";
import { effectiveEc, judgeEc, suddenChange } from "@/lib/ecTds";
import type { WaterRecord } from "@/lib/types";

type Props = {
  tankId: string;
  date: string; // YYYY-MM-DD
  ec: number | null; // µS/cm
  tds: number | null;
};

// 入力中のEC・TDSに対する判定と注意喚起
export default function EcTdsNotice({ tankId, date, ec, tds }: Props) {
  const [previous, setPrevious] = useState<WaterRecord | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setPrevious(null);
    setFailed(false);
    fetchPreviousEcTdsRecord(tankId, date)
      .then((r) => active && setPrevious(r))
      .catch(() => active && setFailed(true));
    return () => {
      active = false;
    };
  }, [tankId, date]);

  const value = effectiveEc({ ec, tds });
  if (value === null) return null;

  const judgement = judgeEc(value);
  const change = previous ? suddenChange({ ec, tds }, previous) : null;

  return (
    <div className="space-y-1 rounded-lg bg-water-50 p-3 text-xs text-water-700">
      <p className="text-sm font-medium text-water-800">
        EC・TDSの判定：{judgement.label}
        {ec === null && "（TDSから換算）"}
      </p>
      {change && (
        <p className="font-medium text-red-600">
          {change}　前回：{previous?.record_date}
        </p>
      )}
      {failed && <p className="text-red-500">前回の記録を取得できず、急変の確認ができません。</p>}
      {judgement.advice.map((a) => (
        <p key={a}>{a}</p>
      ))}
      <p className="text-water-500">
        この判定は運用上の目安で、魚の安全限界ではありません。NH3、NO2-、溶存酸素、水温、PHとあわせて判断してください。
      </p>
    </div>
  );
}
