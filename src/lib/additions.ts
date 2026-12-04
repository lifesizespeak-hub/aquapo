// 水足し・栄養素の添加の項目定義（入力欄・カレンダー・記録一覧・Excel出力で共通）
export const ADDITIONS = [
  { key: "water_added", label: "水足し", mark: "水", color: "bg-water-500 text-white" },
  { key: "trace_added", label: "微量要素", mark: "微", color: "bg-leaf-600 text-white" },
  { key: "potassium_added", label: "カリウム", mark: "K", color: "bg-violet-500 text-white" },
  { key: "calcium_added", label: "カルシウム", mark: "Ca", color: "bg-amber-300 text-amber-900" },
] as const;

export type AdditionKey = (typeof ADDITIONS)[number]["key"];
export type AdditionFlags = Record<AdditionKey, boolean>;

// 記録で「行った」項目だけを返す
export function additionsOf(record: Partial<AdditionFlags>) {
  return ADDITIONS.filter((a) => record[a.key]);
}
