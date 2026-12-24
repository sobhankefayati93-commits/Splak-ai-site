const ENGLISH_VOICES = new Set(["autumn","diana","hannah","austin","daniel","troy"]);
const ARABIC_VOICES = new Set(["abdullah","fahad","sultan","lulwa","noura","aisha"]);

export async function onRequestPost({ request, env }) {
  try {
    const apiKey = env.SPLAK_AI || env.SPLAK3nv;
    if (!apiKey) return Response.json({ error: "کلید Groq در Cloudflare تنظیم نشده است." }, { status: 503 });

    let body;
    try { body = await request.json(); } catch { return Response.json({ error: "درخواست نامعتبر است." }, { status: 400 }); }
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const language = body.language;
    const voice = body.voice;

    if (!text || text.length > 200) return Response.json({ error: "متن باید بین ۱ تا ۲۰۰ نویسه باشد." }, { status: 400 });

    let model, allowedVoices;
    if (language === "en") {
      model = "canopylabs/orpheus-v1-english";
      allowedVoices = ENGLISH_VOICES;
    } else if (language === "ar") {
      model = "canopylabs/orpheus-arabic-saudi";
      allowedVoices = ARABIC_VOICES;
    } else {
      return Response.json({ error: "Groq TTS در حال حاضر فارسی را پشتیبانی نمی‌کند؛ برای فارسی از صدای دستگاه استفاده کن." }, { status: 400 });
    }
    if (!allowedVoices.has(voice)) return Response.json({ error: "صدای انتخاب‌شده معتبر نیست." }, { status: 400 });

    const upstream = await fetch("https://api.groq.com/openai/v1/audio/speech", {
      method: "POST",
      headers: { "Authorization": "Bearer " + apiKey, "Content-Type": "application/json" },
      body: JSON.stringify({ model, input: text, voice, response_format: "wav" })
    });

    if (!upstream.ok) {
      const detail = await upstream.text();
      console.error("Groq TTS error:", upstream.status, detail.slice(0, 1000));
      return Response.json({
        error: upstream.status === 401 ? "کلید Groq نامعتبر است."
          : upstream.status === 429 ? "محدودیت یا اعتبار حساب Groq اجازهٔ تولید صدا نمی‌دهد."
          : "سرویس صداسازی Groq در دسترس نیست."
      }, { status: upstream.status });
    }
    return new Response(await upstream.arrayBuffer(), {
      headers: { "Content-Type": upstream.headers.get("Content-Type") || "audio/wav", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" }
    });
  } catch (error) {
    console.error("Groq TTS request failed:", error);
    return Response.json({ error: "ارتباط با سرویس صداسازی Groq برقرار نشد." }, { status: 502 });
  }
}
