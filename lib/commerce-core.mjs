import pg from 'pg';
import {getConnectionString} from '@netlify/database';
import {randomBytes,randomUUID,scryptSync,timingSafeEqual,createHash} from 'node:crypto';
import {products} from './catalog.mjs';
let pool, initialized;
const all=async (sql,...values)=>(await pool.query(sql,values)).rows;
const get=async (sql,...values)=>(await all(sql,...values))[0];
const run=async (sql,...values)=>({changes:(await pool.query(sql,values)).rowCount});
const schema="\n\n CREATE TABLE IF NOT EXISTS customers(id TEXT PRIMARY KEY,email TEXT UNIQUE NOT NULL,salt TEXT NOT NULL,hash TEXT NOT NULL);\n CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY,customer TEXT NOT NULL REFERENCES customers(id),expires BIGINT NOT NULL);\n CREATE TABLE IF NOT EXISTS orders(code TEXT PRIMARY KEY,customer TEXT NOT NULL REFERENCES customers(id),request_key TEXT NOT NULL, items TEXT NOT NULL,shipping TEXT NOT NULL,subtotal INTEGER NOT NULL,status TEXT NOT NULL DEFAULT 'pending',created TEXT NOT NULL, UNIQUE(customer,request_key));\n CREATE TABLE IF NOT EXISTS reviews(customer TEXT NOT NULL REFERENCES customers(id),product INTEGER NOT NULL,stars INTEGER NOT NULL CHECK(stars BETWEEN 1 AND 5),text TEXT NOT NULL,updated TEXT NOT NULL,PRIMARY KEY(customer,product));\n";
async function ready(){
 if(!initialized){
  const connectionString=getConnectionString();
  if(!connectionString)throw Error('Missing Netlify Database');
  pool??=new pg.Pool({connectionString,max:3,connectionTimeoutMillis:5000});
  initialized=setup().catch(error=>{initialized=undefined;throw error;});
 }
 return initialized;
}
async function setup(){
 const client=await pool.connect();
 try{
  await client.query('BEGIN');
  await client.query('SELECT pg_advisory_xact_lock(493561029)');
  await client.query(schema+"ALTER TABLE orders\n  ADD COLUMN IF NOT EXISTS payment_method TEXT NOT NULL DEFAULT 'cod'\n  CHECK (payment_method IN ('cod', 'qr'));\r\n\r\nCREATE TABLE IF NOT EXISTS product_settings (\n  product_id INTEGER PRIMARY KEY,\n  price INTEGER NOT NULL CHECK (price BETWEEN 1000 AND 100000000),\n  in_stock BOOLEAN NOT NULL DEFAULT TRUE,\n  visible BOOLEAN NOT NULL DEFAULT TRUE\n);\r\n");
  const password=process.env.LS_ADMIN_PASSWORD;
  if(!shopEmail)throw Error('LS_ADMIN_EMAIL is missing.');
  if(!password)throw Error('LS_ADMIN_PASSWORD is missing.');
  if(password.length<8)throw Error('LS_ADMIN_PASSWORD must have at least 8 characters.');
  const existing=(await client.query('SELECT salt,hash FROM customers WHERE email=$1',[shopEmail])).rows[0];
  if(!existing||passwordHash(password,existing.salt)!==existing.hash){
   const salt=randomBytes(16).toString('hex');
   await client.query('INSERT INTO customers VALUES ($1,$2,$3,$4) ON CONFLICT(email) DO UPDATE SET salt=excluded.salt,hash=excluded.hash',[randomUUID(),shopEmail,salt,passwordHash(password,salt)]);
  }
  await client.query('COMMIT');
 }catch(error){
  await client.query('ROLLBACK');throw error;
 }finally{client.release();}
}
const shopEmail=(process.env.LS_ADMIN_EMAIL||'').trim().toLowerCase();
const demoPhone=false;
const phoneDomain="@phone.littlesteps.invalid";
function sessionUser(user){
 const phone=user.email.endsWith(phoneDomain)?user.email.slice(0,-phoneDomain.length):"";
 return {id:user.id,email:phone?"":user.email,phone,admin:!phone&&!!shopEmail&&user.email===shopEmail};
}
const sessionCookie='ls_shop_session';
const secure=true;
const sessionAge=7*24*60*60;
const errors={bad:'Dữ liệu gửi lên chưa hợp lệ.',auth:'Vui lòng đăng nhập.',denied:'Bạn không có quyền thực hiện thao tác này.'};
const digest=value=>createHash('sha256').update(value).digest('hex');
const passwordHash=(password,salt)=>scryptSync(password,salt,64).toString('hex');
const json=(res,status,data,headers={})=>{
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store',...headers});
 res.end(JSON.stringify(data));
};
function fail(status,message){
 throw Object.assign(new Error(message),{status});
}
async function body(req){
 let size=0;
 const chunks=[];
 for await(const chunk of req){
  size+=chunk.length;
  if(size>24000)fail(413,errors.bad);
  chunks.push(chunk);
 }
 let payload;
 try{payload=JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{fail(400,errors.bad);}
 if(!payload||typeof payload!=='object'||Array.isArray(payload))fail(400,errors.bad);
 return payload;
}
function token(req){
 return (req.headers.cookie||'').match(/(?:^|;\s*)ls_shop_session=([\da-f]{64})(?:;|$)/)?.[1];
}
async function account(req){
 const current=token(req);
 if(!current)return null;
 const user=(await get("SELECT c.id,c.email FROM sessions s JOIN customers c ON c.id=s.customer WHERE s.token=$1 AND s.expires>$2",digest(current),Date.now()));
 return user?sessionUser(user):null;
}
const cookie=(value,age)=>sessionCookie+'='+value+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+age+(secure?'; Secure':'');
async function login(res,user){
 const value=randomBytes(32).toString('hex');
 (await run("DELETE FROM sessions WHERE expires<=$1",Date.now()));
 (await run("INSERT INTO sessions VALUES ($1,$2,$3)",digest(value),user.id,Date.now()+sessionAge*1000));
 json(res,200,{user:sessionUser(user)},{'Set-Cookie':cookie(value,sessionAge)});
}
const authAttempts=new Map();
function limitAuth(req){
 const ip=req.socket.remoteAddress;
 const now=Date.now();
 if(authAttempts.size>5000)for(const [key,value] of authAttempts)if(value.until<now)authAttempts.delete(key);
 const row=authAttempts.get(ip);
 if(!row||row.until<now){authAttempts.set(ip,{count:1,until:now+60000});return;}
 if(++row.count>20)fail(429,'Bạn thử lại sau một phút nhé.');
}
const statuses=['pending','confirmed','shipped','delivered','cancelled'];
const clean=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
const viewOrder=(order,admin=false)=>({
 code:order.code,date:order.created,status:order.status,subtotal:order.subtotal,method:order.payment_method,items:JSON.parse(order.items),
 ...(admin?{shipping:JSON.parse(order.shipping),email:order.email}:{})
});
async function catalog(){
 const settings=new Map((await all("SELECT product_id,price,in_stock,visible FROM product_settings")).map(row=>[row.product_id,row]));
 return new Map(Array.from(products,([id,product])=>{
  const row=settings.get(id);
  return [id,{...product,price:row?.price??product.price,inStock:row?.in_stock??true,visible:row?.visible??true}];
 }));
}
function orderItems(items,currentCatalog){
 if(!Array.isArray(items)||items.length<1||items.length>25)fail(400,errors.bad);
 return items.map(item=>{
  if(!item||typeof item!=='object')fail(400,errors.bad);
  const product=currentCatalog.get(item.id);
  if(!product||!Number.isInteger(item.qty)||item.qty<1||item.qty>30)fail(400,errors.bad);
  if(!product.visible||!product.inStock)fail(409,product.name+" hiện không thể đặt mua.");
  const engrave=clean(product.gift?item.gift?.name:item.engrave,60);
  const giftIds=item.gift?.items??[];
  if(!Array.isArray(giftIds)||giftIds.length>15||new Set(giftIds).size!==giftIds.length||
   giftIds.some(id=>!currentCatalog.has(id)||currentCatalog.get(id).gift)||Boolean(giftIds.length)!==Boolean(product.gift))fail(400,errors.bad);
  if(giftIds.some(id=>!currentCatalog.get(id).visible||!currentCatalog.get(id).inStock))fail(409,"Một món trong hộp quà hiện không thể đặt mua.");
  const engravedIds=item.gift?.engraveIds??[];
  if(!Array.isArray(engravedIds)||new Set(engravedIds).size!==engravedIds.length||engravedIds.some(id=>!giftIds.includes(id)))fail(400,errors.bad);
  if(engravedIds.length&&!engrave)fail(400,errors.bad);
  const unit=product.gift?giftIds.reduce((sum,id)=>sum+currentCatalog.get(id).price,0)+engravedIds.length*30000:product.price+(engrave?30000:0);
  return {id:product.id,name:product.name,qty:item.qty,giftIds,engravedIds,engrave,unit,
   ...(product.gift?{giftNames:giftIds.map(id=>currentCatalog.get(id).name),paper:clean(item.gift?.wrap,60),card:clean(item.gift?.card,400)}:{})};
 });
}
export async function handle(req,res){
 try{
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith("/api/"))fail(404,"Không tìm thấy.");
  await ready();
  if(req.method!=='GET'&&(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||'')||req.headers['sec-fetch-site']==='cross-site'))fail(403,errors.denied);
  if(req.method==='GET'&&path==='/api/catalog'){
   json(res,200,Array.from((await catalog()).values(),({id,price,inStock,visible})=>({id,price,inStock,visible})));return;
  }
  if(req.method==='GET'&&path==='/api/session'){json(res,200,{user:await account(req),demoPhone});return;}
  if(req.method==='GET'&&path==='/api/reviews'){
   json(res,200,(await all("SELECT product AS \"productId\",stars,text,updated FROM reviews ORDER BY updated DESC LIMIT 500")).map(row=>({...row,name:'Phụ huynh Little Steps'})));
   return;
  }
  if(req.method==='POST'&&['/api/register','/api/login'].includes(path)){
   limitAuth(req);
   const data=await body(req),email=clean(data.email,254).toLowerCase(),password=data.password;
   const adminLogin=path==='/api/login'&&!!shopEmail&&email===shopEmail;
   if(!adminLogin&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))fail(400,'Email chưa đúng. Hãy nhập email đã đăng ký hoặc thông tin đăng nhập Admin.');
   if(typeof password!=='string'||password.length<8||password.length>128)fail(400,'Mật khẩu cần từ 8 đến 128 ký tự.');
   if(email.endsWith(phoneDomain))fail(400,errors.bad); if(path==='/api/register'){
    if(email===shopEmail||(await get("SELECT 1 FROM customers WHERE email=$1",email)))fail(409,'Email này không thể đăng ký.');
    const user={id:randomUUID(),email},salt=randomBytes(16).toString('hex');
    (await run("INSERT INTO customers VALUES ($1,$2,$3,$4)",user.id,email,salt,passwordHash(password,salt)));
    await login(res,user);
   }else{
    const user=(await get("SELECT * FROM customers WHERE email=$1",email));
    const computed=Buffer.from(passwordHash(password,user?.salt||'unregistered'),'hex');
    if(!user||!timingSafeEqual(computed,Buffer.from(user.hash,'hex')))fail(401,'Email hoặc mật khẩu chưa đúng.');
    await login(res,user);
   }
   return;
  }
  const user=await account(req);
  if(!user)fail(401,errors.auth);
  if(req.method==='POST'&&path==='/api/logout'){
   (await run("DELETE FROM sessions WHERE token=$1",digest(token(req))));
   json(res,200,{ok:true},{'Set-Cookie':cookie('',0)});return;
  }
  if(req.method==='GET'&&path==='/api/orders'){
   json(res,200,(await all("SELECT * FROM orders WHERE customer=$1 ORDER BY created DESC",user.id)).map(row=>viewOrder(row)));return;
  }
  if(req.method==='POST'&&path==='/api/orders'){
   const data=await body(req), requestKey=clean(data.requestKey,80);
   if(!requestKey)fail(400,errors.bad);
   const previous=await get("SELECT * FROM orders WHERE customer=$1 AND request_key=$2",user.id,requestKey);
   if(previous){json(res,200,viewOrder(previous));return;}
   const items=orderItems(data.items,await catalog());
   const method=data.method??"cod";
   if(!["cod","qr"].includes(method))fail(400,errors.bad);
   const shipping=Object.fromEntries(Object.entries({name:100,phone:24,province:100,address:300,note:300}).map(([key,max])=>[key,clean(data.shipping?.[key],max)]));
   if(!requestKey||shipping.name.length<2||!/^(?:0|\+84)\d{9}$/.test(shipping.phone.replace(/[\s.-]/g,''))||!shipping.province||shipping.address.length<8)fail(400,errors.bad);
   const subtotal=items.reduce((sum,item)=>sum+item.unit*item.qty,0);
   (await run("INSERT INTO orders(code,customer,request_key,items,shipping,subtotal,created,payment_method) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT(customer,request_key) DO NOTHING",'LS-'+randomUUID(),user.id,requestKey,JSON.stringify(items),JSON.stringify(shipping),subtotal,new Date().toISOString(),method));
   json(res,201,viewOrder((await get("SELECT * FROM orders WHERE customer=$1 AND request_key=$2",user.id,requestKey))));return;
  }
  if(req.method==='GET'&&path==='/api/my-reviews'){
   json(res,200,(await all("SELECT product AS \"productId\",stars,text FROM reviews WHERE customer=$1",user.id)));return;
  }
  if(req.method==='POST'&&path==='/api/reviews'){
   const {productId,stars,text}=await body(req);
   if((productId!==0&&!products.has(productId))||!Number.isInteger(stars)||stars<1||stars>5||typeof text!=='string'||!text.trim()||text.length>1000)fail(400,errors.bad);
   const delivered=(await all("SELECT items FROM orders WHERE customer=$1 AND status<>'cancelled'",user.id));
   if(!(productId===0?delivered.length>0:delivered.some(row=>JSON.parse(row.items).some(item=>item.id===productId||item.giftIds.includes(productId)))))fail(403,'Bạn có thể đánh giá sau khi hoàn tất đơn có món này.');
   (await run("INSERT INTO reviews VALUES($1,$2,$3,$4,$5) ON CONFLICT(customer,product) DO UPDATE SET stars=excluded.stars,text=excluded.text,updated=excluded.updated",user.id,productId,stars,text.trim(),new Date().toISOString()));
   json(res,200,{ok:true});return;
  }
  if(path==='/api/admin/products'){
   if(!user.admin)fail(403,errors.denied);
   if(req.method==='GET'){
    json(res,200,Array.from((await catalog()).values()));return;
   }
   if(req.method==='POST'){
    const {id,price,inStock,visible}=await body(req);
    const product=products.get(id);
    if(!product||typeof inStock!=='boolean'||typeof visible!=='boolean'||
       (!product.gift&&(!Number.isInteger(price)||price<1000||price>100000000)))fail(400,'Vui lòng nhập giá hợp lệ từ 1.000 đến 100.000.000 đồng.');
    const effectivePrice=product.gift?product.price:price;
    await run("INSERT INTO product_settings VALUES($1,$2,$3,$4) ON CONFLICT(product_id) DO UPDATE SET price=excluded.price,in_stock=excluded.in_stock,visible=excluded.visible",id,effectivePrice,inStock,visible);
    json(res,200,{id,price:effectivePrice,inStock,visible});return;
   }
  }
  if(path==='/api/admin/orders'){
   if(!user.admin)fail(403,errors.denied);
   if(req.method==='GET'){
    json(res,200,(await all("SELECT o.*,c.email FROM orders o JOIN customers c ON c.id=o.customer ORDER BY o.created DESC")).map(row=>viewOrder(row,true)));return;
   }
   if(req.method==='POST'){
    const {code,status}=await body(req);
    if(typeof code!=='string'||!statuses.includes(status))fail(400,errors.bad);
    if(!(await run("UPDATE orders SET status=$1 WHERE code=$2",status,code)).changes)fail(404,'Không tìm thấy đơn.');
    json(res,200,{ok:true});return;
   }
  }
  fail(404,'Không tìm thấy.');
 }catch(error){
  if(!error.status)console.error(error);
  if(!res.headersSent)json(res,error.status||500,{error:error.status?error.message:'Máy chủ chưa xử lý được yêu cầu.'});
  else res.end();
 }
}
