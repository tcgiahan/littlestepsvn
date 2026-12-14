/* =====================================================================
   LITTLE STEPS — script chính
   Dữ liệu sản phẩm nằm trong products.js (nạp trước file này)
   Các trang (đổi theo địa chỉ #):
     #            Trang chủ
     #about       Về Little Steps
     #explore     Khám phá đồ chơi
     #product-5   Chi tiết sản phẩm (5 = id sản phẩm)
     #cart        Giỏ hàng
     #checkout    Thanh toán
   ===================================================================== */

/* ---------- Tiện ích chung ---------- */
const ENGRAVE_FEE=30000;   // phí khắc tên mỗi món
const MAX_QTY=99;

/* ---------- Phí vận chuyển (kho đặt tại Bình Thạnh, TP.HCM) ----------
   Tính giống Shopee: theo VÙNG giao hàng + KHỐI LƯỢNG đơn.
   Phí = giá 500g đầu + mỗi 500g tiếp theo cộng thêm "step".
   ⚠️ Đây là GIÁ TẠM, chỉnh lại theo bảng giá đơn vị vận chuyển thật. */
const SHIP_ZONES={
 local:{label:"Nội thành TP.HCM",base:16500,step:2500,days:[1,3]},
 brvt:{label:"Khu vực Bà Rịa – Vũng Tàu",base:22000,step:3000,days:[3,5]},
 south:{label:"Nội miền Nam",base:22000,step:3000,days:[3,5]},
 far:{label:"Liên miền",base:32000,step:5000,days:[3,5]}
};
const ENGRAVE_DAYS=1;      // có món khắc tên -> giao chậm thêm khoảng 1 ngày
// 34 tỉnh/thành sau sáp nhập 2025, kèm vùng giao hàng tính từ TP.HCM
const PROVINCES=[
 ["TP. Hồ Chí Minh","local"],
 ["Bà Rịa – Vũng Tàu (nay thuộc TP.HCM)","brvt"],   // tính riêng, không tính như nội thành
 ...["Đồng Nai","Tây Ninh","Cần Thơ","Vĩnh Long","Đồng Tháp","An Giang","Cà Mau"].map(n=>[n,"south"]),
 ...["Hà Nội","Hải Phòng","Quảng Ninh","Cao Bằng","Lạng Sơn","Lai Châu","Điện Biên","Sơn La","Lào Cai","Tuyên Quang","Thái Nguyên","Phú Thọ","Bắc Ninh","Hưng Yên","Ninh Bình",
     "Thanh Hóa","Nghệ An","Hà Tĩnh","Quảng Trị","Huế","Đà Nẵng","Quảng Ngãi","Gia Lai","Đắk Lắk","Khánh Hòa","Lâm Đồng"].map(n=>[n,"far"])
];
const zoneOf=prov=>{const f=PROVINCES.find(p=>p[0]===prov);return f?SHIP_ZONES[f[1]]:null;};
// "Khoảng 1.500g" -> 1500
const weightG=p=>Number(String(p.weight||"").replace(/\D/g,""))||300;
/* ---------- Hộp quà cho bé ---------- */
const GIFT_WRAPS={pink:{name:"Hồng",color:"#FFB7C5"},purple:{name:"Tím",color:"#C9A7EB"},blue:{name:"Xanh dương",color:"#91D8F7"}};
const GIFT_CARD_MAX=3000;  // số ký tự tối đa của lời thiệp (KHÔNG tính dấu cách / xuống dòng)
const cardChars=s=>s.replace(/\s/g,"").length;
// Cắt bớt phần thừa ở cuối khi vượt quá GIFT_CARD_MAX ký tự (không tính dấu cách)
function clipCard(s){
 if(cardChars(s)<=GIFT_CARD_MAX)return s;
 let n=0,i=0;
 for(const ch of s){if(!/\s/.test(ch)&&++n>GIFT_CARD_MAX)break;i+=ch.length;}
 return s.slice(0,i);
}
const availableProduct=p=>p&&p.visible!==false&&p.inStock!==false;
const giftChoices=()=>products.filter(p=>!p.gift&&availableProduct(p));
const giftMin=()=>giftChoices().length?Math.min(...giftChoices().map(p=>p.price)):0;
const shipFee=(zone,grams)=>zone.base+Math.ceil(Math.max(0,grams-500)/500)*zone.step;
// Thông tin nhận tiền (VietQR) - THAY bằng tài khoản thật của shop
const BANK_ID="MB", ACCOUNT_NO="0123456789", ACCOUNT_NAME="LITTLE STEPS";

const $=id=>document.getElementById(id);
const money=n=>n.toLocaleString("vi-VN")+"đ";
const escHtml=t=>String(t).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const findProduct=id=>products.find(p=>p.id===Number(id));
const clampQty=n=>Math.max(1,Math.min(MAX_QTY,Math.floor(Number(n))||1));
function showToast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>t.classList.remove("show"),2200);}

/* Ảnh sản phẩm: có file ảnh thì hiện ảnh, chưa có thì hiện emoji */
function visual(p,cls="",extra=""){
 return `<div class="product-visual ${cls}" style="background:${p.bg}">${extra}${p.img?"":`<span class="emoji">${p.emoji}</span>`}${p.img?`<img class="product-img" loading="lazy" src="${p.img}" alt="${escHtml(p.name)}" onerror="this.remove()">`:""}${p.img?`<span class="ls-photo-logo" aria-hidden="true"><span class="ls-footprints" aria-hidden="true"><i></i><i></i></span> Little Steps</span>`:""}</div>`;
}
/* Đánh giá sao: điểm trung bình = tổng (số sao × số lượt) / tổng số lượt */
function ratingStats(p){ const r=[0,0,0,0,0]; const reviews=lsReviewEntries(p.id); reviews.forEach(review=>r[5-review.stars]++); const total=reviews.length; return {r,total,avg:total?reviews.reduce((sum,review)=>sum+review.stars,0)/total:0}; }
const starsHtml=avg=>`<span class="stars" role="img" aria-label="${avg.toFixed(1)} trên 5 sao"><span class="stars-fill" style="width:${avg/5*100}%">★★★★★</span>★★★★★</span>`;
// Ô số lượng theo thứ tự: dấu cộng – số lượng – dấu trừ
const qtyHtml=q=>`<div class="qty"><button type="button" data-qty="1" aria-label="Tăng số lượng">+</button><input type="number" min="1" max="${MAX_QTY}" value="${q}" data-qty-input aria-label="Số lượng"><button type="button" data-qty="-1" aria-label="Giảm số lượng">−</button></div>`;

/* =====================================================================
   1. DANH SÁCH SẢN PHẨM + BỘ LỌC + TÌM KIẾM
   ===================================================================== */
let selectedAge="all", searchTerm="";
const selectedGoals=new Set();
/* Bỏ dấu tiếng Việt để gõ "luc lac" hay "lục lạc" đều tìm được (giữ nguyên số ký tự để tô đậm đúng chỗ) */
const plain=s=>[...s].map(ch=>ch.normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/đ/g,"d").replace(/Đ/g,"D").toLowerCase()).join("");
function matchName(name,q){
 q=plain(q.trim()).replace(/\s+/g," ");
 if(!q)return {start:0,len:0};
 const n=plain(name), i=n.indexOf(q);
 if(i>=0)return {start:i,len:q.length};
 const initials=n.split(" ").map(w=>w[0]).join("");      // gõ chữ cái đầu: "bvcv" -> "Bóng vải cầu vồng"
 if(initials.startsWith(q.replace(/ /g,"")))return {start:0,len:0};
 return null;
}
/* Nhãn chữ nhật bo tròn đỏ chữ trắng: NEW (isNew) / BEST (bán chạy nhất) */
const BEST_ID=products.filter(p=>!p.gift).reduce((a,b)=>(b.sold||0)>(a.sold||0)?b:a).id;
function badgeHtml(p,inline=false){   // inline = đặt cạnh tên sản phẩm ở trang chi tiết
 const label=p.isNew?"NEW":p.id===BEST_ID?"BEST":"";
 return label?`<span class="card-badge${inline?" inline":""}" aria-label="${label==="NEW"?"Sản phẩm mới":"Bán chạy nhất"}"><b>${label}</b></span>`:"";
}
$("lsPrice").addEventListener("change",()=>render());
function render(){
 const filtered=products.filter(p=>p.visible!==false&&(selectedAge==="all"||p.age.includes(Number(selectedAge)))&&(!selectedGoals.size||p.goals.some(goal=>selectedGoals.has(goal)))&&matchName(p.name,searchTerm)&&lsPriceMatches(p.gift?giftMin():p.price))
  .sort((a,b)=>(b.gift?1:0)-(a.gift?1:0));   // hộp quà luôn đứng đầu danh sách
 $("productGrid").innerHTML=filtered.length?filtered.map(p=>`
 <article class="product-card" data-open="${p.id}" tabindex="0" aria-label="Xem chi tiết ${escHtml(p.name)}">${visual(p,"",`<span class="age-label">${lsAgeBadge(p)}</span>${badgeHtml(p)}`)}
 <div class="product-info"><h4>${p.name}</h4><p>${p.desc}</p><div class="tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div>
 <div class="product-buy"><span class="price">${p.gift?(giftMin()?"Từ "+money(giftMin()):"Hết hàng"):money(p.price)}</span><button class="add-btn" ${availableProduct(p)?"":"disabled"} aria-label="Thêm ${escHtml(p.name)} vào giỏ" data-add="${p.id}">＋</button></div></div></article>`).join(""):`<div class="empty-state">${searchTerm.trim()?"Không tìm thấy đồ chơi nào tên giống “"+escHtml(searchTerm.trim())+"”. Ba mẹ thử gõ từ khác nhé! ✨":"Chưa có sản phẩm phù hợp với bộ lọc này. Ba mẹ thử chọn kỹ năng hoặc độ tuổi khác nhé! ✨"}</div>`;
 $("resultCount").textContent=filtered.length+" sản phẩm";
 $("resultText").textContent=selectedAge==="all"&&!selectedGoals.size&&$("lsPrice").value==="all"&&!searchTerm.trim()?"Những món đồ chơi được chọn lọc cho hành trình lớn khôn.":"Đã lọc theo lựa chọn của ba mẹ.";
}
// Bấm vào khung sản phẩm -> trang chi tiết; bấm dấu + -> hỏi khắc tên rồi thêm vào giỏ
$("productGrid").addEventListener("click",e=>{
 const add=e.target.closest("[data-add]");
 if(add){const p=findProduct(add.dataset.add);if(p.gift){location.hash="#product-"+p.id;return;}openEngraveAsk(p);return;}
 const card=e.target.closest("[data-open]");
 if(card)location.hash="#product-"+card.dataset.open;
});
$("productGrid").addEventListener("keydown",e=>{
 const card=e.target.closest("[data-open]");
 if(card&&e.target===card&&(e.key==="Enter"||e.key===" ")){e.preventDefault();location.hash="#product-"+card.dataset.open;}
});
document.querySelectorAll("#ageFilters .chip").forEach(btn=>btn.addEventListener("click",()=>{document.querySelectorAll("#ageFilters .chip").forEach(x=>x.classList.remove("active"));btn.classList.add("active");selectedAge=btn.dataset.age;render();}));
function paintGoals(){
 document.querySelectorAll("#goalFilters .chip").forEach(btn=>{
  const active=btn.dataset.goal==="all"?!selectedGoals.size:selectedGoals.has(btn.dataset.goal);
  btn.classList.toggle("active",active);
  btn.setAttribute("aria-pressed",String(active));
 });
}
document.querySelectorAll("#goalFilters .chip").forEach(btn=>btn.addEventListener("click",()=>{
 const goal=btn.dataset.goal;
 if(goal==="all")selectedGoals.clear();
 else if(!selectedGoals.delete(goal))selectedGoals.add(goal);
 paintGoals();render();
}));
document.querySelectorAll("[data-quick-goal]").forEach(btn=>btn.addEventListener("click",()=>{
 selectedGoals.clear();selectedGoals.add(btn.dataset.quickGoal);
 paintGoals();render();
 $("productGrid").scrollIntoView({block:"start",behavior:"smooth"});
}));
paintGoals();
render();

/* ----- Thanh tìm kiếm + gợi ý ----- */
const searchInput=$("searchInput"), suggestBox=$("searchSuggest");
document.querySelector("#about").addEventListener("click",event=>{
 const button=event.target.closest("[data-about-age],[data-about-goal]");
 if(!button)return;
 selectedAge=button.dataset.aboutAge||"all";
 selectedGoals.clear();
 if(button.dataset.aboutGoal)selectedGoals.add(button.dataset.aboutGoal);
 searchTerm="";
 searchInput.value="";
 $("lsPrice").value="all";
 hideSuggest();
 document.querySelectorAll("#ageFilters .chip").forEach(chip=>chip.classList.toggle("active",chip.dataset.age===selectedAge));
 paintGoals();
 render();
 location.hash="#explore";
});

document.querySelector(".catalog-search").addEventListener("click",()=>{
 requestAnimationFrame(()=>{searchInput.focus({preventScroll:true});searchInput.scrollIntoView({block:"center"});});
});
let suggestIndex=-1, suggestList=[];
function showSuggest(){
 const q=searchInput.value;
 suggestList=q.trim()?products.filter(p=>p.visible!==false).map(p=>({p,m:matchName(p.name,q)})).filter(x=>x.m).slice(0,6):[];
 suggestIndex=-1;
 suggestBox.innerHTML=suggestList.length?suggestList.map((x,i)=>{
  const {name}=x.p, {start,len}=x.m;
  const label=len?escHtml(name.slice(0,start))+"<mark>"+escHtml(name.slice(start,start+len))+"</mark>"+escHtml(name.slice(start+len)):escHtml(name);
  return `<li role="option" id="sg${i}" data-i="${i}"><span class="sg-emoji">${x.p.emoji}</span><span class="sg-name">${label}</span><small>${x.p.ageText}</small></li>`;
 }).join(""):(q.trim()?'<li class="sg-empty">Không có đồ chơi nào trùng tên</li>':"");
 suggestBox.classList.toggle("show",!!q.trim());
 searchInput.setAttribute("aria-expanded",q.trim()?"true":"false");
}
function hideSuggest(){suggestBox.classList.remove("show");searchInput.setAttribute("aria-expanded","false");suggestIndex=-1;}
function pickSuggest(i){
 const p=suggestList[i].p;
 searchInput.value=p.name;searchTerm=p.name;
 selectedAge="all";selectedGoals.clear();$("lsPrice").value="all";
 document.querySelectorAll("#ageFilters .chip").forEach(c=>c.classList.toggle("active",c.dataset.age==="all"));
 paintGoals();
 render();hideSuggest();
 $("productGrid").scrollIntoView({behavior:"smooth",block:"center"});
}
function moveSuggest(d){
 const items=suggestBox.querySelectorAll("li[data-i]");if(!items.length)return;
 suggestIndex=(suggestIndex+d+items.length)%items.length;
 items.forEach((li,i)=>li.classList.toggle("active",i===suggestIndex));
 searchInput.setAttribute("aria-activedescendant","sg"+suggestIndex);
}
searchInput.addEventListener("input",()=>{searchTerm=searchInput.value;render();showSuggest();});
searchInput.addEventListener("focus",()=>{if(searchInput.value.trim())showSuggest();});
searchInput.addEventListener("keydown",e=>{
 if(e.key==="ArrowDown"){e.preventDefault();moveSuggest(1);}
 else if(e.key==="ArrowUp"){e.preventDefault();moveSuggest(-1);}
 else if(e.key==="Enter"){e.preventDefault();if(suggestIndex>=0)pickSuggest(suggestIndex);else hideSuggest();}
 else if(e.key==="Escape")hideSuggest();
});
suggestBox.addEventListener("mousedown",e=>{const li=e.target.closest("li[data-i]");if(li){e.preventDefault();pickSuggest(Number(li.dataset.i));}});
document.addEventListener("click",e=>{if(!e.target.closest(".search-box"))hideSuggest();});

/* =====================================================================
   2. VOUCHER
   ===================================================================== */
const VOUCHERS={
 price8:{type:"price",pct:8,max:80000,min:500000,title:"Giảm 8%",desc:"Tối đa 80.000đ cho đơn từ 500.000đ"},
 price15:{type:"price",pct:15,max:150000,min:700000,title:"Giảm 15%",desc:"Tối đa 150.000đ cho đơn từ 700.000đ"},
 ship30:{type:"ship",amount:30000,min:150000,title:"Giảm 30.000đ",desc:"Giảm phí vận chuyển, đơn từ 150.000đ"}
};
// Voucher đã LƯU chỉ nhớ trong lần mở trang này: tải lại / thoát trang mà chưa thanh toán thì về lại "Lưu".
// Voucher đã DÙNG (đặt hàng xong) được nhớ riêng trên trình duyệt của từng người dùng, không mất khi tải lại.
const savedVouchers=new Set();
const usedVouchers=new Set(JSON.parse(localStorage.getItem("usedVouchers")||"[]"));
localStorage.removeItem("savedVouchers");   // dọn dữ liệu của bản cũ
const storeVouchers=()=>localStorage.setItem("usedVouchers",JSON.stringify([...usedVouchers]));
function paintSaveButtons(){document.querySelectorAll(".v-save").forEach(btn=>{
 const id=btn.dataset.voucher, used=usedVouchers.has(id), s=savedVouchers.has(id);
 btn.classList.toggle("saved",s||used);btn.disabled=used;
 btn.textContent=used?"Đã dùng":s?"✓ Đã lưu":"Lưu";
 btn.closest(".voucher").classList.toggle("is-used",used);
});}
document.querySelectorAll(".v-save").forEach(btn=>btn.addEventListener("click",()=>{
 if(savedVouchers.has(btn.dataset.voucher)||usedVouchers.has(btn.dataset.voucher))return;
 savedVouchers.add(btn.dataset.voucher);paintSaveButtons();
 showToast("Đã lưu voucher “"+btn.closest(".v-main").querySelector("b").textContent+"” 🎀");
}));
paintSaveButtons();
// Số tiền voucher giảm được cho đơn có tiền hàng = sub (0 nếu chưa đủ điều kiện)
// ship = phí vận chuyển của đơn (chưa chọn tỉnh/thành thì chưa biết -> tính theo mức tối đa của voucher)
function voucherDiscount(id,sub,ship=null){
 const v=VOUCHERS[id];if(!v||sub<v.min)return 0;
 return v.type==="price"?Math.min(Math.round(sub*v.pct/100),v.max):Math.min(v.amount,ship===null?v.amount:ship);
}
// Mỗi đơn: tối đa 1 voucher giá + 1 voucher vận chuyển, ưu tiên cái giảm nhiều nhất
function bestVouchers(sub,ship=null){
 const pick=type=>[...savedVouchers].filter(id=>VOUCHERS[id]&&VOUCHERS[id].type===type)
  .map(id=>({id,d:voucherDiscount(id,sub,ship)})).filter(x=>x.d>0).sort((a,b)=>b.d-a.d)[0]||null;
 return {price:pick("price"),ship:pick("ship")};
}

/* =====================================================================
   3. GIỎ HÀNG (dữ liệu)
   ===================================================================== */
let cartItems=[];   // {key, id, engrave, qty, checked, gift?}
// Hộp quà: gift = {items:[id món], wrap:"pink|purple|blue", name:"tên bé", engraveIds:[id món khắc tên], card:"lời thiệp"|""}
const giftPrice=g=>g.items.reduce((t,id)=>t+findProduct(id).price,0)+g.engraveIds.length*ENGRAVE_FEE;
const unitPrice=it=>it.gift?giftPrice(it.gift):findProduct(it.id).price+(it.engrave?ENGRAVE_FEE:0);
const lineGrams=it=>it.gift?it.gift.items.reduce((t,id)=>t+weightG(findProduct(id)),0):weightG(findProduct(it.id));
const hasEngrave=it=>it.gift?it.gift.engraveIds.length>0:!!it.engrave;
// Dòng "Phân loại" trong giỏ hàng / thanh toán
function variantText(it){
 if(!it.gift)return it.engrave?"Khắc tên “"+escHtml(it.engrave)+"”":"Không khắc tên";
 const g=it.gift, names=g.items.map(id=>escHtml(findProduct(id).name));
 return `${g.items.length} món: ${names.join(", ")}`+
  `<br>Giấy gói ${GIFT_WRAPS[g.wrap].name.toLowerCase()}`+
  (g.engraveIds.length?` · Khắc tên “${escHtml(g.name)}” lên ${g.engraveIds.length} món`:" · Không khắc tên")+
  (g.card?" · Có thiệp":"");
}
function addToCart(id,qty=1,engrave="",silent=false,gift=null){
 const key=id+"|"+(gift?JSON.stringify(gift):engrave);
 let it=cartItems.find(x=>x.key===key);
 if(it)it.qty=clampQty(it.qty+qty);
 else{it={key,id:Number(id),engrave,qty:clampQty(qty),checked:true};if(gift)it.gift=gift;cartItems.unshift(it);}
 updateCartBadge();
 if(!silent)showToast("Đã thêm “"+findProduct(id).name+"” vào giỏ hàng 🛒");
 return it;
}
function updateCartBadge(){$("cartCount").textContent=cartItems.length;}
$("cartButton").addEventListener("click",()=>{location.hash="#cart";});

/* ----- Pop-up khắc tên khi bấm dấu + ở danh sách ----- */
let pendingProduct=null;
const askModal=$("engraveAskModal"), nameModal=$("engraveNameModal"), engraveNameInput=$("engraveNameInput");
function openModal(m){m.classList.add("show");}
function closeModals(){
 if($("voucherModal").classList.contains("show")&&applied===null)applied={price:null,ship:null};
 document.querySelectorAll(".modal-overlay.show").forEach(m=>m.classList.remove("show"));
 pendingProduct=null;
}
function openEngraveAsk(product){pendingProduct=product;$("engraveAskProduct").textContent=product.name;openModal(askModal);}
$("engraveNo").addEventListener("click",()=>{const p=pendingProduct;closeModals();addToCart(p.id,1,"");});
$("engraveYes").addEventListener("click",()=>{askModal.classList.remove("show");engraveNameInput.value="";openModal(nameModal);engraveNameInput.focus();});
function confirmEngrave(){const n=engraveNameInput.value.trim();if(!n){showToast("Ba mẹ nhập tên bé trước nhé!");engraveNameInput.focus();return;}const p=pendingProduct;closeModals();addToCart(p.id,1,n);}
$("engraveOk").addEventListener("click",confirmEngrave);
engraveNameInput.addEventListener("keydown",e=>{if(e.key==="Enter")confirmEngrave();});
document.querySelectorAll("[data-close-modal]").forEach(el=>el.addEventListener("click",closeModals));
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModals();});

/* =====================================================================
   4. TRANG CHI TIẾT SẢN PHẨM
   ===================================================================== */
let pd={id:null,qty:1,engraveOn:false,engraveName:"",giftItems:[]};
const giftItemsSum=()=>pd.giftItems.reduce((t,id)=>t+findProduct(id).price,0);
const giftPriceHtml=()=>pd.giftItems.length?`${money(giftItemsSum())}<small>Đã chọn ${pd.giftItems.length} món</small>`:`Từ ${money(giftMin())}<small>Ba mẹ tick chọn món ở bảng bên dưới</small>`;
function renderProduct(p){
 if(pd.id!==p.id)pd={id:p.id,qty:1,engraveOn:false,engraveName:"",giftItems:[]};
 const {r,total,avg}=ratingStats(p);
 $("product").innerHTML=`<div class="shop-wrap">
  <nav class="box crumbs" aria-label="Đường dẫn"><a href="#">Trang chủ</a> › <a href="#explore">Khám phá đồ chơi</a> › <span>${p.name}</span></nav>
  <div class="box pd-main">
   <div class="pd-media">
    ${visual(p,"pd-img",`<span class="age-label">${lsAgeBadge(p)}</span>`)}
    ${lsProductGallery(p)}
   </div>
   <div class="pd-info">
    <h1>${p.name}${badgeHtml(p,true)}</h1>
    <hr>
    <div class="pd-rating">
     ${total?`<span class="pd-avg">${avg.toFixed(1)}</span>${starsHtml(avg)}`:"Chưa có điểm đánh giá"}
     <span class="sep"></span><span><b>${total}</b> Đánh giá</span>
    </div>
    <div class="pd-price" id="pdPrice">${p.gift?giftPriceHtml():money(p.price)}</div>
    <div class="pd-row"><span class="pd-label">Vận chuyển</span><div>🚚 Giao từ Bình Thạnh, TP.HCM<small> · Phí vận chuyển tính theo địa chỉ nhận hàng và khối lượng đơn. Giảm đến 30.000đ với voucher vận chuyển cho đơn từ 150.000đ</small></div></div>
    ${p.gift?`<div class="pd-row"><span class="pd-label">Hộp quà</span><div>🎀 Chọn giấy gói, khắc tên &amp; thiệp cho bé sau khi bấm Thêm vào giỏ hàng / Mua ngay</div></div>`:
    `<div class="pd-row"><span class="pd-label">Khắc tên bé</span><div class="pd-opts">
     <button type="button" class="opt ${pd.engraveOn?"":"on"}" data-engrave="0">Không khắc tên</button><button type="button" class="opt ${pd.engraveOn?"on":""}" data-engrave="1">Khắc tên (+${money(ENGRAVE_FEE)})</button>
     ${pd.engraveOn?`<input id="pdEngrave" maxlength="18" placeholder="Nhập tên bé, ví dụ: Bảo An" autocomplete="off" value="${escHtml(pd.engraveName)}">`:""}
    </div></div>`}
    <div class="pd-row"><span class="pd-label">Số lượng</span><div class="pd-qty">${qtyHtml(pd.qty)}<small>${availableProduct(p)&&(!p.gift||giftChoices().length)?"Còn hàng":"Hết hàng"}</small></div></div>
    <div class="pd-actions"><button type="button" class="btn-outline" data-pd-add ${availableProduct(p)&&(!p.gift||giftChoices().length)?"":"disabled"}>🛒 Thêm vào giỏ hàng</button><button type="button" class="btn-solid" data-pd-buy ${availableProduct(p)&&(!p.gift||giftChoices().length)?"":"disabled"}>Mua ngay</button></div>
   </div>
  </div>
  ${p.gift?`<div class="box pd-section">
   <h3>CHỌN MÓN CHO HỘP QUÀ</h3>${lsProductIntro(p)}
   <p class="gift-hint">Tick vào món đồ chơi ba mẹ muốn bỏ vào hộp quà, giá hộp quà sẽ cộng thêm theo giá từng món.</p>
   <div class="gift-pick">${giftChoices().map(g=>`<label class="gift-item ${pd.giftItems.includes(g.id)?"on":""}">
    <input type="checkbox" data-gift-item="${g.id}" ${pd.giftItems.includes(g.id)?"checked":""}><i class="gift-tick" aria-hidden="true"></i>
    ${visual(g,"thumb")}<span class="gift-name"><b>${g.name}</b><small>${g.ageText}</small></span><span class="gift-price">${money(g.price)}</span></label>`).join("")}</div>
  </div>`:`<div class="box pd-section">
   <h3>CHI TIẾT SẢN PHẨM</h3>
   <dl class="pd-spec">
    <dt>Danh mục</dt><dd>Little Steps › Khám phá đồ chơi${p.group?" › "+p.group:""}</dd>
    <dt>Độ tuổi</dt><dd>${lsAgeBadge(p)}</dd>
    <dt>Kỹ năng phát triển</dt><dd><div class="tags">${p.tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div></dd>
    <dt>Xuất xứ</dt><dd>${p.origin||"—"}</dd>
    <dt>Trọng lượng</dt><dd>${p.weight||"—"}</dd>
    <dt>Kích thước</dt><dd>${p.dimensions?escHtml(p.dimensions):"Chưa có số đo. Liên hệ shop để xác nhận."}</dd>
    <dt>Chất liệu</dt><dd>${p.material||"—"}</dd>
    <dt>Bảo hành</dt><dd>${p.warranty?escHtml(p.warranty):"Liên hệ shop để xác nhận thời hạn"} · <a class="link-btn" href="#bao-hanh">Xem chính sách</a></dd>
   </dl>
   <h3>GIỚI THIỆU SẢN PHẨM</h3>
   <h4>Thành phần</h4><p>${p.contents||""}</p>${lsProductIntro(p)}
   <h4>Bé có thể rèn kỹ năng gì?</h4>${lsSkillDetails(p)}
   <h4>Ba mẹ chơi cùng bé thế nào?</h4>${(p.usage||[]).length>1?`<ol>${p.usage.map(u=>`<li>${u}</li>`).join("")}</ol>`:`<p>${(p.usage||[""])[0]}</p>`}
   <h4>Hướng dẫn bảo quản</h4><p>${p.care||""}</p><p><a href="#bao-hanh">Xem chính sách bảo hành</a></p>
  </div>`}
  <div class="box pd-section">
   ${lsSafety(p)}<h3>ĐÁNH GIÁ SẢN PHẨM</h3>
   ${lsOnline&&lsCloud.reviewError?"<p>Chưa tải được đánh giá. Ba mẹ thử tải lại trang nhé.</p>":""}
   <div class="rv">
    <div class="rv-score"><div><b>${total?avg.toFixed(1):"Chưa có điểm"}</b>${total?" trên 5":""}</div>${starsHtml(avg)}<small>${total} lượt đánh giá</small></div>
    <div class="rv-bars">${[5,4,3,2,1].map((s,i)=>`<div class="rv-bar"><span>${s} ★</span><i><em style="width:${total?r[i]/total*100:0}%"></em></i><span>${r[i]}</span></div>`).join("")}</div>
   </div> ${lsReviews(p.id)} ${lsReviewForm(p)} ${lsSampleReviewSection(p.id)}
  </div> ${lsRelated(p)}
 </div>`;
}
function pdEngraveValue(){
 if(!pd.engraveOn)return "";
 const n=pd.engraveName.trim();
 if(!n){showToast("Ba mẹ nhập tên bé để khắc nhé!");const i=$("pdEngrave");if(i){i.classList.add("invalid");i.focus();}return null;}
 return n;
}
$("product").addEventListener("click",e=>{
 const p=findProduct(pd.id);if(!p)return;
 const photo=e.target.closest("[data-gallery-photo]");
 if(photo){
  const img=$("product").querySelector(".pd-img img");
  if(img){
   img.src=photo.dataset.galleryPhoto;img.alt=photo.dataset.galleryLabel;
   $("product").querySelectorAll("[data-gallery-photo]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn===photo)));
  }
  return;
 }
 const eg=e.target.closest("[data-engrave]");
 if(eg){pd.engraveOn=eg.dataset.engrave==="1";renderProduct(p);if(pd.engraveOn)$("pdEngrave").focus();return;}
 const q=e.target.closest("[data-qty]");
 if(q){pd.qty=clampQty(pd.qty+Number(q.dataset.qty));$("product").querySelector("[data-qty-input]").value=pd.qty;return;}
 // Hộp quà: phải chọn ít nhất 1 món rồi mới mở bảng giấy gói / khắc tên / thiệp
 const giftBtn=p.gift&&e.target.closest("[data-pd-add],[data-pd-buy]");
 if(giftBtn){
  if(!pd.giftItems.length){showToast("Ba mẹ tick chọn ít nhất 1 món cho hộp quà nhé 🎁");$("product").querySelector(".gift-pick").scrollIntoView({behavior:"smooth",block:"center"});return;}
  openGiftModal(giftBtn.matches("[data-pd-buy]")?"buy":"add");return;
 }
 if(e.target.closest("[data-pd-add]")){const n=pdEngraveValue();if(n===null)return;addToCart(p.id,pd.qty,n);return;}
 if(e.target.closest("[data-pd-buy]")){
  const n=pdEngraveValue();if(n===null)return;
  const it=addToCart(p.id,pd.qty,n,true);
  cartItems.forEach(x=>x.checked=x===it);   // giống Shopee: Mua ngay -> vào giỏ, chỉ chọn sẵn món này
  location.hash="#cart";
 }
});
$("product").addEventListener("input",e=>{if(e.target.id==="pdEngrave"){pd.engraveName=e.target.value;e.target.classList.remove("invalid");}});
$("product").addEventListener("change",e=>{
 if(e.target.matches("[data-qty-input]")){pd.qty=clampQty(e.target.value);e.target.value=pd.qty;return;}
 const g=e.target.closest("[data-gift-item]");
 if(g){   // tick / bỏ tick món trong hộp quà -> cập nhật giá ngay, không vẽ lại cả trang
  const id=Number(g.dataset.giftItem);
  pd.giftItems=g.checked?[...pd.giftItems,id]:pd.giftItems.filter(x=>x!==id);
  g.closest(".gift-item").classList.toggle("on",g.checked);
  $("pdPrice").innerHTML=giftPriceHtml();
 }
});

/* ----- Bảng hộp quà: giấy gói, khắc tên, thiệp ----- */
let gm={mode:"add",wrap:"pink",engraveOn:false,name:"",engraveIds:[],cardOn:false,card:""};
let previewGiftName=null;
const giftPreviewForm=$("lsGiftPreviewForm");
if(giftPreviewForm){
 const input=$("lsGiftPreviewInput"), preview=$("lsGiftPreviewName");
 input.addEventListener("input",()=>{preview.textContent=input.value.trim()||"Tên bé";});
 giftPreviewForm.addEventListener("submit",event=>{
  event.preventDefault();
  previewGiftName=input.value.trim();
  location.hash="#product-16";
 });
}
function openGiftModal(mode){
 if(previewGiftName!==null){gm.name=previewGiftName;gm.engraveOn=!!previewGiftName;gm.engraveIds=[];previewGiftName=null;}
 gm.mode=mode;
 gm.engraveIds=gm.engraveIds.filter(id=>pd.giftItems.includes(id));   // bỏ món đã bỏ tick
 renderGiftModal();openModal($("giftModal"));
}
function renderGiftModal(){
 const items=pd.giftItems.map(findProduct);
 const total=giftItemsSum()+(gm.engraveOn?gm.engraveIds.length*ENGRAVE_FEE:0);
 $("gmBody").innerHTML=`
  <div class="gm-step"><h4>1. Màu giấy gói</h4>
   <div class="gm-wraps" role="radiogroup" aria-label="Màu giấy gói">${Object.entries(GIFT_WRAPS).map(([k,w])=>`
    <button type="button" class="gm-wrap ${gm.wrap===k?"on":""}" data-wrap="${k}" role="radio" aria-checked="${gm.wrap===k}"><i style="background:${w.color}"></i><span>${w.name}</span></button>`).join("")}</div>
  </div>
  <div class="gm-step"><h4>2. Khắc tên bé <small>(+${money(ENGRAVE_FEE)} mỗi món)</small></h4>
   <div><button type="button" class="opt ${gm.engraveOn?"on":""}" data-gm-engrave="1">Có</button><button type="button" class="opt ${gm.engraveOn?"":"on"}" data-gm-engrave="0">Không</button></div>
   ${gm.engraveOn?`<input id="gmName" maxlength="18" placeholder="Nhập tên bé, ví dụ: Bảo An" autocomplete="off" value="${escHtml(gm.name)}">
   <p class="gm-sub">Chọn món muốn khắc tên:</p>
   <div class="gm-list">${items.map(p=>`<button type="button" class="gm-item ${gm.engraveIds.includes(p.id)?"on":""}" data-gm-item="${p.id}" aria-pressed="${gm.engraveIds.includes(p.id)}"><i class="gm-dot"></i><span>${p.name}</span></button>`).join("")}</div>`:""}
  </div>
  <div class="gm-step"><h4>3. Gửi thiệp cho bé</h4>
   <div><button type="button" class="opt ${gm.cardOn?"on":""}" data-gm-card="1">Có</button><button type="button" class="opt ${gm.cardOn?"":"on"}" data-gm-card="0">Không</button></div>
   ${gm.cardOn?`<textarea id="gmCard" rows="5" placeholder="Viết lời chúc gửi bé…">${escHtml(gm.card)}</textarea>
   <small class="gm-count" id="gmCount">${cardChars(gm.card)}/${GIFT_CARD_MAX} ký tự (không tính dấu cách)</small>`:""}
  </div>
  <div class="gm-total">Giá hộp quà: <b id="gmTotal">${money(total)}</b></div>`;
 $("gmOk").textContent=gm.mode==="buy"?"Mua ngay":"Thêm vào giỏ hàng";
}
$("gmBody").addEventListener("click",e=>{
 const w=e.target.closest("[data-wrap]");
 if(w){gm.wrap=w.dataset.wrap;renderGiftModal();return;}
 const en=e.target.closest("[data-gm-engrave]");
 if(en){gm.engraveOn=en.dataset.gmEngrave==="1";renderGiftModal();if(gm.engraveOn)$("gmName").focus();return;}
 const it=e.target.closest("[data-gm-item]");
 if(it){const id=Number(it.dataset.gmItem);gm.engraveIds=gm.engraveIds.includes(id)?gm.engraveIds.filter(x=>x!==id):[...gm.engraveIds,id];renderGiftModal();return;}
 const c=e.target.closest("[data-gm-card]");
 if(c){gm.cardOn=c.dataset.gmCard==="1";renderGiftModal();if(gm.cardOn)$("gmCard").focus();}
});
$("gmBody").addEventListener("input",e=>{
 if(e.target.id==="gmName"){gm.name=e.target.value;e.target.classList.remove("invalid");}
 if(e.target.id==="gmCard"){
  const v=clipCard(e.target.value);
  if(v!==e.target.value){e.target.value=v;showToast("Lời thiệp tối đa "+GIFT_CARD_MAX.toLocaleString("vi-VN")+" ký tự (không tính dấu cách)");}
  gm.card=v;e.target.classList.remove("invalid");
  $("gmCount").textContent=cardChars(v)+"/"+GIFT_CARD_MAX+" ký tự (không tính dấu cách)";
 }
});
$("gmBack").addEventListener("click",()=>$("giftModal").classList.remove("show"));
$("gmOk").addEventListener("click",()=>{
 const bad=(id,msg)=>{showToast(msg);const i=$(id);if(i){i.classList.add("invalid");i.focus();}};
 if(gm.engraveOn&&!gm.name.trim())return bad("gmName","Ba mẹ nhập tên bé để khắc nhé!");
 if(gm.engraveOn&&!gm.engraveIds.length)return showToast("Ba mẹ chọn món muốn khắc tên nhé (hoặc bấm Không)");
 if(gm.cardOn&&!gm.card.trim())return bad("gmCard","Ba mẹ viết lời thiệp cho bé nhé!");
 const order=pd.giftItems.slice().sort((a,b)=>a-b);
 const gift={items:order,wrap:gm.wrap,
  name:gm.engraveOn?gm.name.trim():"",engraveIds:gm.engraveOn?order.filter(id=>gm.engraveIds.includes(id)):[],
  card:gm.cardOn?gm.card.trim():""};
 $("giftModal").classList.remove("show");
 const it=addToCart(pd.id,pd.qty,"",gm.mode==="buy",gift);
 if(gm.mode==="buy"){cartItems.forEach(x=>x.checked=x===it);location.hash="#cart";}
});

/* =====================================================================
   5. TRANG GIỎ HÀNG
   ===================================================================== */
function renderCartPage(){
 const el=$("cart");
 if(!cartItems.length){
  el.innerHTML=`<div class="shop-wrap"><h2 class="page-title">🛒 Giỏ hàng</h2><div class="box cart-empty-box"><div class="big">🧸</div><p>Giỏ hàng của ba mẹ còn trống</p><a class="btn-solid" href="#explore">Khám phá đồ chơi</a></div></div>`;
  return;
 }
 const checked=cartItems.filter(i=>i.checked), all=checked.length===cartItems.length;
 const total=checked.reduce((t,i)=>t+unitPrice(i)*i.qty,0), count=checked.reduce((t,i)=>t+i.qty,0);
 el.innerHTML=`<div class="shop-wrap">
  <h2 class="page-title">🛒 Giỏ hàng</h2>
  <div class="box cart-head"><label class="ck"><input type="checkbox" data-all ${all?"checked":""}> Sản phẩm</label><span>Đơn giá</span><span>Số lượng</span><span>Số tiền</span><span>Thao tác</span></div>
  <div class="box cart-shop">
   <div class="cart-shop-name"><label class="ck"><input type="checkbox" data-all ${all?"checked":""}> <b>✦ Little Steps</b></label><span class="shop-badge">Yêu thích</span></div>
   ${cartItems.map(it=>{const p=findProduct(it.id);return `<div class="cart-line" data-key="${escHtml(it.key)}">
    <label class="ck"><input type="checkbox" data-check ${it.checked?"checked":""} aria-label="Chọn ${escHtml(p.name)}"></label>
    <a class="cl-prod" href="#product-${p.id}">${visual(p,"thumb")}<span><b>${p.name}</b><small>Phân loại: ${variantText(it)}</small></span></a>
    <span class="cl-price">${money(unitPrice(it))}</span>
    <span class="cl-qty">${qtyHtml(it.qty)}</span>
    <span class="cl-sum">${money(unitPrice(it)*it.qty)}</span>
    <button type="button" class="link-btn" data-remove>Xóa</button>
   </div>`;}).join("")}
   <div class="cart-ship-note">🚚 Phí vận chuyển tính theo địa chỉ nhận hàng và khối lượng ở bước thanh toán &nbsp;·&nbsp; 🎀 Voucher đã lưu sẽ được chọn ở bước thanh toán</div>
  </div>
  <div class="box cart-bar">
   <label class="ck"><input type="checkbox" data-all ${all?"checked":""}> Chọn tất cả (${cartItems.length})</label>
   <button type="button" class="link-btn" data-remove-checked>Xóa</button>
   <div class="cart-bar-total">Tổng thanh toán (${count} sản phẩm): <b>${money(total)}</b></div>
   <button type="button" class="btn-solid" data-buy ${checked.length?"":"disabled"}>Mua hàng</button>
  </div>
 </div>`;
}
const lineOf=el=>{const row=el.closest(".cart-line");return row&&cartItems.find(i=>i.key===row.dataset.key);};
$("cart").addEventListener("change",e=>{
 const t=e.target;
 if(t.matches("[data-all]"))cartItems.forEach(i=>i.checked=t.checked);
 else if(t.matches("[data-check]"))lineOf(t).checked=t.checked;
 else if(t.matches("[data-qty-input]"))lineOf(t).qty=clampQty(t.value);
 else return;
 renderCartPage();
});
$("cart").addEventListener("click",e=>{
 const q=e.target.closest("[data-qty]");
 if(q){const it=lineOf(q);it.qty=clampQty(it.qty+Number(q.dataset.qty));renderCartPage();return;}
 if(e.target.closest("[data-remove]")){const it=lineOf(e.target);cartItems=cartItems.filter(x=>x!==it);updateCartBadge();renderCartPage();return;}
 if(e.target.closest("[data-remove-checked]")){
  const n=cartItems.filter(i=>i.checked).length;
  if(!n){showToast("Ba mẹ chưa chọn sản phẩm nào để xóa");return;}
  if(!confirm("Bỏ "+n+" sản phẩm đã chọn khỏi giỏ hàng?"))return;
  cartItems=cartItems.filter(i=>!i.checked);updateCartBadge();renderCartPage();return;
 }
 if(e.target.closest("[data-buy]")){
  checkoutLines=cartItems.filter(i=>i.checked);applied=null;
  if(!currentUser()){authReturn="#checkout";showToast("Ba mẹ đăng nhập để đặt hàng nhé 💗");location.hash="#login";return;}
  location.hash="#checkout";
 }
});

/* =====================================================================
   6. TRANG THANH TOÁN
   ===================================================================== */
let checkoutLines=[];      // các món đã chọn ở giỏ hàng
let applied=null;          // null = chưa chọn voucher; {price:id|null, ship:id|null} = đã xác nhận
let payMethod="cod";
const shipInfo={name:"",phone:"",province:"",address:"",note:""};
function checkoutSums(){
 const sub=checkoutLines.reduce((t,i)=>t+unitPrice(i)*i.qty,0);
 const grams=checkoutLines.reduce((t,i)=>t+lineGrams(i)*i.qty,0);
 const zone=zoneOf(shipInfo.province), ship=zone?shipFee(zone,grams):null;   // null = chưa chọn tỉnh/thành
 const dp=applied&&applied.price?voucherDiscount(applied.price,sub):0;
 const ds=ship!==null&&applied&&applied.ship?voucherDiscount(applied.ship,sub,ship):0;
 return {sub,grams,zone,ship,dp,ds,total:sub+(ship||0)-dp-ds,count:checkoutLines.reduce((t,i)=>t+i.qty,0)};
}
// Ngày nhận dự kiến: hôm nay + số ngày theo vùng (+1 ngày nếu có món khắc tên)
function deliveryWindow(zone){
 const extra=checkoutLines.some(hasEngrave)?ENGRAVE_DAYS:0;
 const day=n=>{const d=new Date();d.setDate(d.getDate()+n);return d;};
 const fmt=d=>["CN","T2","T3","T4","T5","T6","T7"][d.getDay()]+", "+d.getDate()+"/"+(d.getMonth()+1);
 return {from:fmt(day(zone.days[0]+extra)),to:fmt(day(zone.days[1]+extra)),extra};
}
const fmtKg=g=>g>=1000?(g/1000).toLocaleString("vi-VN",{maximumFractionDigits:1})+"kg":g+"g";
function renderCheckout(){
 const s=checkoutSums();
 const chips=applied?[applied.price,applied.ship].filter(Boolean).map(id=>`<span class="vchip ${VOUCHERS[id].type}">${VOUCHERS[id].type==="ship"?"🚚 Vận chuyển: ":"🎀 "}${VOUCHERS[id].title}</span>`).join(""):"";
 $("checkout").innerHTML=`<div class="shop-wrap">
  <h2 class="page-title">Thanh toán</h2>
  <div class="box ck-address">
   <h3>📍 Địa chỉ nhận hàng</h3>
   <div class="addr-grid">
    <label>Họ và tên người nhận<input data-ship="name" value="${escHtml(shipInfo.name)}" autocomplete="name" placeholder="Ví dụ: Nguyễn Thu Hà"></label>
    <label>Số điện thoại<input data-ship="phone" value="${escHtml(shipInfo.phone)}" inputmode="tel" autocomplete="tel" placeholder="Ví dụ: 0912 345 678"></label>
    <label>Tỉnh/Thành phố<select data-ship="province" autocomplete="address-level1">
     <option value="">— Chọn tỉnh/thành phố —</option>
     ${PROVINCES.map(([n])=>`<option ${shipInfo.province===n?"selected":""}>${n}</option>`).join("")}
    </select></label>
    <label>Địa chỉ cụ thể<input data-ship="address" value="${escHtml(shipInfo.address)}" autocomplete="street-address" placeholder="Số nhà, tên đường, phường/xã"></label>
   </div>
  </div>
  <div class="box ck-products">
   <div class="ck-head"><b>Sản phẩm</b><span>Đơn giá</span><span>Số lượng</span><span>Thành tiền</span></div>
   ${checkoutLines.map(it=>{const p=findProduct(it.id);return `<div class="ck-line">
    <div class="cl-prod">${visual(p,"thumb")}<span><b>${p.name}</b><small>Phân loại: ${variantText(it)}</small></span></div>
    <span>${money(unitPrice(it))}</span><span>${it.qty}</span><span class="cl-sum">${money(unitPrice(it)*it.qty)}</span></div>`;}).join("")}
   <div class="ck-extra">
    <label>Lời nhắn<input data-ship="note" value="${escHtml(shipInfo.note)}" placeholder="Lưu ý cho Little Steps (không bắt buộc)"></label>
    <div class="ck-ship"><span>🚚 Giao hàng tiêu chuẩn<small>${s.zone?s.zone.label+" · ":""}Khối lượng ${fmtKg(s.grams)}</small></span><b>${s.ship===null?"—":money(s.ship)}</b></div>
    <div class="ck-eta">${s.zone?(()=>{const w=deliveryWindow(s.zone);
      return `📦 Dự kiến nhận hàng: <b>${w.from} – ${w.to}</b>${w.extra?`<small>Đã cộng thêm khoảng ${w.extra} ngày để khắc tên cho bé</small>`:""}`;})()
     :`📦 Ba mẹ chọn tỉnh/thành phố để xem phí vận chuyển và ngày nhận hàng dự kiến`}</div>
   </div>
   <div class="ck-subtotal">Tổng số tiền (${s.count} sản phẩm): <b>${money(s.sub)}</b></div>
  </div>
  <div class="box ck-voucher">
   <h3>🎀 Voucher Little Steps</h3>
   <div class="ck-voucher-chips">${chips||'<span class="muted">Chưa áp dụng voucher</span>'}</div>
   <button type="button" class="link-btn strong" data-pick-voucher>Chọn voucher</button>
  </div>
  <div class="box ck-pay">
   <h3>Phương thức thanh toán</h3>
   <div class="pay-opts">
    <button type="button" class="opt ${payMethod==="cod"?"on":""}" data-pay="cod">💵 Thanh toán khi nhận hàng</button>
    <button type="button" class="opt ${payMethod==="qr"?"on":""}" data-pay="qr">🏦 Chuyển khoản ngân hàng</button>
    ${lsOnline&&payMethod==="qr"?`<p>Sau khi đặt hàng, đơn sẽ ở trạng thái chờ shop xác nhận. Shop sẽ gửi thông tin chuyển khoản trước khi ba mẹ thanh toán.</p>`:""}
   </div>
   <div class="ck-summary">
    <div><span>Tổng tiền hàng</span><span>${money(s.sub)}</span></div>
    <div><span>Tổng tiền phí vận chuyển</span><span>${s.ship===null?"Chọn tỉnh/thành":money(s.ship)}</span></div>
    ${s.ds?`<div class="disc ship"><span>Giảm giá phí vận chuyển</span><span>− ${money(s.ds)}</span></div>`:""}
    ${s.dp?`<div class="disc price"><span>Voucher ${VOUCHERS[applied.price].title}</span><span>− ${money(s.dp)}</span></div>`:""}
    <div class="grand"><span>Tổng thanh toán</span><b>${money(s.total)}</b></div>
   </div>
   <div class="ck-order"><a class="link-btn" href="#cart">‹ Quay lại giỏ hàng</a><button type="button" class="btn-solid big" data-order>Đặt hàng</button></div>
  </div>
 </div>`;
}
function enterCheckout(){
 renderCheckout();
 // Có voucher đã lưu đủ điều kiện -> hiện bảng voucher, chọn sẵn cái giảm nhiều nhất, chờ ba mẹ Xác nhận
 if(applied===null){const s=checkoutSums(),b=bestVouchers(s.sub,s.ship);if(b.price||b.ship)openVoucherModal(b);}
}
$("checkout").addEventListener("input",e=>{const k=e.target.dataset.ship;if(k){shipInfo[k]=e.target.value;e.target.classList.remove("invalid");}});
// Đổi tỉnh/thành -> tính lại phí vận chuyển & ngày nhận hàng
$("checkout").addEventListener("change",e=>{if(e.target.dataset.ship==="province"){renderCheckout();$("checkout").querySelector('[data-ship="province"]').focus();}});
$("checkout").addEventListener("click",e=>{
 const pay=e.target.closest("[data-pay]");
 if(pay){payMethod=pay.dataset.pay;renderCheckout();return;}
 if(e.target.closest("[data-pick-voucher]")){openVoucherModal(null);return;}
 if(e.target.closest("[data-order]"))placeOrder();
});

/* ----- Bảng chọn voucher ----- */
let vmSel={price:null,ship:null};
function openVoucherModal(pre){
 vmSel=pre?{price:pre.price&&pre.price.id,ship:pre.ship&&pre.ship.id}:{price:applied?applied.price:null,ship:applied?applied.ship:null};
 renderVoucherModal();openModal($("voucherModal"));
}
function renderVoucherModal(){
 const {sub,ship}=checkoutSums();
 const avail=[...savedVouchers].filter(id=>VOUCHERS[id]&&!usedVouchers.has(id));
 const group=(type,label)=>{
  const ids=avail.filter(id=>VOUCHERS[id].type===type);
  return `<div class="vm-group"><h4>${label}</h4>${ids.length?ids.map(id=>{
   const v=VOUCHERS[id], d=voucherDiscount(id,sub,ship), ok=d>0;
   return `<div class="vm-item ${type} ${vmSel[type]===id?"on":""} ${ok?"":"off"}" data-vid="${id}" role="radio" aria-checked="${vmSel[type]===id}" tabindex="${ok?0:-1}">
    <div class="vm-stub">${type==="ship"?"🚚":"🎀"}</div>
    <div class="vm-text"><b>${v.title}</b><span>${v.desc}</span><em>${ok?"Tiết kiệm "+money(d):"Mua thêm "+money(v.min-sub)+" để dùng voucher này"}</em></div>
    <i class="vm-radio"></i></div>`;}).join(""):`<div class="vm-empty">Ba mẹ chưa lưu ${label.toLowerCase()} nào</div>`}</div>`;
 };
 $("vmBody").innerHTML=avail.length?group("price","Voucher giảm giá")+group("ship","Voucher vận chuyển"):
  `<div class="vm-empty">Ba mẹ chưa lưu voucher nào.<br>Bấm <b>Lưu</b> trên voucher ở trang <a href="#explore" data-close-modal-link>Khám phá đồ chơi</a> để dùng khi thanh toán nhé!</div>`;
}
$("vmBody").addEventListener("click",e=>{
 if(e.target.closest("[data-close-modal-link]")){closeModals();return;}
 const it=e.target.closest(".vm-item");if(!it||it.classList.contains("off"))return;
 const type=VOUCHERS[it.dataset.vid].type;
 vmSel[type]=vmSel[type]===it.dataset.vid?null:it.dataset.vid;   // bấm lần nữa để bỏ chọn
 renderVoucherModal();
});
$("vmBody").addEventListener("keydown",e=>{if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("vm-item")){e.preventDefault();e.target.click();}});
$("vmOk").addEventListener("click",()=>{
 applied={price:vmSel.price,ship:vmSel.ship};
 $("voucherModal").classList.remove("show");renderCheckout();
 if(applied.price||applied.ship)showToast("Đã áp dụng voucher 🎉");
});
$("vmBack").addEventListener("click",()=>{if(applied===null)applied={price:null,ship:null};$("voucherModal").classList.remove("show");});

/* ----- Đặt hàng ----- */
function placeOrder(){
 const need=(k,ok,msg)=>{if(ok)return true;showToast(msg);const i=$("checkout").querySelector(`[data-ship="${k}"]`);i.classList.add("invalid");i.focus();return false;};
 if(!need("name",shipInfo.name.trim().length>=2,"Ba mẹ nhập họ tên người nhận nhé"))return;
 if(!need("phone",/^(0|\+84)\d{9}$/.test(shipInfo.phone.replace(/[\s.-]/g,"")),"Số điện thoại chưa đúng (10 số, bắt đầu bằng 0)"))return;
 if(!need("province",!!zoneOf(shipInfo.province),"Ba mẹ chọn tỉnh/thành phố nhận hàng nhé"))return;
 if(!need("address",shipInfo.address.trim().length>=8,"Ba mẹ nhập địa chỉ nhận hàng đầy đủ nhé"))return;
 const s=checkoutSums(), code="LS"+String(Date.now()).slice(-8);
 if(payMethod==="qr"&&!lsOnline){
  $("qrImage").src="https://img.vietqr.io/image/"+BANK_ID+"-"+ACCOUNT_NO+"-compact2.png?amount="+s.total+"&addInfo="+encodeURIComponent(code)+"&accountName="+encodeURIComponent(ACCOUNT_NAME);
  $("qrAmount").textContent=money(s.total);$("qrNote").textContent=code;
  $("qrModal").dataset.code=code;openModal($("qrModal"));
 }else finishOrder(code,s.total);
}
$("qrBack").addEventListener("click",()=>$("qrModal").classList.remove("show"));
$("qrDone").addEventListener("click",()=>{$("qrModal").classList.remove("show");finishOrder($("qrModal").dataset.code,checkoutSums().total);});
async function finishOrder(code,total){ if(lsOnline){try{const order=await lsCloudOrder();if(!order)return;code=order.code;total=order.subtotal;}catch(error){showToast(error.message);return;}}else lsSaveOrder(currentUser(),code,total,payMethod,checkoutLines.map(it=>({id:it.id,name:findProduct(it.id).name,qty:it.qty,giftIds:it.gift?.items})));
 if(applied)[applied.price,applied.ship].forEach(id=>{if(id){savedVouchers.delete(id);usedVouchers.add(id);}});
 storeVouchers();paintSaveButtons();
 cartItems=cartItems.filter(i=>!checkoutLines.includes(i));checkoutLines=[];applied=null;updateCartBadge();
 $("successCode").textContent=code;$("successTotal").textContent=money(total)+(lsOnline?" (tiền hàng, chờ xác nhận phí giao)":"");
 $("successPay").textContent=lsOnline?lsPaymentLabel(payMethod):(payMethod==="qr"?"Chuyển khoản ngân hàng":"Thanh toán khi nhận hàng");
 location.hash="#explore";
 openModal($("successModal"));
}
$("successOk").addEventListener("click",closeModals);

/* =====================================================================
   7. ĐĂNG NHẬP / ĐĂNG KÝ (giống Con Cưng: số điện thoại -> mã xác thực 4 số)
   ---------------------------------------------------------------------
   ⚠️ BẢN THỬ NGHIỆM: web chưa có máy chủ nên
   - mã xác thực được tạo ngay trên trình duyệt và HIỆN LÊN MÀN HÌNH thay cho tin nhắn SMS;
   - tài khoản chỉ lưu trên trình duyệt của máy đang dùng (localStorage).
   Khi bán thật cần máy chủ + dịch vụ gửi SMS/Zalo OTP để gửi mã và lưu tài khoản.
   ===================================================================== */
const OTP_WAIT=150;   // giây chờ trước khi được bấm "Gửi lại" (2:30)
const OTP_MAX_TRIES=5;
const getUsers=()=>JSON.parse(localStorage.getItem("lsUsers")||"{}");
const currentUser=()=>{if(lsOnline)return lsCloud.user?{phone:lsCloud.user.id,email:lsCloud.user.email,name:lsCloud.user.phone?"Khách Little Steps":lsCloud.user.email.split("@")[0],contactPhone:lsCloud.user.phone||""}:null;const p=localStorage.getItem("lsSession");const u=p&&getUsers()[p];return u?{phone:p,...u}:null;};
const fmtPhone=p=>p.replace(/^(\d{4})(\d{3})(\d{3})$/,"$1 $2 $3");
const validPhone=p=>/^0(3|5|7|8|9)\d{8}$/.test(p);
let authReturn="#", otpTimer=null;
let auth={step:"phone",phone:"",read:false,agreed:false,code:"",sentAt:0,tries:0};

function renderAuthArea(){
 const u=currentUser();
 $("authArea").innerHTML=u?
  `<div class="acct"><button type="button" class="acct-btn" data-acct aria-expanded="false"><span aria-hidden="true">👤</span><span class="acct-name">${escHtml(u.name.split(" ").pop())}</span><span aria-hidden="true">▾</span></button>
   <div class="acct-menu" hidden><div class="acct-info"><b>${escHtml(u.name)}</b><small>${escHtml(u.email||fmtPhone(u.contactPhone||u.phone))}</small></div><a href="#don-hang">Đơn hàng của tôi</a>${lsOnline&&lsCloud.user?.admin?`<a href="#quan-ly-don">Quản lý đơn</a>`:""}<button type="button" data-logout>Đăng xuất</button></div></div>`:
  `<a class="login-link" href="#login">👤 Đăng nhập</a>`;
}
$("authArea").addEventListener("click",e=>{
 const b=e.target.closest("[data-acct]");
 if(b){const m=$("authArea").querySelector(".acct-menu");m.hidden=!m.hidden;b.setAttribute("aria-expanded",String(!m.hidden));return;}
 if(e.target.closest("[data-logout]")){if(lsOnline){void lsCloudLogout();return;}
  localStorage.removeItem("lsSession");renderAuthArea();showToast("Ba mẹ đã đăng xuất");
  if(["#checkout","#login","#don-hang"].includes(location.hash))location.hash="#";
 }
});
document.addEventListener("click",e=>{if(!e.target.closest(".acct")){const m=document.querySelector(".acct-menu");if(m)m.hidden=true;}});

function renderLogin(){
 const el=$("login"), u=currentUser();
 clearInterval(otpTimer); if(lsOnline&&!lsCloud.demoPhone&&!u){el.innerHTML=`<div class="auth-wrap"><div class="box auth-card">${lsEmailForm}</div></div>`;return;}
 if(u){
  el.innerHTML=`<div class="auth-wrap"><div class="box auth-card"><div class="auth-icon">💗</div><h2>Ba mẹ đã đăng nhập</h2><p class="auth-sub">${escHtml(u.name)} · ${escHtml(u.email||fmtPhone(u.contactPhone||u.phone))}</p><a class="btn-solid auth-btn" href="#don-hang">Đơn hàng của tôi</a><a href="#explore">Tiếp tục mua sắm</a></div></div>`;
  return;
 }
 if(auth.step==="phone"){
  el.innerHTML=`<div class="auth-wrap"><div class="box auth-card">
   <div class="auth-logo"><span class="ls-footprints" aria-hidden="true"><i></i><i></i></span> little<span>steps</span></div>
   <h2>Đăng nhập bằng số điện thoại</h2>${lsOnline?`<p class="demo-sms">Dùng số điện thoại thử. Mã OTP hiện trên màn hình.</p>`:""}
   <p class="auth-sub">Chào mừng ba mẹ! Đăng nhập hoặc Đăng ký ngay tài khoản</p>
   <label class="auth-phone"><span class="auth-flag">🇻🇳 +84</span><input id="authPhone" inputmode="numeric" autocomplete="tel" maxlength="10" placeholder="Nhập số điện thoại" value="${auth.phone}" aria-label="Số điện thoại"></label>
   <small class="auth-err" id="authErr" role="alert"></small>
   <label class="auth-consent"><input type="checkbox" id="authAgree" ${auth.agreed?"checked":""}><span>Ba mẹ xác nhận đã đọc và đồng ý với <b>Chính sách bảo mật thông tin &amp; Quyền riêng tư</b> của Little Steps <a href="#" data-policy>» chi tiết</a></span></label>
   <p class="auth-help">(Ba mẹ nhấn “chi tiết”, đọc hết chính sách và tích đồng ý để “Tiếp tục”)</p>
   <button type="button" class="btn-solid auth-btn" id="authNext">Tiếp tục</button>
  </div></div>`;
  el.querySelector(".auth-card").insertAdjacentHTML("beforeend",lsEmailForm);
  updateAuthNext();
 }else if(auth.step==="otp"){
  el.innerHTML=`<div class="auth-wrap"><div class="box auth-card">
   <button type="button" class="auth-back" data-auth-back aria-label="Quay lại">←</button>
   <h2>Nhập mã xác thực</h2>
   <p class="auth-sub">Nhập mã thử (4 chữ số) cho số điện thoại <b>${fmtPhone(auth.phone)}</b></p>
   <div class="demo-sms">📩 <b>Bản thử nghiệm</b> – chưa kết nối tổng đài SMS.<br>Mã xác thực của ba mẹ là: <b>${auth.code||"—"}</b></div>
   <div class="otp" id="otpBox">${[0,1,2,3].map(i=>`<input inputmode="numeric" maxlength="1" data-otp="${i}" aria-label="Chữ số ${i+1}">`).join("")}</div>
   <small class="auth-err" id="authErr" role="alert"></small>
   <p class="auth-resend">Ba mẹ chưa nhận được mã xác thực? <button type="button" class="link-btn strong" data-resend disabled>Gửi lại</button><br><span id="otpTimer"></span></p>
   <button type="button" class="btn-solid auth-btn" id="otpOk" disabled>Xác nhận</button>
  </div></div>`;
  tickOtp();otpTimer=setInterval(tickOtp,1000);
  el.querySelector("[data-otp]").focus();
 }else{
  el.innerHTML=`<div class="auth-wrap"><div class="box auth-card">
   <div class="auth-icon">🎉</div>
   <h2>Chào mừng thành viên mới!</h2>
   <p class="auth-sub">Số điện thoại <b>${fmtPhone(auth.phone)}</b> chưa có tài khoản. Ba mẹ cho Little Steps biết tên để hoàn tất đăng ký nhé.</p>
   <label class="auth-field">Họ và tên ba mẹ<input id="authName" maxlength="40" autocomplete="name" placeholder="Ví dụ: Nguyễn Thu Hà"></label>
   <small class="auth-err" id="authErr" role="alert"></small>
   <button type="button" class="btn-solid auth-btn" id="authDone">Hoàn tất đăng ký</button>
  </div></div>`;
  $("authName").focus();
 }
}
const authErr=m=>{const e=$("authErr");if(e)e.textContent=m||"";};
function updateAuthNext(){const b=$("authNext");if(b)b.disabled=!(validPhone(auth.phone)&&auth.agreed);}
function tickOtp(){
 const left=Math.max(0,Math.ceil((auth.sentAt+OTP_WAIT*1000-Date.now())/1000));
 const t=$("otpTimer"), r=$("login").querySelector("[data-resend]");
 if(!t||!r){clearInterval(otpTimer);return;}
 r.disabled=left>0;
 t.textContent=left>0?`Vui lòng chờ ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")} để yêu cầu gửi lại mã xác thực`:"";
 if(!left)clearInterval(otpTimer);
}
function sendOtp(){
 auth.code=String(Math.floor(1000+Math.random()*9000));auth.sentAt=Date.now();auth.tries=0;auth.step="otp";
 renderLogin();
}
function verifyOtp(){
 const boxes=[...$("login").querySelectorAll("[data-otp]")], v=boxes.map(b=>b.value).join("");
 if(v.length<4)return;
 if(!auth.code){authErr("Mã đã hết hiệu lực, ba mẹ bấm “Gửi lại” để nhận mã mới");return;}
 if(v!==auth.code){
  auth.tries++;
  if(auth.tries>=OTP_MAX_TRIES){auth.code="";auth.sentAt=0;tickOtp();authErr("Nhập sai quá "+OTP_MAX_TRIES+" lần. Ba mẹ bấm “Gửi lại” để nhận mã mới");}
  else authErr("Mã xác thực chưa đúng, ba mẹ kiểm tra lại nhé (còn "+(OTP_MAX_TRIES-auth.tries)+" lần thử)");
  boxes.forEach(b=>b.value="");boxes[0].focus();$("otpOk").disabled=true;return;
 }
 clearInterval(otpTimer);
 if(lsOnline){void lsApi("demo-phone",{phone:auth.phone}).then(({user})=>{shipInfo.phone=user.phone;return lsCloudSignedIn(user);}).catch(error=>authErr(error.message));return;}
 if(getUsers()[auth.phone])finishLogin(auth.phone);
 else{auth.step="name";renderLogin();}
}
function finishLogin(phone){
 localStorage.setItem("lsSession",phone);
 const u=currentUser();
 if(!shipInfo.name)shipInfo.name=u.name;
 if(!shipInfo.phone)shipInfo.phone=u.contactPhone??u.phone;
 auth={step:"phone",phone:"",read:auth.read,agreed:false,code:"",sentAt:0,tries:0};
 renderAuthArea();showToast("Chào mừng ba mẹ "+u.name.split(" ").pop()+" 💗");
 const back=authReturn;authReturn="#";location.hash=back;
}
$("login").addEventListener("input",e=>{
 const t=e.target;
 if(t.id==="authPhone"){t.value=t.value.replace(/\D/g,"").slice(0,10);auth.phone=t.value;authErr("");updateAuthNext();}
 if(t.dataset.otp!==undefined){
  t.value=t.value.replace(/\D/g,"").slice(-1);
  const boxes=[...$("login").querySelectorAll("[data-otp]")];
  if(t.value&&t.nextElementSibling)t.nextElementSibling.focus();
  const full=boxes.every(b=>b.value);$("otpOk").disabled=!full;authErr("");
  if(full)verifyOtp();
 }
 if(t.id==="authName")authErr("");
});
$("login").addEventListener("keydown",e=>{
 const t=e.target;
 if(t.dataset.otp!==undefined&&e.key==="Backspace"&&!t.value&&t.previousElementSibling)t.previousElementSibling.focus();
 if(e.key==="Enter"){if(t.id==="authPhone")$("authNext").click();if(t.id==="authName")$("authDone").click();}
});
$("login").addEventListener("paste",e=>{
 if(e.target.dataset.otp===undefined)return;
 const d=(e.clipboardData.getData("text")||"").replace(/\D/g,"").slice(0,4);if(!d)return;
 e.preventDefault();const boxes=[...$("login").querySelectorAll("[data-otp]")];
 boxes.forEach((b,i)=>b.value=d[i]||"");$("otpOk").disabled=d.length<4;if(d.length===4)verifyOtp();
});
$("login").addEventListener("click",e=>{
 const t=e.target;
 if(t.closest("[data-policy]")){e.preventDefault();openPolicy();return;}
 if(t.id==="authAgree"){
  if(!auth.read){e.preventDefault();openPolicy();return;}   // phải đọc hết chính sách trước
  auth.agreed=t.checked;updateAuthNext();return;
 }
 if(t.id==="authNext"){
  if(!validPhone(auth.phone)){authErr("Số điện thoại chưa đúng (10 số, ví dụ 0912345678)");return;}
  if(!auth.agreed){authErr("Ba mẹ vui lòng đọc và đồng ý với chính sách để tiếp tục");return;}
  sendOtp();return;
 }
 if(t.closest("[data-auth-back]")){$("leavePhone").textContent=fmtPhone(auth.phone);openModal($("leaveModal"));return;}
 if(t.closest("[data-resend]")){sendOtp();showToast("Đã gửi lại mã xác thực");return;}
 if(t.id==="otpOk"){verifyOtp();return;}
 if(t.id==="authDone"){
  const n=$("authName").value.trim().replace(/\s+/g," ");
  if(n.length<2){authErr("Ba mẹ nhập họ và tên nhé");$("authName").focus();return;}
  const users=getUsers();users[auth.phone]={name:n,created:new Date().toISOString()};
  localStorage.setItem("lsUsers",JSON.stringify(users));
  finishLogin(auth.phone);
 }
});
$("leaveStay").addEventListener("click",()=>$("leaveModal").classList.remove("show"));
$("leaveOk").addEventListener("click",()=>{$("leaveModal").classList.remove("show");clearInterval(otpTimer);auth.step="phone";auth.code="";renderLogin();});

/* ----- Chính sách: cuộn hết mới bấm Đồng ý ----- */
function openPolicy(){
 const body=$("policyBody");body.scrollTop=0;openModal($("policyModal"));
 checkPolicyRead();
}
function checkPolicyRead(){
 const b=$("policyBody"), done=auth.read||b.scrollTop+b.clientHeight>=b.scrollHeight-6;
 $("policyOk").disabled=!done;
 $("policyStatus").textContent=done?"✓ Đã đọc hết":"Chưa đọc hết";
 $("policyStatus").classList.toggle("done",done);
 $("policyHint").style.visibility=done?"hidden":"visible";
}
$("policyBody").addEventListener("scroll",checkPolicyRead);
$("policyOk").addEventListener("click",()=>{
 auth.read=true;auth.agreed=true;$("policyModal").classList.remove("show");
 const c=$("authAgree");if(c)c.checked=true;updateAuthNext();
});
renderAuthArea();
{const u=currentUser();if(u){shipInfo.name=u.name;shipInfo.phone=u.contactPhone??u.phone;}}

/* =====================================================================
   8. CHUYỂN TRANG
   ===================================================================== */
function showPage(){
 const h=location.hash.slice(1);
 let id="home";
 if(["about","explore","cart","checkout","login","cam-nang","khac-ten","danh-gia","don-hang","quan-ly-don","bao-hanh"].includes(h))id=h;
 else if(/^product-\d+$/.test(h)&&findProduct(h.split("-")[1])&&findProduct(h.split("-")[1]).visible!==false)id="product";
 if(id==="checkout"&&!checkoutLines.length){location.replace("#cart");return;}
 if(id==="checkout"&&!currentUser()){authReturn="#checkout";location.replace("#login");return;}
 if(id==="login")renderLogin();
 document.querySelectorAll("main>section").forEach(s=>s.hidden=s.id!==id);
 const navId=id==="product"?"explore":id; lsRenderPage(id); if(id==="quan-ly-don")void lsShopAdmin();
 document.querySelectorAll(".site-header nav a").forEach(a=>a.classList.toggle("active",a.getAttribute("href")==="#"+navId));
 if(id==="product")renderProduct(findProduct(h.split("-")[1]));
 if(id==="cart")renderCartPage();
 if(id==="checkout")enterCheckout();
 window.scrollTo(0,0);
}
window.addEventListener("hashchange",showPage);
if(lsOnline)void lsCloudStart();else showPage();