-- 水質記録にECとTDSの項目を追加する
alter table water_records
  add column if not exists ec  numeric(7,1),  -- 電気伝導度(µS/cm)
  add column if not exists tds numeric(6,1);  -- 総溶解固形物(ppm)

-- 以前の定義(mS/cm用)でec列を作成済みの場合に備えて型をそろえる
alter table water_records alter column ec type numeric(7,1);
