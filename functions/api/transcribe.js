const HEADERS={"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:HEADERS});
export async function onRequestPost({request,env}){
  const key=env.GEMINI_API_KEY;
  if(!key)return json({error:"کلید Gemini در تنظیمات سرور ثبت نشده است."},503);
  let form;try{form=await request.formData()}catch{return json({error:"فایل صوتی معتبر نیست."},400)}
  const file=form.get("file"),language=form.get("language")==="fa"?"fa":"en";
  if(!(file instanceof File))return json({error:"فایل صوتی ارسال نشده است."},400);
  if(file.size<1||file.size>24*1024*1024)return json({error:"حجم فایل صوتی باید کمتر از ۲۴ مگابایت باشد."},413);
  const mimeType=file.type||"audio/webm";
  if(!mimeType.startsWith("audio/"))return json({error:"قالب فایل صوتی معتبر نیست."},415);
  try{
    const bytes=new Uint8Array(await file.arrayBuffer());
    let binary="";
    for(let i=0;i<bytes.length;i+=0x8000)binary+=String.fromCharCode(...bytes.subarray(i,i+0x8000));
    const base64=btoa(binary);
    const upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(env.SPLAK_GEMINI_TRANSCRIBE_MODEL||"gemini-3.8-flash")+":generateContent",{
      method:"POST",
      headers:{"x-goog-api-key":key,"Content-Type":"application/json"},
      body:JSON.stringify({
        contents:[{role:"user",parts:[
          {text:language==="fa"?"این فایل صوتی را دقیقاً به زبان فارسی پیاده‌سازی کن. فقط متن گفته‌شده را برگردان؛ توضیح اضافه، ترجمه یا برچسب گوینده ننویس.":"Transcribe this audio accurately in English. Return only the spoken words, without commentary or translation."},
          {inlineData:{mimeType,data:base64}}
        ]}],
        generationConfig:{maxOutputTokens:4096,thinkingConfig:{thinkingLevel:"LOW"}}
      }),
      signal:request.signal
    });
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok){
      console.error("Gemini transcription error",upstream.status,data?.error?.message||"unknown");
      return json({error:upstream.status===429?"محدودیت درخواست Gemini؛ کمی بعد دوباره تلاش کن.":"Gemini نتوانست صدا را تبدیل کند."},502);
    }
    const text=(data?.candidates?.[0]?.content?.parts||[]).filter(part=>typeof part.text==="string").map(part=>part.text).join("").trim();
    return json({text});
  }catch(error){
    console.error("Gemini transcription request failed",error);
    return json({error:"ارتباط با Gemini برای تبدیل صدا برقرار نشد."},502);
  }
}