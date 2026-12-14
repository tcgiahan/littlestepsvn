const lsPaymentLabel=method=>method==="qr"?"Chuyển khoản · Chờ shop xác nhận":"Thanh toán khi nhận hàng";
const lsOnline=document.documentElement.dataset.shopServer==="true";
const lsCloud={user:null,orders:[],reviews:[],mine:[],error:false,ready:false,demoPhone:false};
const lsStatus={pending:"Chờ cửa hàng xác nhận",confirmed:"Đã xác nhận",shipped:"Đang giao",delivered:"Đã giao",cancelled:"Đã hủy"};
async function lsApi(path,body){
 const response=await fetch("/api/"+path,body===undefined?{}:{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
 const data=await response.json();
 if(!response.ok)throw Error(data.error||"Chưa kết nối được với máy chủ.");
 return data;
}
async function lsCloudRefresh(){
 const [reviews,orders,mine]=await Promise.allSettled([lsApi("reviews"),lsCloud.user?lsApi("orders"):[],lsCloud.user?lsApi("my-reviews"):[]]);
 lsCloud.reviewError=reviews.status==="rejected";
 if(reviews.status==="fulfilled")lsCloud.reviews=reviews.value;
 if(orders.status==="fulfilled")lsCloud.orders=orders.value;
 if(mine.status==="fulfilled")lsCloud.mine=mine.value;
 lsCloud.error=[reviews,orders,mine].some(result=>result.status==="rejected");
}
function lsApplyCatalog(records){
 for(const {id,price,inStock,visible} of records){
  const product=findProduct(id);
  if(product)Object.assign(product,{price,inStock,visible});
 }
 render();
}
async function lsAdminProducts(){
 const view=document.getElementById("lsAdminProductList");
 if(!view)return;
 view.hidden=false;
 view.innerHTML="<h3>Quản lý sản phẩm</h3><p>Đang tải danh mục…</p>";
 try{
  const items=await lsApi("admin/products");
  view.innerHTML='<h3>Quản lý sản phẩm</h3><p>Sản phẩm bị ẩn sẽ biến mất khỏi danh mục. Sản phẩm hết hàng vẫn có thể xem nhưng không thể đặt mua.</p><div class="ls-admin-product-grid">'+items.map(item=>
   '<form class="ls-admin-product" data-ls-product="'+item.id+'"><h4>'+escHtml(item.name)+'</h4>'+
   (item.gift?'<p>Giá tính theo món trong hộp</p>':'<label>Giá bán (đ)<input name="price" type="number" min="1000" max="100000000" step="1" required value="'+item.price+'"></label>')+
   '<label><input type="checkbox" name="inStock" '+(item.inStock?'checked':'')+'> Còn hàng</label>'+
   '<label><input type="checkbox" name="visible" '+(item.visible?'checked':'')+'> Hiện trên cửa hàng</label>'+
   '<button type="submit" class="btn-solid">Lưu sản phẩm</button><p role="status"></p></form>'
  ).join("")+'</div>';
  view.scrollIntoView({block:"start"});
 }catch(error){view.querySelector("p").textContent=error.message;}
}
async function lsCloudStart(){
 try{
  const [session,catalog]=await Promise.allSettled([lsApi("session"),lsApi("catalog")]);
  if(session.status==="fulfilled"){lsCloud.user=session.value.user;lsCloud.demoPhone=session.value.demoPhone===true;}
  if(catalog.status==="fulfilled")lsApplyCatalog(catalog.value);
  await lsCloudRefresh();
 }catch{
  lsCloud.error=true;
 }finally{
  lsCloud.ready=true;renderAuthArea();showPage();
 }
}
async function lsCloudAuth(email,password,register){
 const {user}=await lsApi(register?"register":"login",{email,password});
 await lsCloudSignedIn(user);
}
async function lsCloudSignedIn(user){
 lsCloud.user=user;
 try{await lsCloudRefresh();}catch{lsCloud.error=true;}
 renderAuthArea();
 const target=authReturn&&authReturn!=="#login"?authReturn:"#";
 if(location.hash===target||(!location.hash&&target==="#"))showPage();
 else location.hash=target;
}
async function lsCloudLogout(){
 try{
  await lsApi("logout",{});
  Object.assign(lsCloud,{user:null,orders:[],mine:[]});
  Object.assign(shipInfo,{name:"",phone:"",province:"",address:"",note:""});
  checkoutLines=[];
  renderAuthArea();location.hash="#";
 }catch(error){showToast(error.message);}
}
let lsCheckoutKey="",lsCheckoutBusy=false;
async function lsCloudOrder(){
 if(lsCheckoutBusy)return null;
 lsCheckoutBusy=true;
 lsCheckoutKey||=crypto.randomUUID();
 try{
  const order=await lsApi("orders",{requestKey:lsCheckoutKey,method:payMethod,shipping:shipInfo,items:checkoutLines.map(item=>({id:item.id,qty:item.qty,engrave:item.engrave,gift:item.gift}))});
  lsCheckoutKey="";
  lsCloud.orders=[order,...lsCloud.orders.filter(row=>row.code!==order.code)];
  return order;
 }finally{lsCheckoutBusy=false;}
}
let lsAdminOrders=[];
function lsAdminOverview(orders){
 const count=status=>orders.filter(order=>order.status===status).length;
 const total=orders.filter(order=>order.status==="delivered").reduce((sum,order)=>sum+order.subtotal,0);
 const metrics=[["Tổng đơn",orders.length],["Chờ xác nhận",count("pending")],["Đã giao",count("delivered")],["Tiền hàng đã giao",money(total)]];
 const days=Array.from({length:7},(_,index)=>{
  const date=new Date();
  date.setDate(date.getDate()-6+index);
  return {date,label:date.toLocaleDateString("vi-VN",{day:"numeric",month:"numeric"})};
 });
 const dayKey=date=>date.toLocaleDateString("en-CA",{timeZone:"Asia/Ho_Chi_Minh"});
 const counts=days.map(day=>orders.filter(order=>dayKey(new Date(order.date))===dayKey(day.date)).length);
 const max=Math.max(1,...counts);
 return '<div class="ls-admin-metrics">'+metrics.map(([label,value])=>'<article><span>'+label+'</span><strong>'+value+'</strong></article>').join("")+
 '</div><section class="ls-admin-chart"><h3>Đơn hàng trong 7 ngày gần nhất</h3><div class="ls-admin-bars">'+days.map((day,index)=>
 '<div class="ls-admin-day"><b>'+counts[index]+'</b><i style="--bar-height:'+Math.round(counts[index]*100/max)+'%"></i><span>'+day.label+'</span></div>'
 ).join("")+'</div></section>';
}
async function lsShopAdmin(){
 const node=document.getElementById("quan-ly-don");
 if(!lsCloud.user?.admin){
  node.innerHTML='<div class="box pd-section"><h2>Quản lý đơn</h2><p>Trang dành cho tài khoản chủ shop.</p><a href="#login">Đăng nhập</a></div>';return;
 }
 node.innerHTML='<div class="box pd-section"><h2>Quản lý đơn</h2><p>Đang tải đơn…</p></div>';
 try{
  const orders=await lsApi("admin/orders");
  lsAdminOrders=orders;
  node.innerHTML='<div class="ls-admin-layout"><aside class="ls-admin-sidebar"><strong>Little Steps</strong><span>Quản trị cửa hàng</span><button type="button" data-ls-admin-target="lsAdminOverview">Tổng quan</button><button type="button" data-ls-admin-target="lsAdminOrderList">Đơn hàng</button><button type="button" data-ls-admin-catalog>Quản lý sản phẩm</button><a href="#explore">Về cửa hàng →</a></aside><div class="ls-admin-main"><header class="ls-admin-header"><h2>Quản trị cửa hàng</h2><button type="button" data-ls-admin-reload>Làm mới</button></header><div id="lsAdminOverview">'+lsAdminOverview(orders)+'</div><section id="lsAdminOrderList" class="ls-admin-orders"><h3>Đơn hàng</h3><p>Tiền hàng hiển thị chưa gồm phí giao hàng.</p>'+(
   orders.map(order=>'<article class="ls-review"><h3>'+escHtml(order.code)+'</h3><p>'+escHtml(order.shipping.name)+' · '+escHtml(order.shipping.phone)+' · '+escHtml(order.email)+'</p><p>'+escHtml(order.shipping.address)+', '+escHtml(order.shipping.province)+'</p><p>'+escHtml(order.shipping.note)+'</p><ul>'+order.items.map(item=>'<li>'+escHtml(item.name)+' × '+item.qty+(item.giftNames?.length?' · '+escHtml(item.giftNames.join(", ")):'')+(item.engrave?' · Khắc tên '+escHtml(item.engrave):'')+(item.card?' · Thiệp '+escHtml(item.card):'')+'</li>').join("")+'</ul><p>Tiền hàng: '+money(order.subtotal)+'</p><p>Thanh toán: '+lsPaymentLabel(order.method)+'</p><form data-ls-status="'+escHtml(order.code)+'"><label>Trạng thái <select name="status">'+Object.entries(lsStatus).map(([id,label])=>'<option value="'+id+'" '+(order.status===id?'selected':'')+'>'+label+'</option>').join("")+'</select></label> <button class="btn-solid">Lưu</button><p role="status"></p></form></article>').join("")||'<p>Chưa có đơn hàng.</p>')+'</section><section id="lsAdminProductList" class="ls-admin-orders" hidden></section></div></div>';
 }catch(error){node.querySelector("p").textContent=error.message;}
}
document.addEventListener("submit",async event=>{
 const form=event.target;
 if(form.matches("[data-ls-product]")){
  event.preventDefault();
  const status=form.querySelector('[role="status"]');
  const button=form.querySelector('button[type="submit"]');
  button.disabled=true;
  try{
   const saved=await lsApi("admin/products",{id:Number(form.dataset.lsProduct),price:form.elements.price?.valueAsNumber,inStock:form.elements.inStock.checked,visible:form.elements.visible.checked});
   lsApplyCatalog([saved]);
   status.textContent="Đã lưu. Khách mở lại danh mục sẽ thấy cập nhật.";
  }catch(error){status.textContent=error.message;}
  finally{button.disabled=false;}
  return;
 }
 if(!form.matches("[data-ls-status]"))return;
 event.preventDefault();
 const status=form.querySelector('[role="status"]');
 try{
  await lsApi("admin/orders",{code:form.dataset.lsStatus,status:form.elements.status.value});
  const order=lsAdminOrders.find(row=>row.code===form.dataset.lsStatus);
  if(order)order.status=form.elements.status.value;
  const overview=document.getElementById("lsAdminOverview");
  if(overview)overview.innerHTML=lsAdminOverview(lsAdminOrders);
  status.textContent="Đã cập nhật trạng thái.";
 }catch(error){status.textContent=error.message;}
});
document.addEventListener("click",event=>{
 const button=event.target.closest("[data-ls-admin-target]");
 if(button)document.getElementById(button.dataset.lsAdminTarget)?.scrollIntoView({block:"start"});
 if(event.target.closest("[data-ls-admin-catalog]"))void lsAdminProducts();
 if(event.target.closest("[data-ls-admin-reload]"))void lsShopAdmin();
});
