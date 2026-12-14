(() => {
 const toggle=document.getElementById("lsChatToggle"),panel=document.getElementById("lsChat");
 const close=document.getElementById("lsChatClose"),form=document.getElementById("lsChatForm");
 const input=document.getElementById("lsChatInput"),log=document.getElementById("lsChatLog");
 const mode=document.getElementById("lsChatMode"),send=form.querySelector("button");
 const endpoint="/.netlify/functions/parent-chat";
 let ai=false, busy=false, history=[];
 function open(state){
  panel.hidden=!state;toggle.setAttribute("aria-expanded",String(state));
  if(state)input.focus();else toggle.focus();
 }
 toggle.onclick=()=>open(panel.hidden);
 close.onclick=()=>open(false);
 panel.addEventListener("keydown",event=>{if(event.key==="Escape")open(false);});
 const faq=[
  [/khac|laser|ca nhan/,"Chọn Khắc tên trong trang chi tiết, nhập tên bé rồi kiểm tra lại trong giỏ. Phụ phí hiện là 30.000đ mỗi món khắc.","#khac-ten","Xem mẫu khắc"],
  [/bao hanh|doi tra|bi hong/,"Bạn có thể xem các bước chuẩn bị mã đơn, mô tả lỗi và ảnh sản phẩm để gửi cửa hàng.","#bao-hanh","Chính sách bảo hành"],
  [/don hang|dat hang|giao hang|van chuyen/,"Mở Tài khoản → Đơn hàng của tôi để xem lại đơn. Phí vận chuyển phụ thuộc địa chỉ nhận và khối lượng đơn.","#don-hang","Đơn hàng của tôi"],
  [/danh gia|nhan xet/,"Sau khi đặt hàng, đăng nhập rồi vào Đánh giá để nhận xét món đã mua hoặc đánh giá cửa hàng.","#danh-gia","Viết đánh giá"],
  [/tuoi|ky nang|do choi|chon|thang/,"Vào Khám phá đồ chơi để lọc theo độ tuổi và kỹ năng. Mở chi tiết để đọc cách chơi và đối chiếu độ tuổi với nhãn sản phẩm.","#explore","Khám phá đồ chơi"]
 ];
 function add(message,role,link,label){
  const p=document.createElement("p");
  p.className=role==="user"?"ls-chat-user":"ls-chat-answer";p.textContent=message;
  if(link){const a=document.createElement("a");a.href=link;a.textContent=label;p.append(" ",a);}
  log.append(p);log.scrollTop=log.scrollHeight;
  return p;
 }
 const useFaq=()=>{ai=false;mode.textContent="Trả lời theo câu hỏi thường gặp trên website.";};
 async function check(){
  try{
   const r=await fetch(endpoint,{signal:AbortSignal.timeout(4000)});
   ai=r.ok&&(await r.json()).available===true;
  }catch{ai=false;}
  if(ai)mode.textContent="Trợ lý AI · Vui lòng tránh gửi thông tin cá nhân.";else useFaq();
 }
 toggle.addEventListener("click",()=>{if(!panel.hidden&&mode.textContent.includes("Đang kiểm tra"))void check();});
 async function ask(question){
  if(busy||!question.trim())return;
  busy=true;send.disabled=true;input.value="";
  add(question,"user");
  try{
   if(ai){
    const pending=add("Đang trả lời…","assistant");
    try{
     const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({question,history}),signal:AbortSignal.timeout(15000)});
     if(!r.ok)throw Error();
     const {answer}=await r.json();
     if(!answer)throw Error();
     pending.textContent=answer;
     history=[...history,{role:"user",content:question},{role:"assistant",content:answer}].slice(-4);
     return;
    }catch{pending.remove();mode.textContent="AI tạm thời chưa phản hồi · Đang dùng câu hỏi thường gặp.";}
   }
   const plain=question.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu,"").replaceAll("đ","d");
   const match=faq.find(([pattern])=>pattern.test(plain));
   if(match)add(match[1],"assistant",match[2],match[3]);
   else add("Mình chưa có câu trả lời cho câu hỏi này. Bạn có thể hỏi về cách chọn đồ chơi, phí khắc tên, đơn hàng hoặc bảo hành.","assistant");
  }finally{busy=false;send.disabled=false;log.scrollTop=log.scrollHeight;}
 }
 form.onsubmit=event=>{event.preventDefault();void ask(input.value.trim());};
 panel.querySelectorAll(".ls-chat-topics button").forEach(button=>{button.onclick=()=>void ask(button.textContent);});
})();
