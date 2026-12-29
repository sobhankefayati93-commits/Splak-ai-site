const VOICE_ALIASES = {
  autumn:"Aoede",diana:"Kore",hannah:"Zephyr",austin:"Puck",daniel:"Charon",troy:"Fenrir",
  abdullah:"Orus",fahad:"Fenrir",sultan:"Charon",lulwa:"Aoede",noura:"Kore",aisha:"Zephyr"
};
export async function onRequestPost({request,env}){
  try{
    const apiKey=env.GEMINI_API_KEY;
    if(!apiKey)return Response.json({error:"کلید Gemini در تنظیمات سرور ثبت نشده است."},{status:503});
    let body;try{body=await request.json()}catch{return Response.json({error:"درخواست نامعتبر است."},{status:400})}
    const text=typeof body.text==="string"?body.text.trim():"";
    const voice=VOICE_ALIASES[body.voice];
    const language=body.language;
    if(!text||text.length>200)return Response.json({error:"متن باید بین ۱ تا ۲۰۰ نویسه باشد."},{status:400});
    if(!voice||!["en","ar"].includes(language))return Response.json({error:"زبان یا صدای انتخاب‌شده معتبر نیست."},{status:400});
    const upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash-tts:generateContent",{
      method:"POST",
      headers:{"x-goog-api-key":apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({
        contents:[{role:"user",parts:[{text},{text:"",speechMetadata:{style:language==="ar"?"Speak clearly in Arabic with a natural Saudi Arabic accent.":"Speak naturally and clearly in English."}}]}],
        generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{voice}}}
      }),
      signal:request.signal
    });
    const data=await upstream.json().catch(()=>({}));
    if(!upstream.ok){
      console.error("Gemini TTS error",upstream.status,data?.error?.message||"unknown");
      return Response.json({error:upstream.status===429?"محدودیت درخواست Gemini؛ کمی بعد دوباره تلاش کن.":"سرویس صداسازی Gemini فعلاً پاسخ‌گو نیست."},{status:502});
    }
    const audio=(data?.candidates?.[0]?.content?.parts||[]).find(part=>part.inlineData?.data)?.inlineData?.data;
    if(!audio)return Response.json({error:"Gemini فایل صوتی معتبری برنگرداند."},{status:502});
    const binary=atob(audio),bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
    return new Response(bytes,{headers:{"Content-Type":"audio/wav","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
  }catch(error){
    console.error("Gemini TTS request failed",error);
    return Response.json({error:"ارتباط با سرویس صداسازی Gemini برقرار نشد."},{status:502});
  }
}