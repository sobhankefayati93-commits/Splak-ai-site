const HEADERS={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:HEADERS});
export async function onRequestPost({request,env}){
  const key=env.SPLAK3nv;
  if(!key)return json({error:"کلید Groq در Cloudflare تنظیم نشده است."},503);
  let form;try{form=await request.formData()}catch{return json({error:"فایل صوتی معتبر نیست."},400)}
  const file=form.get("file"),language=form.get("language")==="fa"?"fa":"en";
  if(!(file instanceof File))return json({error:"فایل صوتی ارسال نشده است."},400);
  if(file.size<1||file.size>24*1024*1024)return json({error:"حجم فایل صوتی باید کمتر از ۲۴ مگابایت باشد."},413);
  const upstreamForm=new FormData();upstreamForm.append("file",file,file.name||"voice.webm");
  upstreamForm.append("model","whisper-large-v3-turbo");upstreamForm.append("language",language);upstreamForm.append("response_format","json");upstreamForm.append("temperature","0");
  try{
    const upstream=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{Authorization:"Bearer "+key},body:upstreamForm});
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok){console.error("Groq transcription error",upstream.status,data?.error?.message||"unknown");return json({error:upstream.status===401?"کلید Groq نامعتبر است.":upstream.status===429?"محدودیت یا اعتبار حساب Groq اجازهٔ تبدیل صدا را نمی‌دهد.":"Groq نتوانست صدا را تبدیل کند."},502)}
    return json({text:typeof data.text==="string"?data.text:""});
  }catch(error){console.error("Transcription request failed",error);return json({error:"ارتباط با Groq برقرار نشد."},502)}
}