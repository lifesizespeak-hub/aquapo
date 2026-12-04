// 水槽マスタ
export type Tank = {
  id: string;
  name: string;
  created_at: string;
};

// 日々の水質・作業記録（1水槽×1日＝1レコード）
export type WaterRecord = {
  id: string;
  tank_id: string;
  record_date: string; // YYYY-MM-DD
  ph: number | null;
  nh3: number | null;
  no2: number | null;
  no3: number | null;
  water_temp: number | null;
  ec: number | null;
  tds: number | null;
  water_added: boolean;
  trace_added: boolean; // 微量要素の添加
  potassium_added: boolean; // カリウムの添加
  calcium_added: boolean; // カルシウムの添加
  work_note: string | null;
  created_at: string;
  updated_at: string;
};

// 水槽一覧カード表示用：水槽情報に最新の記録を添えたもの
export type TankOverview = Tank & {
  latestRecord: WaterRecord | null;
};

export type WaterRecordInput = {
  tank_id: string;
  record_date: string;
  ph: number | null;
  nh3: number | null;
  no2: number | null;
  no3: number | null;
  water_temp: number | null;
  ec: number | null;
  tds: number | null;
  water_added: boolean;
  trace_added: boolean; // 微量要素の添加
  potassium_added: boolean; // カリウムの添加
  calcium_added: boolean; // カルシウムの添加
  work_note: string | null;
};
