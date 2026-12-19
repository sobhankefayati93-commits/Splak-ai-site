const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store"}});
export async function onRequestPost({request,env}){
  const key=env.SPLAK3nv;if(!key)return json({error:"کلید Groq در Cloudflare تنظیم نشده است."},503);
  let body;try{body=await request.json()}catch{return json({error:"درخواست نامعتبر است."},400)}
  const input=typeof body.text==="string"?body.text.trim():"";
  if(!input||input.length>200)return json({error:"متن باید بین ۱ تا ۲۰۰ نویسه باشد."},400);
  try{
    const upstream=await fetch("https://api.groq.com/openai/v1/audio/speech",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json"},body:JSON.stringify({model:"canopylabs/orpheus-v1-english",voice:"troy",input,response_format:"wav"})});
    if(!upstream.ok){const data=await upstream.json().catch(()=>({}));console.error("Groq TTS error",upstream.status,data?.error?.message||"unknown");return json({error:upstream.status===401?"کلید Groq نامعتبر است.":upstream.status===429?"محدودیت یا اعتبار حساب Groq اجازهٔ تولید صدا را نمی‌دهد.":"سرویس صداسازی Groq در دسترس نیست."},502)}
    return new Response(upstream.body,{headers:{"Content-Type":"audio/wav","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }catch(error){console.error("Groq TTS request failed",error);return json({error:"ارتباط با سرویس صداسازی Groq برقرار نشد."},502)}
}