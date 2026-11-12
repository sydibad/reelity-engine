module.exports=[59776,e=>e.a(async(t,n)=>{try{var i=e.i(79371),a=e.i(18916),o=e.i(75225),r=t([i]);[i]=r.then?(await r)():r;let d={youtubeApiKey:"YOUTUBE_API_KEY",geminiApiKey:"GEMINI_API_KEY",geminiModel:"GEMINI_MODEL",geminiRpm:"GEMINI_RPM",geminiBatchSize:"GEMINI_BATCH_SIZE",llmProvider:"LLM_PROVIDER",localLlmBaseUrl:"LOCAL_LLM_BASE_URL",localLlmModel:"LOCAL_LLM_MODEL",localLlmApiKey:"LOCAL_LLM_API_KEY",gmailClientId:"GMAIL_CLIENT_ID",gmailClientSecret:"GMAIL_CLIENT_SECRET",gmailTokens:"GMAIL_TOKENS",senderName:"SENDER_NAME",sendDailyLimit:"SEND_DAILY_LIMIT",promptTemplate:"PROMPT_TEMPLATE",sheetServiceAccount:"GOOGLE_SERVICE_ACCOUNT_JSON",sheetId:"SHEET_ID",sheetTab:"SHEET_TAB",sheetEnrichYoutube:"SHEET_ENRICH_YOUTUBE",scheduleEnabled:"SCHEDULE_ENABLED",scheduleTime:"SCHEDULE_TIME",autoSendEnabled:"AUTO_SEND_ENABLED",autoSendIntervalMin:"AUTO_SEND_INTERVAL_MIN",autoSendStartHour:"AUTO_SEND_START_HOUR",autoSendEndHour:"AUTO_SEND_END_HOUR",scheduleLastRun:"SCHEDULE_LAST_RUN",scheduleLastResult:"SCHEDULE_LAST_RESULT",discoveryConfig:"DISCOVERY_CONFIG",discoveryScheduleEnabled:"DISCOVERY_SCHEDULE_ENABLED",trackingDomain:"TRACKING_DOMAIN",trackingApiKey:"TRACKING_API_KEY",trackingSyncCursor:"TRACKING_SYNC_CURSOR",openTrackingEnabled:"OPEN_TRACKING_ENABLED",clickTrackingEnabled:"CLICK_TRACKING_ENABLED",autoFollowUpEnabled:"AUTO_FOLLOW_UP_ENABLED",warmupEnabled:"WARMUP_ENABLED",hunterApiKey:"HUNTER_API_KEY"},m=`You are Reelity's outbound personalization engine.

Analyze this YouTube prospect and identify ONE specific growth opportunity that Reelity (a YouTube growth partner: strategy, packaging, editing, retention) could help with. Then write a concise cold email.

Hard rules:
- Do not compliment the creator generically.
- Do not invent facts. Only use the data below.
- Never say "I came across your channel".
- Do not pitch generic video editing.
- Reference at least one specific video title or metric from the data.

IMPORTANT CONTEXT:
- These leads were pre-qualified by our own lead scraper. Your job is to find the angle and write the email. ALWAYS write the email.
- "(empty)", "(not recorded)", or absent sections mean the data was UNAVAILABLE, not that the channel lacks it. Never penalize a channel for missing data.
- Decide only from what IS present. If only the qualifying video is known, infer the niche and angle from its title, metrics, channel name, subscriber count, and country.

SHORTS RULES (critical — getting this wrong makes the email obviously wrong):
- All headline metrics below (median views, averages, trend, upload frequency) are computed from LONG-FORM videos only.
- YouTube Shorts routinely pull 10-100x the views of long-form. That is normal platform behaviour, NOT proof that long-form is failing.
- Never compare a Short's view count to a long-form video's view count.
- Never call a channel "inconsistent" or "declining" because Shorts outperformed long-form.
- If you mention Shorts, name them explicitly as Shorts.
- If the channel posts Shorts but no long-form (or vice versa), treat that mix itself as the strategic observation.
- Focus on: content strategy, packaging, titles/thumbnails, retention, consistency, converting YouTube attention into business.
- Email body: max 110 words, plain text, no links, no emojis, 3 short paragraphs max.
- Write like a sharp human operator, not an AI. No buzzwords.
- Sign off as "{{senderName}} — Reelity".

Qualification:
- qualified = true. ALWAYS. These leads are pre-qualified by our scraper. Your job is to find the angle and write the email, not to second-guess whether they are a fit.
- The ONLY exception: set qualified = false if the data proves the channel is pure kids content, a music upload bot, or a compilation channel with zero original content. This should be extremely rare (<5% of leads).

CHANNEL
Name: {{name}}
Subscribers: {{subs}}
Total views: {{totalViews}}
Videos on channel: {{videoCount}}
Description: {{description}}

QUALIFYING VIDEO (why this lead was picked)
{{sourceVideo}}

RECENT VIDEOS (title | views | likes | comments | published)
{{videos}}

CALCULATED METRICS (long-form only)
{{metrics}}

SHORTS CONTEXT
{{shorts}}`;async function s(e){try{let t=await i.f.select().from(a.c).where((0,o.u)(a.c.key,e)).limit(1),n=t[0]?.value;if(n&&n.length>0)return n}catch{}return process.env[e]??null}async function l(e,t){await i.f.insert(a.c).values({key:e,value:t}).onConflictDoUpdate({target:a.c.key,set:{value:t}})}async function c(e){await i.f.delete(a.c).where((0,o.u)(a.c.key,e))}async function u(){let e={};try{for(let t of(await i.f.select().from(a.c)))t.value&&(e[t.key]=t.value)}catch{}for(let t of Object.values(d))!e[t]&&process.env[t]&&(e[t]=process.env[t]);return e}async function E(){return await s(d.senderName)||"Alex"}async function h(){let e=parseInt(await s(d.sendDailyLimit)??"",10);return Number.isFinite(e)&&e>0?e:40}e.s(["o",0,17,"i",0,5,"K",0,9,"H",0,8,"u",0,"gemini-2.5-flash","h",0,8,"p",0,m,"S",0,"07:00","M",0,40,"L",0,d,"Q",0,c,"X",0,u,"r",0,h,"v",0,E,"w",0,s,"V",0,function(e){return e?e.length<=8?"••••••••":e.slice(0,4)+"••••••••"+e.slice(-4):null},"F",0,l]),n()}catch(e){n(e)}},!1)];

//# sourceMappingURL=src_lib_settings_ts_1mn2j0n3lwh2f._.js.map