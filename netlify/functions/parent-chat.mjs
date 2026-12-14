const replies = new Map();
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json","Cache-Control":"no-store"}});
export default async function handler(request, context){
 const key=process.env.OPENAI_API_KEY;
 if(request.method==="GET")return json({available:!!key});
 if(request.method!=="POST")return json({},405);
 if(!key)return json({},503);
 if(request.headers.get("origin")!==new URL(request.url).origin||!request.headers.get("content-type")?.startsWith("application/json"))return json({},403);
 const now=Date.now();
 for(const [ip,entry] of replies)if(entry.until<=now)replies.delete(ip);
 const ip=context?.ip||"unknown";
 const attempts=replies.get(ip)||{count:0,until:now+60000};
 if(++attempts.count>10)return json({},429);
 replies.set(ip,attempts);
 try{
  const raw=await request.text();
  if(raw.length>4000)return json({},413);
  const {question,history}=JSON.parse(raw);
  if(typeof question!=="string"||!question.trim()||question.length>350)return json({},400);
  const prior=Array.isArray(history)?history.slice(-4).filter(entry=>entry&&["user","assistant"].includes(entry.role)&&typeof entry.content==="string").map(({role,content})=>({role,content:content.slice(0,650)})):[];
  const response=await fetch("https://api.openai.com/v1/responses",{
   method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},
   body:JSON.stringify({model:process.env.OPENAI_CHAT_MODEL||"gpt-5-mini",store:false,max_output_tokens:500,instructions:"Bạn là trợ lý Little Steps. Trả lời bằng tiếng Việt, ngắn gọn, chỉ về điều hướng website và đồ chơi. Khám phá đồ chơi lọc theo tuổi, kỹ năng và giá. Phụ phí khắc tên là 30.000 đồng mỗi món. Đơn hàng của tôi nằm trong tài khoản. Sau khi đặt hàng khách có thể viết đánh giá sản phẩm và cửa hàng. Phí vận chuyển tùy địa chỉ và khối lượng. Không bịa tình trạng đơn, giá sản phẩm, chứng nhận, độ tuổi an toàn hoặc thông tin liên hệ. Với độ tuổi và an toàn, hướng người dùng đọc nhãn chính thức của sản phẩm. Với câu hỏi ngoài phạm vi, nói rõ không có thông tin. Không yêu cầu dữ liệu cá nhân.",input:[...prior,{role:"user",content:question.trim()}]}),
   signal:AbortSignal.timeout(12000)
  });
  if(!response.ok)return json({},502);
  const data=await response.json();
  const answer=data.output?.flatMap(item=>item.type==="message"?item.content:[]).filter(item=>item.type==="output_text").map(item=>item.text).join("\n").trim();
  return answer?json({answer}):json({},502);
 }catch{return json({},502);}
}
