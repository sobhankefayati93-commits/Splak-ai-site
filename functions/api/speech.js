const EN_VOICES=new Set(["autumn","diana","hannah","austin","daniel","troy"]);
const AR_VOICES=new Set(["abdullah","fahad","sultan","lulwa","noura","aisha"]);
export async function onRequestPost({request,env}){
  try{
    const apiKey=env.GROQ_API_KEY;
    if(!apiKey)return Response.json({error:"کلید Groq در Secrets کلودفلر ثبت نشده است.",code:"GROQ_NOT_CONFIGURED"},{status:503});
    let body;try{body=await request.json()}catch{return Response.json({error:"درخواست نامعتبر است."},{status:400})}
    const text=typeof body.text==="string"?body.text.trim():"";
    const language=body.language;
    const voice=String(body.voice||"").toLowerCase();
    if(!text||text.length>200)return Response.json({error:"متن باید بین ۱ تا ۲۰۰ نویسه باشد."},{status:400});
    if(language==="en"&&!EN_VOICES.has(voice))return Response.json({error:"صدای انگلیسی انتخاب‌شده معتبر نیست."},{status:400});
    if(language==="ar"&&!AR_VOICES.has(voice))return Response.json({error:"صدای عربی انتخاب‌شده معتبر نیست."},{status:400});
    if(!["en","ar"].includes(language))return Response.json({error:"Groq Orpheus در حال حاضر برای انگلیسی و عربی سعودی فعال است؛ فارسی از صدای داخلی دستگاه استفاده می‌کند."},{status:415});
    const model=language==="ar"?"canopylabs/orpheus-arabic-saudi":"canopylabs/orpheus-v1-english";
    const upstream=await fetch("https://api.groq.com/openai/v1/audio/speech",{
      method:"POST",
      headers:{"Authorization":"Bearer "+apiKey,"Content-Type":"application/json"},
      body:JSON.stringify({model,input:text,voice,response_format:"wav"}),
      signal:request.signal
    });
    if(!upstream.ok){
      const detail=await upstream.json().catch(()=>({}));
      console.error("Groq TTS error",upstream.status,detail?.error?.message||"unknown");
      return Response.json({error:upstream.status===429?"محدودیت درخواست Groq؛ کمی بعد دوباره تلاش کن.":"سرویس صداسازی Groq فعلاً پاسخ‌گو نیست.",code:upstream.status===429?"RATE_LIMITED":"GROQ_TTS_ERROR"},{status:upstream.status===429?429:502});
    }
    return new Response(await upstream.arrayBuffer(),{headers:{"Content-Type":"audio/wav","Cache-Control":"no-store","X-Content-Type-Options":"nosniff","X-Splak-Provider":"Groq Orpheus"}});
  }catch(error){
    console.error("Groq TTS request failed",error);
    return Response.json({error:"ارتباط با Groq برای ساخت صدا برقرار نشد."},{status:502});
  }
}
