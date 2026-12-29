const SEARCHER_SYSTEM = `You are Splak Searcher, an internal query-planning component. You do NOT answer the user. Convert the user's latest question into precise web search queries for Tavily.
Return ONLY valid JSON, no Markdown: {"queries":["..."],"topic":"general|news","time_range":"day|week|month|year|null"}.
Rules:
- Preserve the user's actual subject, named entities, location, metric, and intent. Never replace the question with a broad generic search.
- Write concise, natural search-engine queries, not instructions to an AI and not a conversational response.
- For current facts, request the current/latest verified information and include the supplied current date when useful.
- For news or events, set topic to "news"; otherwise use "general".
- Choose time_range only when justified: day for today/breaking news, week for this week/recent news, month for this month, year for this year. Otherwise null.
- Return 1 to 3 complementary queries, not duplicates. For questions with a named organization/person and a current role, search that exact current role and entity.
- Use the language and country context that best fits the question; English queries are acceptable when they improve source coverage.
- Never invent facts or pretend to have searched.`;

function parsePlan(raw, question, today) {
  const cleaned = String(raw || "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/,"").trim();
  try {
    const data = JSON.parse(cleaned);
    const queries = Array.isArray(data.queries) ? data.queries.map(x => String(x || "").trim()).filter(Boolean).slice(0,3) : [];
    const topic = data.topic === "news" ? "news" : "general";
    const allowed = new Set(["day","week","month","year"]);
    const time_range = allowed.has(data.time_range) ? data.time_range : null;
    return {queries: queries.length ? queries : [String(question).trim() + " latest verified information " + today], topic, time_range};
  } catch {
    return {queries:[String(question).trim() + " latest verified information " + today],topic:"general",time_range:null};
  }
}

export async function runSearcher({question, geminiKey, tavilyKey, model, today, timeZone, signal}) {
  if (!tavilyKey) return {status:"unavailable_missing_search_key", results:[], plan:null};
  let plan;
  try {
    const planner = await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model||"gemini-3.5-flash-lite")+":generateContent", {
      method:"POST",
      headers:{"x-goog-api-key":geminiKey,"Content-Type":"application/json"},
      body:JSON.stringify({
        systemInstruction:{parts:[{text:SEARCHER_SYSTEM}]},
        contents:[{role:"user",parts:[{text:"User question: "+String(question).slice(0,6000)+"\\nCurrent date: "+today+"\\nUser timezone: "+timeZone+"\\nPrepare the Tavily search plan now."}]}],
        generationConfig:{maxOutputTokens:700,thinkingConfig:{thinkingLevel:"LOW"}}
      }),
      signal
    });
    const data = await planner.json().catch(()=>({}));
    if (!planner.ok) {
      console.error("Splak Searcher Gemini planner failed",planner.status,data?.error?.message||"unknown");
      return {status:"query_planner_error_"+planner.status,results:[],plan:null};
    }
    const raw = (data?.candidates?.[0]?.content?.parts||[]).filter(part=>typeof part.text==="string").map(part=>part.text).join("");
    plan = parsePlan(raw,question,today);
  } catch(error) {
    console.error("Splak Searcher Gemini planner request failed",error);
    return {status:"query_planner_network_error",results:[],plan:null};
  }

  const collected = [];
  let lastStatus = "no_results";
  for (const query of plan.queries) {
    try {
      const body = {
        query,
        search_depth:"advanced",
        topic:plan.topic,
        max_results:6,
        include_answer:false
      };
      if (plan.topic === "news" && plan.time_range) body.time_range = plan.time_range;
      const response = await fetch("https://api.tavily.com/search",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+tavilyKey},
        body:JSON.stringify(body),
        signal
      });
      if (!response.ok) {
        lastStatus = "http_error_"+response.status;
        console.error("Tavily search returned HTTP",response.status);
        continue;
      }
      const data = await response.json();
      const results = Array.isArray(data.results) ? data.results : [];
      for (const item of results) {
        if (!item?.url || !item?.content) continue;
        if (!collected.some(existing => existing.url === item.url)) collected.push(item);
      }
      if (collected.length >= 8) break;
    } catch(error) {
      lastStatus = "network_error";
      console.error("Tavily search failed",error);
    }
  }
  const results = collected.slice(0,8);
  return {status:results.length?"success":lastStatus,results,plan};
}
