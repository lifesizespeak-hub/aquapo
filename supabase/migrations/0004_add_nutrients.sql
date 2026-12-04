-- 栄養素の添加を記録する項目を追加する
alter table water_records
  add column if not exists trace_added     boolean not null default false,  -- 微量要素の添加
  add column if not exists potassium_added boolean not null default false,  -- カリウムの添加
  add column if not exists calcium_added   boolean not null default false;  -- カルシウムの添加
