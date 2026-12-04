import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { upsertWaterRecord, deleteWaterRecord } from "@/lib/api";
import { parseDateKey, toDateKey } from "@/lib/date";
import DateSelect from "@/components/DateSelect";
import EcTdsNotice from "@/components/EcTdsNotice";
import { ADDITIONS, type AdditionFlags } from "@/lib/additions";
import ToneHint from "@/components/ToneHint";
import { toneFor, type Tone } from "@/lib/waterQuality";
import { ecToTds, judgeEc, tdsToEc } from "@/lib/ecTds";
import type { WaterRecord } from "@/lib/types";

type Props = {
  tankId: string;
  date: string; // YYYY-MM-DD
  existing: WaterRecord | null;
};

const TONE_LABEL: Partial<Record<Tone, string>> = { ideal: "理想", safe: "安全", danger: "危険" };

// PH・NH3・NO2-・NO3-の入力中の値を判定する
function QualityHint({ label, value }: { label: string; value: string }) {
  if (value === "") return null;
  const tone = toneFor(label, Number(value));
  return <ToneHint tone={tone} label={TONE_LABEL[tone] ?? ""} />;
}

// EC(µS/cm)の値を判定する
function EcHint({ ec }: { ec: number }) {
  const { tone, label } = judgeEc(ec);
  return <ToneHint tone={tone} label={label} />;
}

export default function RecordForm({ tankId, date, existing }: Props) {
  const navigate = useNavigate();
  const initialDate = parseDateKey(date);
  const [year, setYear] = useState(initialDate.year);
  const [month, setMonth] = useState(initialDate.month);
  const [day, setDay] = useState(initialDate.day);
  const [ph, setPh] = useState(existing?.ph?.toString() ?? "");
  const [nh3, setNh3] = useState(existing?.nh3?.toString() ?? "");
  const [no2, setNo2] = useState(existing?.no2?.toString() ?? "");
  const [no3, setNo3] = useState(existing?.no3?.toString() ?? "");
  const [waterTemp, setWaterTemp] = useState(existing?.water_temp?.toString() ?? "");
  const [ec, setEc] = useState(existing?.ec?.toString() ?? "");
  const [tds, setTds] = useState(existing?.tds?.toString() ?? "");
  const [flags, setFlags] = useState<AdditionFlags>({
    water_added: existing?.water_added ?? false,
    trace_added: existing?.trace_added ?? false,
    potassium_added: existing?.potassium_added ?? false,
    calcium_added: existing?.calcium_added ?? false,
  });
  const [workNote, setWorkNote] = useState(existing?.work_note ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const toNumberOrNull = (value: string) => (value === "" ? null : Number(value));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await upsertWaterRecord({
        tank_id: tankId,
        record_date: toDateKey(year, month, day),
        ph: toNumberOrNull(ph),
        nh3: toNumberOrNull(nh3),
        no2: toNumberOrNull(no2),
        no3: toNumberOrNull(no3),
        water_temp: toNumberOrNull(waterTemp),
        ec: toNumberOrNull(ec),
        tds: toNumberOrNull(tds),
        ...flags,
        work_note: workNote || null,
      });
      navigate(`/tanks/${tankId}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!existing) return;
    setSubmitting(true);
    setErrorMessage(null);
    try {
      await deleteWaterRecord(existing.id);
      navigate(`/tanks/${tankId}`);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "削除に失敗しました");
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-4 sm:p-6">
      <div className="space-y-1">
        <span className="text-sm text-water-600">記録日</span>
        <DateSelect
          year={year}
          month={month}
          day={day}
          onChange={(y, m, d) => {
            setYear(y);
            setMonth(m);
            setDay(d);
          }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1">
          <span className="text-sm text-water-600">PH</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            value={ph}
            onChange={(e) => setPh(e.target.value)}
            className="input-field"
          />
          <QualityHint label="PH" value={ph} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">NH3</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            value={nh3}
            onChange={(e) => setNh3(e.target.value)}
            className="input-field"
          />
          <QualityHint label="NH3" value={nh3} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">NO2-</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            value={no2}
            onChange={(e) => setNo2(e.target.value)}
            className="input-field"
          />
          <QualityHint label="NO2-" value={no2} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">NO3-</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            value={no3}
            onChange={(e) => setNo3(e.target.value)}
            className="input-field"
          />
          <QualityHint label="NO3-" value={no3} />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">水温（℃）</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            value={waterTemp}
            onChange={(e) => setWaterTemp(e.target.value)}
            className="input-field"
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">EC（µS/cm）</span>
          <input
            type="number"
            inputMode="decimal"
            step="any"
            min="0"
            max="100000"
            value={ec}
            onChange={(e) => setEc(e.target.value)}
            className="input-field"
          />
          {ec !== "" && <EcHint ec={Number(ec)} />}
          {ec !== "" && (
            <span className="block text-xs text-water-500">
              {Number(ec) > 0 && Number(ec) < 20
                ? "単位はµS/cmです（0.75mS/cm → 750）"
                : `TDS換算：${ecToTds(Number(ec))} ppm`}
            </span>
          )}
        </label>
        <label className="space-y-1">
          <span className="text-sm text-water-600">TDS（ppm）</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="0"
            value={tds}
            onChange={(e) => setTds(e.target.value)}
            className="input-field"
          />
          {tds !== "" && ec === "" && <EcHint ec={tdsToEc(Number(tds))} />}
          {tds !== "" && (
            <span className="block text-xs text-water-500">EC換算：{tdsToEc(Number(tds))} µS/cm</span>
          )}
        </label>
      </div>

      <EcTdsNotice
        tankId={tankId}
        date={toDateKey(year, month, day)}
        ec={toNumberOrNull(ec)}
        tds={toNumberOrNull(tds)}
      />

      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm text-water-600">行った水足し・栄養素の添加</legend>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {ADDITIONS.map((a) => (
            <label key={a.key} className="flex items-center gap-2 rounded-lg bg-water-50 px-3 py-2">
              <input
                type="checkbox"
                checked={flags[a.key]}
                onChange={(e) => setFlags((prev) => ({ ...prev, [a.key]: e.target.checked }))}
                className="h-4 w-4 rounded border-water-300 text-leaf-600 focus:ring-leaf-500"
              />
              <span className="text-sm text-water-800">{a.label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <label className="block space-y-1">
        <span className="text-sm text-water-600">作業内容</span>
        <textarea
          value={workNote}
          onChange={(e) => setWorkNote(e.target.value)}
          rows={3}
          placeholder="例：水替えをおこなった。微量要素を添加した"
          className="input-field"
        />
      </label>

      {errorMessage && <p className="text-sm text-red-500">{errorMessage}</p>}

      <div className="flex items-center justify-between pt-2">
        <button type="submit" disabled={submitting} className="btn-primary">
          {submitting ? "保存中..." : "保存する"}
        </button>
        {existing && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={submitting}
            className="text-sm text-red-500 hover:underline"
          >
            この記録を削除
          </button>
        )}
      </div>
    </form>
  );
}
