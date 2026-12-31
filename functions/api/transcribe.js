const HEADERS={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:HEADERS});
export async function onRequestPost({request,env}){
  const key=env.GROQ_API_KEY;
  if(!key)return json({error:"اتصال هوش مصنوعی Splak هنوز در تنظیمات سرور کامل نشده است.",code:"GROQ_NOT_CONFIGURED"},503);
  let form;try{form=await request.formData()}catch{return json({error:"فایل صوتی معتبر نیست."},400)}
  const file=form.get("file"),language=form.get("language")==="fa"?"fa":"en";
  if(!(file instanceof File))return json({error:"فایل صوتی ارسال نشده است."},400);
  if(file.size<1||file.size>24*1024*1024)return json({error:"حجم فایل صوتی باید کمتر از ۲۴ مگابایت باشد."},413);
  const mimeType=file.type||"audio/webm";
  if(!/^audio\\//i.test(mimeType)&&mimeType!=="video/mp4")return json({error:"قالب فایل صوتی معتبر نیست."},415);
  try{
    const body=new FormData();
    body.append("file",file,file.name||"splak-voice.webm");
    body.append("model",env.SPLAK_GROQ_TRANSCRIBE_MODEL||"whisper-large-v3-turbo");
    body.append("language",language);
    body.append("response_format","json");
    body.append("temperature","0");
    const upstream=await fetch("https://api.groq.com/openai/v1/audio/transcriptions",{method:"POST",headers:{"Authorization":"Bearer "+key},body,signal:request.signal});
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok){
      console.error("Groq transcription error",upstream.status,data?.error?.message||"unknown");
      return json({error:upstream.status===429?"محدودیت درخواست Groq؛ کمی بعد دوباره تلاش کن.":"تبدیل صدا به متن با مشکل روبه‌رو شد.",code:upstream.status===429?"RATE_LIMITED":"GROQ_TRANSCRIPTION_ERROR"},upstream.status===429?429:502);
    }
    return json({text:String(data.text||"").trim(),provider:"splak",model:env.SPLAK_GROQ_TRANSCRIBE_MODEL||"whisper-large-v3-turbo"});
  }catch(error){
    console.error("Groq transcription request failed",error);
    return json({error:"ارتباط با سرویس تبدیل صدا برقرار نشد."},502);
  }
}
