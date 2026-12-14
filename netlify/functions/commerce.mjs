import {Readable} from 'node:stream';
import {handle} from '../../lib/commerce-core.mjs';

export const config={path:'/api/*'};

export default async function commerce(request,context){
 const body=request.body?Readable.fromWeb(request.body):Readable.from([]);
 const req=Object.assign(body,{
  method:request.method,url:request.url,headers:Object.fromEntries(request.headers),
  socket:{remoteAddress:context?.ip||'unknown'}
 });
 let status,headers,payload;
 const res={
  headersSent:false,
  writeHead(code,values){status=code;headers=values;this.headersSent=true;},
  end(value){payload=value;}
 };
 if(request.method!=='GET'&&request.headers.get('origin')!==new URL(request.url).origin){
  return Response.json({error:'Yêu cầu cần được gửi từ trang Little Steps.'},{status:403});
 }
 await handle(req,res);
 return new Response(payload,{status,headers});
}
