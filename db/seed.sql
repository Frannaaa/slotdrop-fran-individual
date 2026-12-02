-- Names, prices and photos are shared business data, not shared application code.
-- Dates and released seats are fictional classroom inventory.
-- Re-running preserves existing prices, stock, dates and expired releases.
begin;
with schedule as (
  select (date_trunc('day', now() at time zone 'Asia/Manila') + interval '1 day')
    at time zone 'Asia/Manila' as tomorrow
), inventory(sku,name,category,price,stock,image_url,start_hour,cutoff_hour,expired) as (values
  ('SD-LARO-MUG','Laro Ceramics: Mug-making + painting','Pottery',3000.00,6,'./assets/laro-mug.webp',null,null,false),
  ('SD-LARO-WHEEL','Laro Ceramics: Beginner''s wheel-throwing','Pottery',3200.00,2,'./assets/laro-wheel.webp',11,8,false),
  ('SD-BUMI-MUG','Bumi & Ashe: Mug-making workshop','Pottery',2650.00,0,'./assets/bumi-mug.webp',12,9,false),
  ('SD-BUMI-FREEFORM','Bumi & Ashe: Free Form Pottery + Paint','Pottery',3200.00,5,'./assets/bumi-freeform.webp',13,10,false),
  ('SD-AMT-HAND','AMT Ceramics: Hand-Building single session','Pottery',2900.00,4,'./assets/amt-handbuilding.webp',14,11,true),
  ('SD-AMT-WHEEL','AMT Ceramics: Wheel-Throwing Exploratory single session','Pottery',2900.00,3,'./assets/amt-wheel.webp',15,12,false),
  ('SD-SIP-PAINT','Sip & Gogh: Open Session painting','Painting',1400.00,8,'./assets/sip-open.webp',null,null,false),
  ('SD-TAHANAN-WHEEL','Tahanan Pottery: Exploratory Wheel Workshop','Pottery',2500.00,6,'./assets/tahanan-wheel.webp',17,14,false)
)
insert into public.products(sku,name,category,price,stock,image_url,starts_at,booking_closes_at)
select sku,name,category,price,stock,image_url,
  case when start_hour is null then null else tomorrow+make_interval(hours=>start_hour) end,
  case when start_hour is null then null when expired then now()-interval '1 hour'
    else tomorrow+make_interval(hours=>cutoff_hour) end
from inventory cross join schedule
on conflict(sku) do nothing;
commit;
