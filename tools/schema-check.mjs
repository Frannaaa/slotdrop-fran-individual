// Optional schema checks; tooling lives outside the application.
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const location=process.env.PGLITE_MODULE||"@electric-sql/pglite";
const {PGlite}=await import(path.isAbsolute(location)?pathToFileURL(location).href:location);
const db=new PGlite();
const checks=[];
async function check(name,run){try{await run();checks.push({name,passed:true});console.log("PASS",name);}catch(error){checks.push({name,passed:false,error:error.message});console.error("FAIL",name,error.message);}}
try{
 await db.exec("create role anon; create role authenticated;");
 const schema=await fs.readFile(path.join(root,"db/schema.sql"),"utf8");
 const seed=await fs.readFile(path.join(root,"db/seed.sql"),"utf8");
 await db.exec(schema);await db.exec(seed);
 await check("blank rebuild has 8 products, 6 dated, 2 practice and a closed release",async()=>{
  const {rows:[r]}=await db.query("select count(*)::int as total,count(*) filter(where starts_at is not null)::int as dated,count(*) filter(where starts_at is null)::int as practice,count(*) filter(where booking_closes_at<=now())::int as closed from products");
  assert.deepEqual(r,{total:8,dated:6,practice:2,closed:1});
 });
 await check("sold-out and low-stock examples are retained",async()=>{
  const {rows:[r]}=await db.query("select count(*) filter(where stock=0)::int as sold,count(*) filter(where stock between 1 and 3)::int as low from products");
  assert.ok(r.sold>=1&&r.low>=1);
 });
 await check("all three tables have RLS and order tables remain empty",async()=>{
  const {rows:[r]}=await db.query("select (select count(*)::int from pg_class where oid in ('products'::regclass,'orders'::regclass,'order_items'::regclass) and relrowsecurity) as protected,(select count(*)::int from orders) as orders,(select count(*)::int from order_items) as items");
  assert.deepEqual(r,{protected:3,orders:0,items:0});
 });
 await check("a practice row cannot accidentally have only one date",async()=>{
  await assert.rejects(db.query("update products set starts_at=now()+interval '1 day' where sku='SD-LARO-MUG'"),/products_session_dates/);
 });
 await check("a booking cutoff must be earlier than its session",async()=>{
  await assert.rejects(db.query("update products set booking_closes_at=starts_at+interval '1 minute' where sku='SD-LARO-WHEEL'"),/products_session_dates/);
 });
 await check("rerunning rebuild scripts preserves edited stock, prices and dates",async()=>{
  await db.query("update products set stock=7,price=3210,booking_closes_at=starts_at-interval '4 hours' where sku='SD-LARO-WHEEL'");
  const before=(await db.query("select id,sku,stock,price,starts_at,booking_closes_at from products order by id")).rows;
  await db.exec(schema);await db.exec(seed);
  assert.deepEqual((await db.query("select id,sku,stock,price,starts_at,booking_closes_at from products order by id")).rows,before);
 });
 await db.exec("set role anon;");
 await check("anonymous users can read the dated columns on all products",async()=>{
  const r=await db.query("select starts_at,booking_closes_at from products");assert.equal(r.rows.length,8);
 });
 await check("anonymous product writes and order reads are refused",async()=>{
  for(const q of ["update products set stock=1","insert into products(sku,name,category,price) values('X','X','X',1)","delete from products","select * from orders","select * from order_items"])
   await assert.rejects(db.query(q),/permission denied/);
 });
}finally{await db.close();}
const report={checkedAt:new Date().toISOString(),scope:"Disposable local PostgreSQL via PGlite, not the live personal Supabase",checks,passed:checks.filter(x=>x.passed).length,total:checks.length};
await fs.writeFile(path.join(root,"docs/schema-checks.json"),JSON.stringify(report,null,2)+"\n");
console.log(JSON.stringify({passed:report.passed,total:report.total}));
if(report.passed!==report.total)process.exitCode=1;

