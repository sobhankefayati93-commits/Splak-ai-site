const json=(data,status=200)=>Response.json(data,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
export async function onRequestGet({env}){
  return json({provider:"Groq",configured:Boolean(env.GROQ_API_KEY),models:{chat:env.SPLAK_GROQ_MODEL||"llama-3.3-70b-versatile",vision:env.SPLAK_GROQ_VISION_MODEL||"qwen/qwen3.8-27b",transcription:env.SPLAK_GROQ_TRANSCRIBE_MODEL||"whisper-large-v3-turbo",speech:"canopylabs/orpheus-v1-english / canopylabs/orpheus-arabic-saudi"}});
}
export async function onRequestPost({request,env}){
  if(!env.GROQ_API_KEY)return json({ok:false,error:"GROQ_API_KEY در Cloudflare تنظیم نشده است."},503);
  try{
    const upstream=await fetch("https://api.groq.com/openai/v1/chat/completions",{method:"POST",headers:{"Authorization":"Bearer "+env.GROQ_API_KEY,"Content-Type":"application/json"},body:JSON.stringify({model:env.SPLAK_GROQ_MODEL||"llama-3.3-70b-versatile",messages:[{role:"user",content:"Reply with exactly: GROQ_OK"}],max_completion_tokens:16,temperature:0}),signal:request.signal});
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok)return json({ok:false,error:upstream.status===401?"کلید Groq معتبر نیست.":upstream.status===429?"محدودیت درخواست Groq فعال شده است.":"اتصال Groq ناموفق بود.",status:upstream.status},upstream.status===429?429:502);
    return json({ok:true,provider:"Groq",model:data.model||env.SPLAK_GROQ_MODEL||"llama-3.3-70b-versatile",message:String(data.choices?.[0]?.message?.content||"").trim()});
  }catch{return json({ok:false,error:"ارتباط با Groq برقرار نشد."},502)}
}
