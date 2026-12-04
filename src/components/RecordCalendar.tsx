import { Link } from "react-router-dom";
import { ADDITIONS, additionsOf } from "@/lib/additions";
import type { WaterRecord } from "@/lib/types";
import { WEEKDAY_LABELS, daysInMonth as getDaysInMonth, toDateKey, todayDateKey } from "@/lib/date";

type Props = {
  tankId: string;
  year: number;
  month: number; // 1-12
  records: WaterRecord[];
  onChangeMonth: (year: number, month: number) => void;
};

export default function RecordCalendar({ tankId, year, month, records, onChangeMonth }: Props) {
  const recordByDate = new Map(records.map((r) => [r.record_date, r]));

  const firstDay = new Date(year, month - 1, 1);
  const startWeekday = firstDay.getDay(); // 0=日
  const today = todayDateKey();

  const prevMonth = month === 1 ? { year: year - 1, month: 12 } : { year, month: month - 1 };
  const nextMonth = month === 12 ? { year: year + 1, month: 1 } : { year, month: month + 1 };

  const cells: (number | null)[] = [
    ...Array(startWeekday).fill(null),
    ...Array.from({ length: getDaysInMonth(year, month) }, (_, i) => i + 1),
  ];

  return (
    <div className="card p-3 sm:p-5">
      <div className="mb-3 flex items-center justify-between">
        <button
          onClick={() => onChangeMonth(prevMonth.year, prevMonth.month)}
          className="btn-secondary px-4 py-1.5"
          aria-label="前の月"
        >
          ←
        </button>
        <span className="text-lg font-semibold text-water-800">
          {year}年{month}月
        </span>
        <button
          onClick={() => onChangeMonth(nextMonth.year, nextMonth.month)}
          className="btn-secondary px-4 py-1.5"
          aria-label="次の月"
        >
          →
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-water-500">
        {WEEKDAY_LABELS.map((w) => (
          <div key={w} className="py-1">
            {w}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, idx) => {
          if (day === null) return <div key={idx} />;

          const dateKey = toDateKey(year, month, day);
          const record = recordByDate.get(dateKey);
          const done = record ? additionsOf(record) : [];
          const isToday = dateKey === today;
          const summary = [record ? "記録あり" : "", ...done.map((a) => a.label)].filter(Boolean).join("・");

          return (
            <Link
              key={dateKey}
              to={`/tanks/${tankId}/records/${dateKey}`}
              aria-label={`${month}月${day}日 ${summary}`}
              title={summary || undefined}
              className={`flex min-h-[4.25rem] flex-col items-center gap-1 rounded-lg p-1 ring-inset transition sm:min-h-[5rem] ${
                record ? "bg-water-100 hover:bg-water-200" : "bg-white/60 hover:bg-leaf-50"
              } ${isToday ? "ring-2 ring-leaf-500" : "ring-1 ring-water-100"}`}
            >
              <span className={`text-sm text-water-800 ${record ? "font-semibold" : ""}`}>{day}</span>
              <span className="flex flex-wrap justify-center gap-0.5">
                {done.map((a) => (
                  <Mark key={a.key} mark={a.mark} color={a.color} />
                ))}
              </span>
            </Link>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-water-700">
        {ADDITIONS.map((a) => (
          <span key={a.key} className="flex items-center gap-1">
            <Mark mark={a.mark} color={a.color} />
            {a.label}
          </span>
        ))}
        <span className="flex items-center gap-1">
          <span className="h-5 w-5 rounded bg-water-100 ring-1 ring-water-200" />
          記録あり
        </span>
      </div>
    </div>
  );
}

function Mark({ mark, color }: { mark: string; color: string }) {
  return (
    <span className={`inline-flex h-[1.15rem] min-w-[1.15rem] items-center justify-center rounded px-0.5 text-[11px] font-medium leading-none ${color}`}>
      {mark}
    </span>
  );
}
