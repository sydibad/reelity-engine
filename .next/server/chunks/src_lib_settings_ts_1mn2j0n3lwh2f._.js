<<<<<<< HEAD
module.exports=[59776,e=>e.a(async(t,n)=>{try{var a=e.i(79371),i=e.i(18916),o=e.i(75225),r=t([a]);[a]=r.then?(await r)():r;let A={youtubeApiKey:"YOUTUBE_API_KEY",geminiApiKey:"GEMINI_API_KEY",geminiModel:"GEMINI_MODEL",geminiRpm:"GEMINI_RPM",geminiBatchSize:"GEMINI_BATCH_SIZE",llmProvider:"LLM_PROVIDER",localLlmBaseUrl:"LOCAL_LLM_BASE_URL",localLlmModel:"LOCAL_LLM_MODEL",localLlmApiKey:"LOCAL_LLM_API_KEY",gmailClientId:"GMAIL_CLIENT_ID",gmailClientSecret:"GMAIL_CLIENT_SECRET",gmailTokens:"GMAIL_TOKENS",senderName:"SENDER_NAME",sendDailyLimit:"SEND_DAILY_LIMIT",promptTemplate:"PROMPT_TEMPLATE",sheetServiceAccount:"GOOGLE_SERVICE_ACCOUNT_JSON",sheetId:"SHEET_ID",scheduleEnabled:"SCHEDULE_ENABLED",scheduleTime:"SCHEDULE_TIME",autoSendEnabled:"AUTO_SEND_ENABLED",autoSendIntervalMin:"AUTO_SEND_INTERVAL_MIN",autoSendStartHour:"AUTO_SEND_START_HOUR",autoSendEndHour:"AUTO_SEND_END_HOUR",scheduleLastRun:"SCHEDULE_LAST_RUN",scheduleLastResult:"SCHEDULE_LAST_RESULT",discoveryConfig:"DISCOVERY_CONFIG",discoveryScheduleEnabled:"DISCOVERY_SCHEDULE_ENABLED",trackingDomain:"TRACKING_DOMAIN",trackingApiKey:"TRACKING_API_KEY",trackingSyncCursor:"TRACKING_SYNC_CURSOR",openTrackingEnabled:"OPEN_TRACKING_ENABLED",clickTrackingEnabled:"CLICK_TRACKING_ENABLED",publicUrl:"PUBLIC_APP_URL",replyTrackingEnabled:"REPLY_TRACKING_ENABLED",replySyncCursor:"REPLY_SYNC_CURSOR",replySyncLastAt:"REPLY_SYNC_LAST_AT",replySyncLastResult:"REPLY_SYNC_LAST_RESULT",abVariants:"AB_VARIANTS",abTestEnabled:"AB_TEST_ENABLED",customTags:"CUSTOM_TAGS",tagColors:"TAG_COLORS",senderPool:"SENDER_POOL",senderRotationEnabled:"SENDER_ROTATION_ENABLED",autoFollowUpEnabled:"AUTO_FOLLOW_UP_ENABLED",followupDelayDays:"FOLLOWUP_DELAY_DAYS",followupMaxCount:"FOLLOWUP_MAX_COUNT",sheetSyncEnabled:"SHEET_SYNC_ENABLED",sheetSyncLastAt:"SHEET_SYNC_LAST_AT",sheetSyncLastResult:"SHEET_SYNC_LAST_RESULT",sheetSyncActivityCursor:"SHEET_SYNC_ACTIVITY_CURSOR",warmupEnabled:"WARMUP_ENABLED",hunterApiKey:"HUNTER_API_KEY"},T=`You are Reelity's outbound personalization engine.
=======
module.exports=[59776,e=>e.a(async(t,n)=>{try{var a=e.i(79371),i=e.i(18916),o=e.i(75225),r=t([a]);[a]=r.then?(await r)():r;let h={youtubeApiKey:"YOUTUBE_API_KEY",geminiApiKey:"GEMINI_API_KEY",geminiModel:"GEMINI_MODEL",geminiRpm:"GEMINI_RPM",geminiBatchSize:"GEMINI_BATCH_SIZE",llmProvider:"LLM_PROVIDER",localLlmBaseUrl:"LOCAL_LLM_BASE_URL",localLlmModel:"LOCAL_LLM_MODEL",localLlmApiKey:"LOCAL_LLM_API_KEY",gmailClientId:"GMAIL_CLIENT_ID",gmailClientSecret:"GMAIL_CLIENT_SECRET",gmailTokens:"GMAIL_TOKENS",senderName:"SENDER_NAME",sendDailyLimit:"SEND_DAILY_LIMIT",promptTemplate:"PROMPT_TEMPLATE",sheetServiceAccount:"GOOGLE_SERVICE_ACCOUNT_JSON",sheetId:"SHEET_ID",sheetTab:"SHEET_TAB",sheetEnrichYoutube:"SHEET_ENRICH_YOUTUBE",scheduleEnabled:"SCHEDULE_ENABLED",scheduleTime:"SCHEDULE_TIME",autoSendEnabled:"AUTO_SEND_ENABLED",autoSendIntervalMin:"AUTO_SEND_INTERVAL_MIN",autoSendStartHour:"AUTO_SEND_START_HOUR",autoSendEndHour:"AUTO_SEND_END_HOUR",scheduleLastRun:"SCHEDULE_LAST_RUN",scheduleLastResult:"SCHEDULE_LAST_RESULT",discoveryConfig:"DISCOVERY_CONFIG",discoveryScheduleEnabled:"DISCOVERY_SCHEDULE_ENABLED",trackingDomain:"TRACKING_DOMAIN",trackingApiKey:"TRACKING_API_KEY",trackingSyncCursor:"TRACKING_SYNC_CURSOR",openTrackingEnabled:"OPEN_TRACKING_ENABLED",clickTrackingEnabled:"CLICK_TRACKING_ENABLED",publicUrl:"PUBLIC_APP_URL",replyTrackingEnabled:"REPLY_TRACKING_ENABLED",replySyncCursor:"REPLY_SYNC_CURSOR",replySyncLastAt:"REPLY_SYNC_LAST_AT",replySyncLastResult:"REPLY_SYNC_LAST_RESULT",abVariants:"AB_VARIANTS",abTestEnabled:"AB_TEST_ENABLED",customTags:"CUSTOM_TAGS",senderPool:"SENDER_POOL",senderRotationEnabled:"SENDER_ROTATION_ENABLED",autoFollowUpEnabled:"AUTO_FOLLOW_UP_ENABLED",followupDelayDays:"FOLLOWUP_DELAY_DAYS",followupMaxCount:"FOLLOWUP_MAX_COUNT",warmupEnabled:"WARMUP_ENABLED",hunterApiKey:"HUNTER_API_KEY"},_=`You are Reelity's outbound personalization engine.
>>>>>>> d54e36a (Merge pull request [#3](https://github.com/sydibad/reelity-engine/issues/3) from sydibad/arena/83df2a40-reelity-engine)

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
<<<<<<< HEAD
{{shorts}}`;async function l(e){try{let t=await a.f.select().from(i.c).where((0,o.u)(i.c.key,e)).limit(1),n=t[0]?.value;if(n&&n.length>0)return n}catch{}return process.env[e]??null}async function s(e,t){await a.f.insert(i.c).values({key:e,value:t}).onConflictDoUpdate({target:i.c.key,set:{value:t}})}async function E(e){await a.f.delete(i.c).where((0,o.u)(i.c.key,e))}async function c(){let e={};try{for(let t of(await a.f.select().from(i.c)))t.value&&(e[t.key]=t.value)}catch{}for(let t of Object.values(A))!e[t]&&process.env[t]&&(e[t]=process.env[t]);return e}async function _(){return await l(A.senderName)||"Alex"}async function L(){let e=parseInt(await l(A.sendDailyLimit)??"",10);return Number.isFinite(e)&&e>0?e:40}e.s(["AB_SAMPLE_MIN_SENDS",0,100,"BOUNCE_ALERT_THRESHOLD",0,.03,"DEFAULT_AUTO_SEND_END",0,17,"DEFAULT_AUTO_SEND_INTERVAL",0,5,"DEFAULT_AUTO_SEND_START",0,9,"DEFAULT_FOLLOWUP_DELAY_DAYS",0,4,"DEFAULT_FOLLOWUP_MAX_COUNT",0,2,"DEFAULT_GEMINI_BATCH_SIZE",0,8,"DEFAULT_GEMINI_MODEL",0,"gemini-2.5-flash","DEFAULT_GEMINI_RPM",0,8,"DEFAULT_PROMPT_TEMPLATE",0,T,"DEFAULT_SCHEDULE_TIME",0,"07:00","DEFAULT_SEND_LIMIT",0,40,"SETTING_KEYS",0,A,"deleteSetting",0,E,"getAllSettings",0,c,"getSendDailyLimit",0,L,"getSenderName",0,_,"getSetting",0,l,"maskSecret",0,function(e){return e?e.length<=8?"••••••••":e.slice(0,4)+"••••••••"+e.slice(-4):null},"setSetting",0,s]),n()}catch(e){n(e)}},!1)];
=======
{{shorts}}`;async function l(e){try{let t=await a.f.select().from(i.c).where((0,o.u)(i.c.key,e)).limit(1),n=t[0]?.value;if(n&&n.length>0)return n}catch{}return process.env[e]??null}async function s(e,t){await a.f.insert(i.c).values({key:e,value:t}).onConflictDoUpdate({target:i.c.key,set:{value:t}})}async function c(e){await a.f.delete(i.c).where((0,o.u)(i.c.key,e))}async function E(){let e={};try{for(let t of(await a.f.select().from(i.c)))t.value&&(e[t.key]=t.value)}catch{}for(let t of Object.values(h))!e[t]&&process.env[t]&&(e[t]=process.env[t]);return e}async function u(){return await l(h.senderName)||"Alex"}async function d(){let e=parseInt(await l(h.sendDailyLimit)??"",10);return Number.isFinite(e)&&e>0?e:40}e.s(["q",0,100,"W",0,.03,"o",0,17,"i",0,5,"K",0,9,"E",0,4,"v",0,2,"H",0,8,"u",0,"gemini-2.5-flash","h",0,8,"p",0,_,"S",0,"07:00","M",0,40,"L",0,h,"Q",0,c,"X",0,E,"r",0,d,"w",0,u,"x",0,l,"V",0,function(e){return e?e.length<=8?"••••••••":e.slice(0,4)+"••••••••"+e.slice(-4):null},"F",0,s]),n()}catch(e){n(e)}},!1)];
>>>>>>> d54e36a (Merge pull request [#3](https://github.com/sydibad/reelity-engine/issues/3) from sydibad/arena/83df2a40-reelity-engine)

//# sourceMappingURL=src_lib_settings_ts_1mn2j0n3lwh2f._.js.map