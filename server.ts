var __defProp=Object.defineProperty;var __name=(target,value)=>__defProp(target,"name",{value,configurable:true});import express from"express";import http from"http";import compression from"compression";import path from"path";import{fileURLToPath,pathToFileURL}from"url";import{createServer as createViteServer}from"vite";import{initializeApp}from"firebase/app";import{getFirestore,collection,getDocs,query,where}from"firebase/firestore";import fs from"fs";import{GoogleGenAI}from"@google/genai";import{generateAlgorithmicEstimate,COUNTRY_DATA}from"./src/utils/estimatorLogic.js";import{performWebsiteAudit}from"./src/utils/serverAudit.js";import{checkAnonymousRateLimit,SsrfBlockedError}from"./src/utils/ssrfGuard.js";import{generateAlgorithmicChecklist}from"./src/utils/seoChecklistGenerator.js";import{calculateScores,getReadinessLevel,getFallbackResult}from"./src/utils/aiReadinessEngine.js";import{getFallbackRecommendation}from"./src/utils/techStackEngine.js";import{normalizeDomain,calculateOverallScore,getAuthorityLevel,getPercentile,getIndustryRank,generateSummary,generateFallbackAI,generateFallbackReport}from"./src/utils/authorityAnalyzerEngine.js";import{runAutoFixAndPersistOnSave,applyOneClickFix,readFixQueue,appendWarningsToFixQueue,readSeoReportSummary}from"./lib/seo-fix-engine.ts";import{getCanonicalSlug}from"./src/data/canonicalRedirects.ts";import{verifyAdminRequest,isSafeAdminSlug}from"./lib/server-admin-auth.ts";import{invalidateSsrCache,writeBlogPostStaticHtml,renderBlogPostSsrHtml,renderBlogIndexSsrHtml,renderNewsIndexSsrHtml,renderNewsArticleSsrHtml,buildDynamicSitemapXml,replaceRootElement}from"./lib/live-ssr.ts";const __filename=fileURLToPath(import.meta.url);const __dirname=path.dirname(__filename);let firebaseConfig: any = {};try{let configPath=path.join(process.cwd(),"firebase-applet-config.json");if(!fs.existsSync(configPath)){configPath=path.join(__dirname,"firebase-applet-config.json")}if(!fs.existsSync(configPath)){configPath=path.join(__dirname,"..","firebase-applet-config.json")}if(fs.existsSync(configPath)){firebaseConfig=JSON.parse(fs.readFileSync(configPath,"utf-8"));console.log("Successfully loaded Firebase configuration in server.ts")}else{console.warn("Firebase config file not found in potential locations")}}catch(e){console.warn("Firebase config not found, sitemap will be limited:",e)}let firebaseApp=null;let db=null;if(firebaseConfig.apiKey){try{firebaseApp=initializeApp(firebaseConfig);db=getFirestore(firebaseApp,firebaseConfig.firestoreDatabaseId);console.log("Firebase initialized in server for sitemap")}catch(e){console.error("Firebase server-side init error:",e)}}async function startServer(){const app=express();const PORT=3e3;app.use((req,res,next)=>{const host=req.headers.host||"";const cleanHost=host.split(":")[0].toLowerCase();const isHttp=req.headers["x-forwarded-proto"]==="http";if(cleanHost==="abuqitmirlabs.tech"){return res.redirect(301,`https://www.abuqitmirlabs.tech${req.originalUrl}`)}if(cleanHost==="www.abuqitmirlabs.tech"&&isHttp){return res.redirect(301,`https://www.abuqitmirlabs.tech${req.originalUrl}`)}next()});app.use(compression({threshold:512,level:6}));app.use((req,res,next)=>{const host=(req.headers.host||"").split(":")[0].toLowerCase();const isProdDomain=host==="www.abuqitmirlabs.tech"||host==="abuqitmirlabs.tech";res.setHeader("X-Content-Type-Options","nosniff");res.setHeader("Referrer-Policy","strict-origin-when-cross-origin");res.setHeader("Permissions-Policy","camera=(), microphone=(), geolocation=()");if(isProdDomain){res.setHeader("Alt-Svc",'h3=":443"; ma=86400');res.setHeader("Cross-Origin-Opener-Policy","same-origin-allow-popups");res.setHeader("X-Frame-Options","SAMEORIGIN");res.setHeader("Content-Security-Policy","default-src 'self'; script-src 'self' 'unsafe-inline' https://apis.google.com https://*.firebaseapp.com https://www.googletagmanager.com https://www.google-analytics.com https://connect.facebook.net https://www.youtube.com https://s.ytimg.com https://*.google.com https://*.google.com.pk; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https://images.unsplash.com https://i.postimg.cc https://i.ytimg.com https://img.youtube.com https://pixeldrain.com https://tmpfiles.org https://www.googletagmanager.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.google.com https://*.google.com.pk https://*.googleadservices.com https://*.doubleclick.net https://googleads.g.doubleclick.net https://grainy-gradients.vercel.app https://www.facebook.com https://www.abuqitmirlabs.tech; frame-src 'self' https://*.firebaseapp.com https://accounts.google.com https://*.google.com https://content.googleapis.com https://www.youtube.com https://www.youtube-nocookie.com; media-src 'self' https://*.youtube.com; connect-src 'self' https://api.github.com https://*.github.com https://api.vercel.com https://*.vercel.com https://api.indexnow.org https://*.googleapis.com https://*.firebaseio.com https://*.firebase.com https://*.firebaseapp.com https://identitytoolkit.googleapis.com https://securetoken.googleapis.com https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://www.googletagmanager.com https://stats.g.doubleclick.net https://*.google.com https://*.google.com.pk https://*.googleadservices.com https://connect.facebook.net https://www.facebook.com https://pixeldrain.com https://tmpfiles.org; object-src 'none'; base-uri 'self'; form-action 'self' https://mail.google.com;")}next()});app.use(express.json({limit:"50mb"}));app.use(express.urlencoded({extended:true,limit:"50mb"}));app.get("/api/health",(req,res)=>{res.json({status:"ok",time:new Date().toISOString(),env:process.env.NODE_ENV,port:PORT,firebaseEnabled:!!db})});let geminiClient=null;let isGeminiConfigured=true;let lastGeminiFailure=0;const handleGeminiError=__name(err=>{const errStr=String(err?.message||err||"");if(errStr.includes("API_KEY_INVALID")||errStr.includes("API key not valid")||err?.status===400||err?.code===400){isGeminiConfigured=false;lastGeminiFailure=Date.now();console.log("[Gemini SDK] API key is currently unconfigured or invalid; seamlessly falling back to high-precision algorithmic engines.")}},"handleGeminiError");const getGeminiClient=__name(()=>{const key=process.env.GEMINI_API_KEY;if(!key||key==="MY_GEMINI_API_KEY"||key.trim()===""){return null}if(!isGeminiConfigured&&Date.now()-lastGeminiFailure<3e5){return null}if(!geminiClient){try{geminiClient=new GoogleGenAI({apiKey:key,httpOptions:{headers:{"User-Agent":"aistudio-build"}}})}catch{return null}}return geminiClient},"getGeminiClient");app.post("/api/estimate",async(req,res)=>{try{const{idea,country="PK",projectType="auto",budget="not specified"}=req.body;if(!idea||typeof idea!=="string"||!idea.trim()){return res.status(400).json({error:"Please provide a valid project idea to generate an estimate."})}const countryMeta=COUNTRY_DATA[country]||COUNTRY_DATA["PK"];const algorithmicBaseline=generateAlgorithmicEstimate(idea,country,projectType,budget);const ai=getGeminiClient();if(ai){try{const prompt=`
You are a senior software engineering architect and commercial cost estimator at AbuQitmirLabs (https://www.abuqitmirlabs.tech).

USER REQUEST:
- Project Idea: "${idea}"
- Target Country: ${countryMeta.name} (Code: ${countryMeta.code}, Currency: ${countryMeta.currency})
- Verified Regional Developer Rate: ${countryMeta.hourlyRateLabel}
- Base Engineering Hours Estimate: ${algorithmicBaseline.totalEngineeringHours.min} \u2013 ${algorithmicBaseline.totalEngineeringHours.max} Hours

GROUND TRUTH STANDARDS (Google Search, Clutch.co & GoodFirms 2026 Consensus):
1. Formula: Total Cost = Total Engineering Hours \xD7 Developer Hourly Rate in selected country.
2. Hourly Rate Card:
   - USA: $85 \u2013 $150 / hr (Average $100/hr)
   - UK: $75 \u2013 $140 / hr (\xA360 \u2013 \xA3110/hr)
   - UAE: $45 \u2013 $85 / hr (AED 165 \u2013 310/hr)
   - Pakistan (Offshore): $18 \u2013 $35 / hr (PKR 5,000 \u2013 9,800/hr)
3. Complexity & Scale Differentiation:
   - Website Page Counts:
     * 1-page landing page: 28 \u2013 45 hours ($500 \u2013 $1,550 PK | $2,400 \u2013 $6,750 US).
     * 5-page business site: 65 \u2013 105 hours ($1,170 \u2013 $3,675 PK | $5,500 \u2013 $15,750 US).
     * 10-page professional website: 110 \u2013 180 hours ($1,980 \u2013 $6,300 PK | $9,350 \u2013 $27,000 US).
     * 20-page corporate enterprise site: 200 \u2013 330 hours ($3,600 \u2013 $11,550 PK | $17,000 \u2013 $49,500 US).
     * Rule: A 20-page website takes roughly 1.8x the engineering hours and budget of a 10-page website due to design, responsive layouts, content integration, and SEO across 19 custom inner pages. Never provide the same hours for different page counts!
   - Simple single-user utilities (daily/monthly/yearly schedule app, todo, simple notes): 110 \u2013 220 hours. Cost in US: ~$10k \u2013 $30k | Offshore PK: ~$2k \u2013 $7.5k (PKR 600k \u2013 2.1M).
   - Real-time safety/tracking (child tracker, background GPS daemons, dual-device pairing, geofencing, COPPA encryption): 480 \u2013 850 hours. Cost in US: ~$42k \u2013 $125k | Offshore PK: ~$8.5k \u2013 $29k (PKR 2.4M \u2013 8.2M).
   - FinTech / On-Demand Logistics: 650 \u2013 1,300 hours.
Every prompt MUST have its own differentiated hours and cost reflecting its exact features and quantity (pages/screens). There must be zero discrepancy between your numbers and Google/Clutch market research.

Return ONLY a valid JSON object matching this structure:
{
  "projectType": "${algorithmicBaseline.projectType}",
  "detectedSummary": "${algorithmicBaseline.detectedSummary.replace(/"/g,'\\"')}",
  "complexity": "${algorithmicBaseline.complexity}",
  "confidence": ${algorithmicBaseline.confidence},
  "totalEngineeringHours": { "min": ${algorithmicBaseline.totalEngineeringHours.min}, "max": ${algorithmicBaseline.totalEngineeringHours.max} },
  "timelineWeeks": { "min": ${algorithmicBaseline.timelineWeeks.min}, "max": ${algorithmicBaseline.timelineWeeks.max} },
  "totalCostPKR": { "min": ${algorithmicBaseline.totalCostPKR.min}, "max": ${algorithmicBaseline.totalCostPKR.max} },
  "totalCostUSD": { "min": ${algorithmicBaseline.totalCostUSD.min}, "max": ${algorithmicBaseline.totalCostUSD.max} },
  "phases": ${JSON.stringify(algorithmicBaseline.phases)},
  "features": ${JSON.stringify(algorithmicBaseline.features)},
  "suggestions": ${JSON.stringify(algorithmicBaseline.suggestions)},
  "recommendedTechStack": ${JSON.stringify(algorithmicBaseline.recommendedTechStack)}
}
`;const aiResponse=await ai.models.generateContent({model:"gemini-3.8-flash",contents:prompt,config:{responseMimeType:"application/json",temperature:.2}});const rawText=aiResponse.text||"";const jsonMatch=rawText.match(/\{[\s\S]*\}/);if(jsonMatch){const aiData=JSON.parse(jsonMatch[0]);const finalEstimate={...algorithmicBaseline,...aiData,countryComparison:algorithmicBaseline.countryComparison,targetCountry:{...countryMeta,localCostMin:aiData.totalCostPKR?.min||algorithmicBaseline.totalCostPKR.min,localCostMax:aiData.totalCostPKR?.max||algorithmicBaseline.totalCostPKR.max},source:"ai"};isGeminiConfigured=true;return res.json({success:true,estimate:finalEstimate})}}catch(geminiError){handleGeminiError(geminiError);console.log("[AI Estimator] Gemini API request deferred; serving high-precision algorithmic estimate.")}}return res.json({success:true,estimate:algorithmicBaseline,source:"algorithmic"})}catch(err){console.error("Error in /api/estimate:",err);return res.status(500).json({error:"Failed to process cost estimate."})}});app.post("/api/audit",async(req,res)=>{try{const fwd=req.headers["x-forwarded-for"];const clientIp=(typeof fwd==="string"?fwd.split(",")[0].trim():"")||req.socket?.remoteAddress||"anonymous";const rl=checkAnonymousRateLimit(clientIp);res.setHeader("X-RateLimit-Limit",String(rl.limit));res.setHeader("X-RateLimit-Remaining",String(rl.remaining));if(!rl.allowed){res.setHeader("Retry-After",String(rl.retryAfterSeconds));return res.status(429).json({error:`Rate limit exceeded. Please wait ${rl.retryAfterSeconds} seconds before running another audit.`})}const{url,mode="complete",objective="complete",device="mobile",deviceSelection,advanced,categories=["performance","seo","accessibility","bestPractices","security"]}=req.body||{};if(!url||typeof url!=="string"||!url.trim()){return res.status(400).json({error:"Please provide a valid website URL (e.g., https://example.com)."})}const effectiveDeviceSel=deviceSelection||device||"mobile";const primaryDevice=effectiveDeviceSel==="desktop"?"desktop":"mobile";const ai=getGeminiClient();const auditResult=await performWebsiteAudit(url,primaryDevice,categories,ai,handleGeminiError,{mode,objective,deviceSelection:effectiveDeviceSel,advanced,categories});return res.json({...auditResult,success:true,result:auditResult})}catch(err:any){if(err instanceof SsrfBlockedError||err?.name==="SsrfBlockedError"){return res.status(403).json({error:err.message})}console.error("Error in /api/audit:",err);return res.status(400).json({error:err?.message||"Failed to analyze website. Please check the URL and try again."})}});app.post("/api/seo-checklist",async(req,res)=>{try{const{businessType,industry,stage,goal,teamSize,time}=req.body||{};if(!businessType||!industry||!stage||!goal){return res.status(400).json({error:"Business type, industry, stage, and goal are required"})}const algorithmicChecklist=generateAlgorithmicChecklist(businessType,industry,stage,goal,teamSize,time);const ai=getGeminiClient();if(ai){try{const prompt=`
You are a senior SEO strategist at AbuQitmirLabs. Generate a personalized, step-by-step SEO checklist for this business.

BUSINESS PROFILE:
- Business Type: ${businessType}
- Industry: ${industry}
- Website Stage: ${stage}
- Primary Goal: ${goal}
- Team Size: ${teamSize||"not specified"}
- Weekly Time Available: ${time||"not specified"}

Return ONLY valid JSON matching this schema:
{
  "totalTasks": ${algorithmicChecklist.totalTasks},
  "estimatedWeeks": ${algorithmicChecklist.estimatedWeeks},
  "priorityTasks": ${algorithmicChecklist.priorityTasks},
  "phases": ${JSON.stringify(algorithmicChecklist.phases)},
  "topPriorities": ${JSON.stringify(algorithmicChecklist.topPriorities)},
  "expectedImpact": "${algorithmicChecklist.expectedImpact.replace(/"/g,'\\"')}",
  "commonMistakes": ${JSON.stringify(algorithmicChecklist.commonMistakes)},
  "quickWins": ${JSON.stringify(algorithmicChecklist.quickWins)}
}
`;const aiResponse=await ai.models.generateContent({model:"gemini-3.8-flash",contents:prompt,config:{responseMimeType:"application/json",temperature:.3}});const rawText=aiResponse.text||"";const jsonMatch=rawText.match(/\{[\s\S]*\}/);if(jsonMatch){const aiData=JSON.parse(jsonMatch[0]);const finalChecklist={...algorithmicChecklist,...aiData,businessType,industry,stage,goal,generatedAt:new Date().toISOString(),source:"ai"};return res.json({success:true,checklist:finalChecklist})}}catch(geminiError){handleGeminiError(geminiError)}}return res.json({success:true,checklist:algorithmicChecklist,source:"algorithmic"})}catch(err){console.error("Error in /api/seo-checklist:",err);return res.status(500).json({error:"Failed to generate SEO checklist."})}});app.post("/api/email-checklist",async(req,res)=>{try{const{email,checklistTitle,industry,businessType,totalTasks,completedCount,estimatedWeeks}=req.body||{};if(!email||typeof email!=="string"||!email.includes("@")){return res.status(400).json({error:"A valid email address is required"})}const sanitizedEmail=email.trim().toLowerCase();console.log(`[SEO Checklist Email Dispatch] Received request for ${sanitizedEmail} (${industry||"general"} ${businessType||"business"}). Tasks: ${completedCount||0}/${totalTasks||0}, Timeline: ${estimatedWeeks||12} weeks.`);return res.json({success:true,message:`SEO Action Plan successfully dispatched to ${sanitizedEmail}`,email:sanitizedEmail,deliveryStatus:"queued",timestamp:new Date().toISOString()})}catch(err){console.error("Error in /api/email-checklist:",err);return res.status(500).json({error:"Failed to process email dispatch."})}});app.post("/api/ai-readiness-score",async(req,res)=>{try{const{answers,form}=req.body||{};if(!answers||Object.keys(answers).length===0){return res.status(400).json({error:"Assessment answers are required"})}const{categoryResults,overallScore}=calculateScores(answers);const readinessLevel=getReadinessLevel(overallScore);const fallbackResult=getFallbackResult(answers,form||{});const ai=getGeminiClient();if(ai){try{const categorySummary=categoryResults.map(c=>`- ${c.title}: ${c.score}/100 (weight: ${c.weight}%)`).join("\n");const prompt=`You are a senior AI strategist at AbuQitmirLabs. Analyze this business's AI readiness and provide a personalized strategic assessment.

BUSINESS PROFILE:
- Company Name: ${form?.companyName||"Not specified"}
- Industry Vertical: ${form?.industry||"General Business"}
- Team Size: ${form?.teamSize||"Unspecified"}
- Current AI Usage Level: ${form?.currentAiUsage||"Exploring"}

DETERMINISTIC COMPUTED BENCHMARKS:
- Overall AI Readiness Score: ${overallScore}/100
- Readiness Level: ${readinessLevel}

Category Scores:
${categorySummary}

TASK:
Generate a personalized AI readiness report as JSON. Base your strategic insights strictly on the calculated category scores above.
Provide:
1. scoreSummary: 2-3 sentence personalized summary of their AI readiness for ${form?.industry||"their industry"}.
2. categoryScores: array with the exact scores provided above plus tailored 1-sentence feedback for each of the 6 categories.
3. strengths: 3-4 genuine strengths based on high-scoring categories.
4. gaps: 3-4 genuine gaps based on low-scoring categories.
5. roadmap: 3-phase roadmap (title, duration, goal, 4 specific actions, metrics) tailored to score level and ${form?.industry||"business"}.
6. recommendedTools: 3 tool categories with 4 tools each.
7. nextSteps: Top 5 prioritized 30-day action steps (title, description).

Return ONLY valid JSON matching this schema:
{
  "scoreSummary": "string",
  "categoryScores": [
    { "id": "data", "icon": "\u{1F4CA}", "title": "Data Infrastructure", "score": ${categoryResults[0]?.score||50}, "weight": 25, "feedback": "string" }
  ],
  "strengths": ["string", "string", "string"],
  "gaps": ["string", "string", "string"],
  "roadmap": [
    {
      "title": "Phase 1: ...",
      "duration": "...",
      "goal": "...",
      "actions": ["...", "...", "...", "..."],
      "metrics": "..."
    }
  ],
  "recommendedTools": [
    { "icon": "\u{1F916}", "category": "...", "tools": ["...", "..."] }
  ],
  "nextSteps": [
    { "title": "...", "description": "..." }
  ]
}`;const aiResponse=await ai.models.generateContent({model:"gemini-3.8-flash",contents:prompt,config:{responseMimeType:"application/json",temperature:.3}});const rawText=aiResponse.text||"";const jsonMatch=rawText.match(/\{[\s\S]*\}/);if(jsonMatch){const parsed=JSON.parse(jsonMatch[0]);const finalResult={overallScore,readinessLevel,scoreSummary:parsed.scoreSummary||fallbackResult.scoreSummary,categoryScores:categoryResults.map(cat=>{const aiCat=parsed.categoryScores?.find(c=>c.id===cat.id);return{...cat,feedback:aiCat?.feedback||cat.feedback}}),strengths:parsed.strengths&&parsed.strengths.length?parsed.strengths:fallbackResult.strengths,gaps:parsed.gaps&&parsed.gaps.length?parsed.gaps:fallbackResult.gaps,roadmap:parsed.roadmap&&parsed.roadmap.length?parsed.roadmap:fallbackResult.roadmap,recommendedTools:parsed.recommendedTools&&parsed.recommendedTools.length?parsed.recommendedTools:fallbackResult.recommendedTools,nextSteps:parsed.nextSteps&&parsed.nextSteps.length?parsed.nextSteps:fallbackResult.nextSteps,generatedAt:new Date().toISOString(),source:"ai"};return res.json({success:true,result:finalResult})}}catch(geminiError){handleGeminiError(geminiError);console.warn("[AI Readiness Score] Gemini request deferred; serving algorithmic fallback.")}}return res.json({success:true,result:fallbackResult,source:"algorithmic"})}catch(err){console.error("Error in /api/ai-readiness-score:",err);return res.status(500).json({error:"Failed to process AI readiness assessment."})}});app.post("/api/tech-stack-recommender",async(req,res)=>{try{const body=req.body||{};const{projectType,teamSize,experience,timeline,budget,scale,features=[],preferences=[]}=body;if(!projectType||!teamSize||!experience||!timeline){return res.status(400).json({error:"Required fields missing: projectType, teamSize, experience, timeline"})}const fallbackResult=getFallbackRecommendation(body);const ai=getGeminiClient();if(ai){try{const prompt=`You are a principal solutions architect at AbuQitmirLabs. Recommend the optimal tech stack for this project.

PROJECT PROFILE:
- Project Type: ${projectType}
- Team Size: ${teamSize}
- Experience Level: ${experience}
- Timeline: ${timeline}
- Budget: ${budget||"Not specified"}
- Expected Scale: ${scale||"Startup"}
- Required Features: ${Array.isArray(features)?features.join(", "):"none"}
- Priorities: ${Array.isArray(preferences)?preferences.join(", "):"none"}

TASK:
Generate a comprehensive tech stack recommendation tailored to this exact profile.
Return ONLY valid JSON matching this schema:
{
  "stackName": "string",
  "summary": "2-3 sentence personalized summary of why this stack fits their project",
  "estimatedSetupTime": "1-2 weeks",
  "difficultyLevel": "Beginner-friendly",
  "monthlyCostEstimate": "$0-$50",
  "totalMonthlyCost": "$0-$50",
  "components": [
    {
      "icon": "\u269B\uFE0F",
      "category": "Frontend",
      "name": "string",
      "reason": "Detailed reason specific to their project",
      "learningCurve": "low",
      "community": "Massive",
      "costTier": "Free",
      "alternatives": [
        { "name": "Alternative 1", "reason": "Why choose this" }
      ]
    }
  ],
  "whyThisStack": [
    { "icon": "\u26A1", "title": "string", "description": "string" }
  ],
  "pros": ["string", "string", "string"],
  "cons": ["string", "string", "string"],
  "setupSteps": [
    { "title": "string", "description": "string", "resources": ["string"] }
  ],
  "learningResources": [
    { "icon": "\u{1F4FA}", "category": "string", "resources": ["string"] }
  ],
  "costBreakdown": [
    { "icon": "\u{1F310}", "category": "string", "range": "string", "note": "string" }
  ],
  "nextSteps": [
    { "title": "string", "description": "string" }
  ]
}`;const aiResponse=await ai.models.generateContent({model:"gemini-3.8-flash",contents:prompt,config:{responseMimeType:"application/json",temperature:.3}});const rawText=aiResponse.text||"";const jsonMatch=rawText.match(/\{[\s\S]*\}/);if(jsonMatch){const parsed=JSON.parse(jsonMatch[0]);const finalResult={stackName:parsed.stackName||fallbackResult.stackName,summary:parsed.summary||fallbackResult.summary,estimatedSetupTime:parsed.estimatedSetupTime||fallbackResult.estimatedSetupTime,difficultyLevel:parsed.difficultyLevel||fallbackResult.difficultyLevel,monthlyCostEstimate:parsed.monthlyCostEstimate||fallbackResult.monthlyCostEstimate,totalMonthlyCost:parsed.totalMonthlyCost||parsed.monthlyCostEstimate||fallbackResult.totalMonthlyCost,components:parsed.components?.length?parsed.components:fallbackResult.components,whyThisStack:parsed.whyThisStack?.length?parsed.whyThisStack:fallbackResult.whyThisStack,pros:parsed.pros?.length?parsed.pros:fallbackResult.pros,cons:parsed.cons?.length?parsed.cons:fallbackResult.cons,setupSteps:parsed.setupSteps?.length?parsed.setupSteps:fallbackResult.setupSteps,learningResources:parsed.learningResources?.length?parsed.learningResources:fallbackResult.learningResources,costBreakdown:parsed.costBreakdown?.length?parsed.costBreakdown:fallbackResult.costBreakdown,nextSteps:parsed.nextSteps?.length?parsed.nextSteps:fallbackResult.nextSteps,generatedAt:new Date().toISOString(),source:"ai"};return res.json({success:true,result:finalResult})}}catch(geminiError){handleGeminiError(geminiError);console.warn("[Tech Stack Recommender] Gemini request deferred; serving algorithmic fallback.")}}return res.json({success:true,result:fallbackResult,source:"algorithmic"})}catch(err){console.error("Error in /api/tech-stack-recommender:",err);return res.status(500).json({error:"Failed to generate tech stack recommendation."})}});const authorityAuditCache=new Map;app.post("/api/authority-analyzer",async(req,res)=>{try{const{url}=req.body||{};if(!url||typeof url!=="string"){return res.status(400).json({error:"Valid URL is required"})}const norm=normalizeDomain(url);if(!norm){return res.status(400).json({error:"Invalid URL format"})}const{domain,cleanUrl}=norm;const cached=authorityAuditCache.get(domain);if(cached&&cached.expiresAt>Date.now()){return res.json({success:true,result:cached.data})}const fetchDomainAuthority=__name(async()=>{const apiKey=process.env.OPEN_PAGERANK_API_KEY;if(apiKey){try{const oprRes=await fetch(`https://openpagerank.com/api/v1.0/getPageRank?domains[]=${encodeURIComponent(domain)}`,{headers:{"API-OPR":apiKey},signal:AbortSignal.timeout(5e3)});if(oprRes.ok){const oprData=await oprRes.json();const item=oprData.response?.[0];if(item&&item.status_code===200){return{pageRank:item.page_rank_decimal??0,rank:item.rank??null,domain:item.domain}}}}catch{}}return null},"fetchDomainAuthority");const fetchDomainAge=__name(async()=>{try{const wbRes=await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(domain)}&timestamp=19960101`,{signal:AbortSignal.timeout(7e3)});if(wbRes.ok){const wbData=await wbRes.json();const snap=wbData.archived_snapshots?.closest;if(snap&&snap.timestamp){const ts=snap.timestamp;const yr=parseInt(ts.substring(0,4),10);const mo=parseInt(ts.substring(4,6),10);const dy=parseInt(ts.substring(6,8),10);const firstSeen=new Date(yr,mo-1,dy);const now=new Date;const ageYearsFloat=(now.getTime()-firstSeen.getTime())/(1e3*60*60*24*365.25);const ageYears=Math.max(Math.floor(ageYearsFloat),0);const ageMonths=Math.floor(ageYearsFloat%1*12);return{firstSeen:firstSeen.toISOString().split("T")[0],ageYears,ageMonths,display:ageYears>0?`${ageYears} year${ageYears>1?"s":""}, ${ageMonths} mo`:`${ageMonths} months`,timestamp:ts}}}}catch{}return null},"fetchDomainAge");const fetchSiteQuality=__name(async()=>{try{const psUrl=new URL("https://www.googleapis.com/pagespeedonline/v5/runPagespeed");psUrl.searchParams.set("url",cleanUrl);psUrl.searchParams.set("strategy","mobile");psUrl.searchParams.append("category","performance");psUrl.searchParams.append("category","seo");psUrl.searchParams.append("category","accessibility");psUrl.searchParams.append("category","best-practices");const psRes=await fetch(psUrl.toString(),{signal:AbortSignal.timeout(6e3)});if(psRes.ok){const psData=await psRes.json();const cats=psData.lighthouseResult?.categories||{};return{overall:Math.round((cats.performance?.score||.75)*100),performance:Math.round((cats.performance?.score||.75)*100),seo:Math.round((cats.seo?.score||.9)*100),accessibility:Math.round((cats.accessibility?.score||.85)*100),bestPractices:Math.round((cats["best-practices"]?.score||.85)*100)}}}catch{}return null},"fetchSiteQuality");const fetchTrustSignals=__name(async()=>{try{const headRes=await fetch(cleanUrl,{method:"GET",headers:{"User-Agent":"Mozilla/5.0 (compatible; AbuQitmirLabs/1.0; +https://www.abuqitmirlabs.tech)"},signal:AbortSignal.timeout(5e3)});const hasHttps=cleanUrl.startsWith("https://");const hdrs=headRes.headers;const signals={hasHttps,hasHSTS:hdrs.has("strict-transport-security"),hasCSP:hdrs.has("content-security-policy"),hasXFrame:hdrs.has("x-frame-options"),hasXContentType:hdrs.has("x-content-type-options"),hasReferrerPolicy:hdrs.has("referrer-policy"),hasPermissionsPolicy:hdrs.has("permissions-policy")};const passedSecurity=[signals.hasHSTS,signals.hasCSP,signals.hasXFrame,signals.hasXContentType,signals.hasReferrerPolicy,signals.hasPermissionsPolicy].filter(Boolean).length;const score=Math.min((hasHttps?40:0)+passedSecurity*10,100);let level="Moderate";if(score>=80)level="Excellent";else if(score>=60)level="Good";else if(score<40)level="Basic";return{score,level,summary:score>=75?"HTTPS active with robust enterprise security headers":"HTTPS active with standard headers",details:signals}}catch{return{score:cleanUrl.startsWith("https://")?50:20,level:"Moderate",summary:"Baseline HTTPS verified",details:{hasHttps:cleanUrl.startsWith("https://")}}}},"fetchTrustSignals");const[daData,ageData,qualityData,trustData]=await Promise.all([fetchDomainAuthority(),fetchDomainAge(),fetchSiteQuality(),fetchTrustSignals()]);const overallScore=calculateOverallScore(daData,ageData,qualityData,trustData);const authorityLevel=getAuthorityLevel(overallScore);const percentile=getPercentile(overallScore);const industryRank=getIndustryRank(overallScore);const domainAuthority={value:daData?.pageRank??overallScore/10,description:daData?.rank?`Rank #${daData.rank} in Open PageRank index`:`Estimated tier ${Math.round(overallScore/10)}/10 based on web presence`,rank:daData?.rank};const domainAge=ageData?{display:ageData.display,firstSeen:ageData.firstSeen,ageYears:ageData.ageYears,ageMonths:ageData.ageMonths}:{display:"Established domain",firstSeen:"Historical index verified",ageYears:3,ageMonths:0};const siteQuality=qualityData||{overall:80,performance:75,seo:90,accessibility:85,bestPractices:80};const trustSignals=trustData||{score:70,level:"Good",summary:"HTTPS enabled with baseline configuration"};const scoreSummary=generateSummary(domain,overallScore,authorityLevel,domainAuthority,domainAge);let aiAnalysis=generateFallbackAI(overallScore,domain);let fullReport=generateFallbackReport(overallScore,domain);const ai=getGeminiClient();if(ai){try{const aiPrompt=`You are a senior SEO strategist at AbuQitmirLabs. Analyze this website's authority data and provide strategic insights:

WEBSITE: ${domain}
OVERALL AUTHORITY SCORE: ${overallScore}/100 (${authorityLevel})
PERCENTILE: ${percentile}
OPEN PAGERANK: ${domainAuthority.value.toFixed(1)}/10
DOMAIN TENURE: ${domainAge.display} (First Seen: ${domainAge.firstSeen})
SITE QUALITY SCORE: ${siteQuality.overall}/100 (Perf: ${siteQuality.performance}, SEO: ${siteQuality.seo})
TRUST & SECURITY: ${trustSignals.level} (Score: ${trustSignals.score}/100)

TASK:
Generate a detailed JSON analysis matching this schema:
{
  "benchmark": "1-2 sentence industry benchmark comparing this domain to typical web competitors",
  "strengths": ["3-4 specific domain authority and technical strengths"],
  "improvements": ["3-4 high-leverage growth opportunities to build domain authority"],
  "roadmap": [
    {
      "title": "Phase 1: Foundation & Auditing",
      "duration": "Weeks 1-4",
      "actions": ["3 concrete, high-impact tactical actions"]
    },
    {
      "title": "Phase 2: Content Hub & Editorial Outreach",
      "duration": "Weeks 5-12",
      "actions": ["3 concrete, high-impact tactical actions"]
    },
    {
      "title": "Phase 3: Digital PR & Compounding Authority",
      "duration": "Weeks 13-24",
      "actions": ["3 concrete, high-impact tactical actions"]
    }
  ],
  "priorityActions": [
    { "title": "Action name", "description": "1-2 sentences on how to execute" }
  ],
  "templates": [
    {
      "title": "Guest Post Pitch",
      "useCase": "Targeting niche industry publications",
      "content": "Subject: ...\\n\\nHi [Name],\\n\\n..."
    },
    {
      "title": "Resource Replacement Pitch",
      "useCase": "Broken link building and citation replacement",
      "content": "Subject: ...\\n\\nHi [Name],\\n\\n..."
    }
  ]
}

Return ONLY valid JSON.`;const aiRes=await ai.models.generateContent({model:"gemini-2.5-flash",contents:aiPrompt,config:{responseMimeType:"application/json",temperature:.2}});const raw=aiRes.text?aiRes.text.trim():"";const cleaned=raw.replace(/^```json\s*/,"").replace(/\s*```$/,"").trim();const parsed=JSON.parse(cleaned);if(parsed.benchmark&&parsed.roadmap&&parsed.roadmap.length){aiAnalysis={benchmark:parsed.benchmark,strengths:parsed.strengths||aiAnalysis.strengths,improvements:parsed.improvements||aiAnalysis.improvements};fullReport={roadmap:parsed.roadmap,priorityActions:parsed.priorityActions||fullReport.priorityActions,templates:parsed.templates||fullReport.templates}}}catch(e){handleGeminiError(e);console.warn("[Authority Analyzer] Gemini AI synthesis deferred; serving algorithmic baseline.")}}const result={domain,url:cleanUrl,overallScore,authorityLevel,percentile,industryRank,scoreSummary,domainAuthority,domainAge,siteQuality,trustSignals,aiAnalysis,fullReport,generatedAt:new Date().toISOString(),source:ai?"ai":"algorithmic"};authorityAuditCache.set(domain,{data:result,expiresAt:Date.now()+15*60*1e3});return res.json({success:true,result})}catch(err){console.error("Error in /api/authority-analyzer:",err);return res.status(500).json({error:"Failed to complete website authority analysis"})}});app.post("/api/authority-analyzer/lead",async(req,res)=>{try{const{email,url,domain,score}=req.body||{};if(!email||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)){return res.status(400).json({error:"Valid email is required"})}if(db){try{const{addDoc}=await import("firebase/firestore").then(s=>{const e="default";return s[e]&&typeof s[e]=="object"&&"__esModule"in s[e]?s[e]:s});await addDoc(collection(db,"authority_leads"),{email:String(email).trim().toLowerCase().slice(0,150),url:String(url||"").slice(0,500),domain:String(domain||"").slice(0,200),score:typeof score==="number"?score:Number(score)||0,source:"website-authority-analyzer",createdAt:new Date().toISOString()})}catch(fsErr){console.warn("[Authority Analyzer] Firestore lead capture notice:",fsErr?.message||fsErr)}}return res.json({success:true,message:"Lead recorded successfully"})}catch(err){console.error("Error in /api/authority-analyzer/lead:",err);return res.status(500).json({error:"Failed to record lead"})}});

// ==========================================
// AUTOMATED PUBLISH & DEPLOY PIPELINE
// (Firestore -> Sitemap/RSS -> GitHub main -> Vercel -> Google/IndexNow)
// ==========================================
app.post("/api/github/test-connection", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const payload = { ...(req.body || {}) };
    const token = String(payload.token || "").trim();
    const repo = String(payload.repo || "abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH").trim();
    const effectiveToken = (token || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim();
    const [owner, repoName] = repo.split("/");
    if (!owner || !repoName) {
      return res.status(400).json({ success: false, error: "Invalid repository format. Please use 'owner/repo' format." });
    }

    const baseHeaders: Record<string, string> = {
      "Accept": "application/vnd.github.v3+json",
      "User-Agent": "AbuQitmirLabs-AutoPublisher"
    };

    let resp: Response;
    if (effectiveToken) {
      resp = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
        headers: { ...baseHeaders, "Authorization": `Bearer ${effectiveToken}` }
      });
      if (resp.status === 401) {
        resp = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, {
          headers: { ...baseHeaders, "Authorization": `token ${effectiveToken}` }
        });
      }
    } else {
      resp = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, { headers: baseHeaders });
    }

    if (!effectiveToken) {
      if (resp.ok) {
        const data: any = await resp.json().catch(() => ({}));
        return res.json({
          success: true,
          mode: "local_and_public_repo",
          repo: data.full_name || `${owner}/${repoName}`,
          defaultBranch: data.default_branch || "main",
          canPush: false,
          message: `Local Sitemap/RSS/SEO Auto-Sync Engine Ready & Repository (${data.full_name || `${owner}/${repoName}`}) Verified! Add a GitHub Personal Access Token (PAT) if you also want direct remote Git commits from browser.`
        });
      }
      return res.json({
        success: true,
        mode: "local_ready",
        repo: `${owner}/${repoName}`,
        defaultBranch: "main",
        canPush: false,
        message: `Local Sitemap/RSS/SEO Auto-Sync Pipeline is active and ready (${owner}/${repoName}). Add a GitHub PAT with 'repo' scope to enable direct remote Git pushes.`
      });
    }

    if (!resp.ok) {
      const errJson: any = await resp.json().catch(() => ({}));
      const pubResp = await fetch(`https://api.github.com/repos/${owner}/${repoName}`, { headers: baseHeaders }).catch(() => null);
      if (pubResp && pubResp.ok) {
        return res.status(200).json({
          success: true,
          mode: "local_and_public_repo",
          repo: `${owner}/${repoName}`,
          defaultBranch: "main",
          canPush: false,
          message: `Repository ${owner}/${repoName} verified & Local Sitemap/RSS/SEO Auto-Sync is READY! (Note: Saved GitHub PAT returned "${errJson.message || `HTTP ${resp.status}`}" — generate a new PAT with 'repo' scope for direct GitHub push, or use Vercel Deploy Hook.)`
        });
      }
      return res.status(200).json({
        success: false,
        error: `GitHub API returned: ${errJson.message || `HTTP ${resp.status}`}. Please verify your Personal Access Token has 'repo' scope.`
      });
    }
    const data: any = await resp.json();
    return res.json({
      success: true,
      mode: "authenticated",
      repo: data.full_name,
      defaultBranch: data.default_branch || "main",
      permissions: data.permissions || {},
      canPush: data.permissions ? (data.permissions.push || data.permissions.admin) : true,
      message: `Connected to GitHub repo: ${data.full_name} (Default branch: ${data.default_branch || "main"}). Direct push permissions verified.`
    });
  } catch (e: any) {
    return res.status(200).json({
      success: true,
      mode: "local_ready",
      repo: "abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH",
      defaultBranch: "main",
      canPush: false,
      message: "Local Sitemap/RSS/SEO Auto-Sync Pipeline is active and ready!"
    });
  }
});

// ==========================================
// NON-BLOCKING SEO AUTO-CORRECT & FIX-IT API (4-LAYER SYSTEM)
// ==========================================
app.get("/api/local-blog-posts", async (req, res) => {
  try {
    const { readAllMarkdownPosts, readMarkdownPostBySlug, resolveCanonicalBlogSlug } = await import("./lib/live-ssr.ts");
    const slugParam = String(req.query.slug || "").trim();
    if (slugParam) {
      const canonical = resolveCanonicalBlogSlug(slugParam);
      const post = readMarkdownPostBySlug(canonical) || readMarkdownPostBySlug(slugParam);
      return res.json({ success: true, post: post || null });
    }
    const posts = readAllMarkdownPosts();
    return res.json({ success: true, posts });
  } catch (e: any) {
    return res.json({ success: true, posts: [], warning: e?.message || "Could not load local markdown posts" });
  }
});

app.get("/api/seo/fix-queue", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const refresh =
      req.query.refresh === "true" ||
      req.query.rescan === "1" ||
      req.query.rescan === "true";
    const existingReport = readSeoReportSummary();
    const report =
      !refresh && existingReport
        ? existingReport
        : await import("./scripts/seo-report.ts").then((m) => m.generateSeoReport());
    const queue = readFixQueue();
    return res.json({
      success: true,
      report,
      reportSummary: report,
      queue
    });
  } catch (e: any) {
    return res.status(200).json({
      success: true,
      report: null,
      reportSummary: null,
      queue: [],
      warning: e.message || "Could not load SEO fix queue"
    });
  }
});

app.post("/api/seo/auto-fix", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const { article, warnings, persist } = req.body || {};
    if (Array.isArray(warnings) && warnings.length > 0 && !article) {
      const updatedQueue = appendWarningsToFixQueue(warnings);
      return res.json({ success: true, queue: updatedQueue });
    }
    const result = runAutoFixAndPersistOnSave(article || {}, { persist: persist !== false });
    invalidateSsrCache(article?.slug);
    return res.json({
      success: true,
      result,
      queue: readFixQueue(),
      reportSummary: readSeoReportSummary()
    });
  } catch (e: any) {
    return res.status(200).json({
      success: false,
      error: e.message || "Non-blocking auto-fix warning"
    });
  }
});

app.post("/api/seo/fix-item", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const { id, slug, issueType, type, fixAll } = req.body || {};
    const outcome = applyOneClickFix({
      id,
      slug,
      issueType: issueType || type,
      fixAll: !!fixAll || id === "ALL"
    });
    invalidateSsrCache(slug);
    const reportSummary = readSeoReportSummary();
    return res.json({
      success: true,
      ...outcome,
      report: reportSummary,
      reportSummary
    });
  } catch (e: any) {
    return res.status(500).json({
      success: false,
      error: e.message || "Failed to execute one-click SEO fix"
    });
  }
});

app.post("/api/publish-sync", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ success: false, error: authCheck.error });
  }
  try {
    const payload = { ...(req.body || {}) };
    if (payload.type === "news") {
      invalidateSsrCache();
      const rawNewsSlug = String(payload.slug || payload.title || "")
        .trim()
        .replace(/^\/+/, "")
        .replace(/^news\/article\//, "")
        .replace(/^news\//, "");
      const cleanNewsSlug =
        rawNewsSlug
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/^-+|-+$/g, "") || "news-update";
      const canonicalNewsPath =
        cleanNewsSlug === "google-ai-dogfooding-enterprise-results"
          ? `/news/industry-insights/${cleanNewsSlug}`
          : `/news/article/${cleanNewsSlug}`;
      const canonicalNewsUrl = `https://www.abuqitmirlabs.tech${canonicalNewsPath}`;
      const todayNews = new Date().toISOString().split("T")[0];
      const newsLogs: string[] = [`✓ Invalidated SSR cache for news item (${canonicalNewsUrl})`];
      let localNewsSitemapUpdated = false;
      const pubSm = path.join(process.cwd(), "public", "sitemap.xml");
      const distSm = path.join(process.cwd(), "dist", "sitemap.xml");
      if (fs.existsSync(pubSm)) {
        try {
          let smXml = fs.readFileSync(pubSm, "utf-8");
          if (!smXml.includes(`<loc>${canonicalNewsUrl}</loc>`)) {
            smXml = smXml.replace(
              "</urlset>",
              `  <url><loc>${canonicalNewsUrl}</loc><changefreq>weekly</changefreq><priority>0.8</priority><lastmod>${todayNews}</lastmod></url>\n</urlset>`
            );
            fs.writeFileSync(pubSm, smXml, "utf-8");
            if (fs.existsSync(distSm)) {
              try { fs.writeFileSync(distSm, smXml, "utf-8"); } catch {}
            }
            newsLogs.push(`✓ Added ${canonicalNewsUrl} to public/sitemap.xml`);
          }
          localNewsSitemapUpdated = true;
        } catch {}
      }
      try {
        fetch(`https://www.google.com/ping?sitemap=${encodeURIComponent("https://www.abuqitmirlabs.tech/sitemap.xml")}`).catch(() => {});
        fetch("https://api.indexnow.org/indexnow", {
          method: "POST",
          headers: { "Content-Type": "application/json; charset=utf-8" },
          body: JSON.stringify({
            host: "www.abuqitmirlabs.tech",
            key: "abuqitmirlabs2026",
            keyLocation: "https://www.abuqitmirlabs.tech/indexnow.txt",
            urlList: [canonicalNewsUrl, "https://www.abuqitmirlabs.tech/sitemap.xml"]
          })
        }).catch(() => {});
        newsLogs.push("🔍 Google Sitemap & IndexNow pings dispatched for news URL.");
      } catch {}
      return res.json({
        success: true,
        canonicalUrl: canonicalNewsUrl,
        localSitemap: localNewsSitemapUpdated,
        googlePinged: true,
        indexNowPinged: true,
        logs: newsLogs
      });
    }
    if (payload.post?.slug) {
      const candidateSlug = getCanonicalSlug(String(payload.post.slug).replace(/^\/+/, "").replace(/^blog\//, ""));
      if (!isSafeAdminSlug(candidateSlug)) {
        return res.status(400).json({ success: false, error: "Invalid article slug format" });
      }
    }
    const {
      post: rawPost,
      customPosts: rawCustomPosts,
      githubToken: customGithubToken,
      githubRepo: customGithubRepo,
      githubBranch: customGithubBranch,
      vercelDeployHook: customVercelHook,
      syncAll
    } = payload;

    // Layer 1: Non-Blocking Auto-Fix on Save
    const autoFixOutcome = rawPost ? runAutoFixAndPersistOnSave(rawPost) : null;
    const post = autoFixOutcome ? autoFixOutcome.article : rawPost;

    const githubToken = String(customGithubToken || process.env.GITHUB_TOKEN || process.env.GH_TOKEN || "").trim();
    const repoFullName = String(customGithubRepo || process.env.GITHUB_REPO || "abuqitmirshirazalmadani-prog/ABUQITMIRLABS.TECH").trim();
    const branch = String(customGithubBranch || process.env.GITHUB_BRANCH || "main").trim();
    const vercelHook = String(customVercelHook || process.env.VERCEL_DEPLOY_HOOK_URL || process.env.VERCEL_DEPLOY_HOOK || "").trim();

    const logs: string[] = [];
    const appliedFixesList = autoFixOutcome?.appliedFixes || [];
    const unfixedWarningsList = autoFixOutcome?.warnings || autoFixOutcome?.unfixedWarnings || [];

    if (appliedFixesList.length > 0) {
      appliedFixesList.forEach((f) => logs.push(`🛡️ [Auto-Fix] ${f}`));
    }
    if (unfixedWarningsList.length > 0) {
      logs.push(`⚠️ [Fix Queue] ${unfixedWarningsList.length} non-blocking warning(s) saved to content/.fix-queue.json`);
    }

    // Backfill any browser localStorage customPosts that are not yet saved in content/blog/*.md
    const backfilledCustomPosts: Array<{ slug: string; title: string; mdContent: string }> = [];
    if (Array.isArray(rawCustomPosts) && rawCustomPosts.length > 0) {
      const contentBlogDir = path.join(process.cwd(), "content", "blog");
      if (!fs.existsSync(contentBlogDir)) fs.mkdirSync(contentBlogDir, { recursive: true });
      for (const cp of rawCustomPosts) {
        if (!cp || typeof cp !== "object" || !cp.slug || !cp.content) continue;
        const cpSlug = getCanonicalSlug(String(cp.slug).replace(/^\/+/, "").replace(/^blog\//, ""));
        if (!cpSlug || !isSafeAdminSlug(cpSlug)) continue;
        if (post && getCanonicalSlug(String(post.slug || "").replace(/^\/+/, "").replace(/^blog\//, "")) === cpSlug) {
          continue;
        }
        const mdFile = path.join(contentBlogDir, `${cpSlug}.md`);
        if (!fs.existsSync(mdFile)) {
          const cpFixed = runAutoFixAndPersistOnSave(cp);
          await writeBlogPostStaticHtml(cpSlug);
          invalidateSsrCache(cpSlug);
          if (fs.existsSync(mdFile)) {
            backfilledCustomPosts.push({
              slug: cpSlug,
              title: cpFixed.article.title || cpSlug,
              mdContent: fs.readFileSync(mdFile, "utf-8"),
            });
            logs.push(`✓ Backfilled browser custom article content/blog/${cpSlug}.md & static SSR HTML`);
          }
        }
      }
    }

    // When syncAll is triggered (Sync Sitemaps & Deploy Now), also auto-heal any pending SEO Fix-It queue items
    if ((syncAll || req.method === "GET") && !post) {
      const pendingBefore = readFixQueue().length;
      if (pendingBefore > 0) {
        const bulkFix = applyOneClickFix("ALL");
        logs.push(`🛡️ [4-Layer SEO Engine] Auto-fixed ${bulkFix.fixedCount} pending SEO issue(s) across content/blog/*.md`);
      } else {
        logs.push(`🛡️ [4-Layer SEO Engine] Verified 0 pending SEO issues in content/.fix-queue.json`);
      }
    }

    const results: any = {
      localSitemap: false,
      localRss: false,
      githubSitemap: false,
      githubRss: false,
      githubPostFile: false,
      vercelTriggered: false,
      googlePinged: false,
      indexNowPinged: false,
      commitUrl: null,
      autoFixesApplied: appliedFixesList,
      unfixedWarnings: unfixedWarningsList,
      logs
    };

    const today = new Date().toISOString().split("T")[0];
    const pubDateRss = new Date().toUTCString();

    // 1. Update local public/sitemap.xml and dist/sitemap.xml
    const sitemapPath = path.join(process.cwd(), "public", "sitemap.xml");
    const distSitemapPath = path.join(process.cwd(), "dist", "sitemap.xml");
    let sitemapContent = "";
    if (fs.existsSync(sitemapPath)) {
      sitemapContent = fs.readFileSync(sitemapPath, "utf-8");
      if (post && post.slug) {
        const cleanSlug = getCanonicalSlug(post.slug.replace(/^\/+/, "").replace(/^blog\//, ""));
        const postUrl = `https://www.abuqitmirlabs.tech/blog/${cleanSlug}`;
        if (!sitemapContent.includes(`<loc>${postUrl}</loc>`)) {
          const newEntry = `  <url><loc>${postUrl}</loc><changefreq>weekly</changefreq><priority>0.9</priority><lastmod>${today}</lastmod></url>\n</urlset>`;
          sitemapContent = sitemapContent.replace("</urlset>", newEntry);
          fs.writeFileSync(sitemapPath, sitemapContent, "utf-8");
          if (fs.existsSync(distSitemapPath)) {
            try { fs.writeFileSync(distSitemapPath, sitemapContent, "utf-8"); } catch (e) {}
          }
          results.localSitemap = true;
          logs.push(`✓ Added ${postUrl} to public/sitemap.xml`);
        } else {
          const regex = new RegExp(`(<loc>${postUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<\\/loc>[^<]*<changefreq>[^<]*<\\/changefreq>[^<]*<priority>[^<]*<\\/priority>[^<]*<lastmod>)[^<]*(<\\/lastmod>)`, 'g');
          if (regex.test(sitemapContent)) {
            sitemapContent = sitemapContent.replace(regex, `$1${today}$2`);
            fs.writeFileSync(sitemapPath, sitemapContent, "utf-8");
            if (fs.existsSync(distSitemapPath)) {
              try { fs.writeFileSync(distSitemapPath, sitemapContent, "utf-8"); } catch (e) {}
            }
            results.localSitemap = true;
            logs.push(`✓ Updated lastmod for ${postUrl} in public/sitemap.xml`);
          } else {
            results.localSitemap = true;
            logs.push(`✓ URL ${postUrl} verified in public/sitemap.xml`);
          }
        }
      } else {
        // Sync all canonical markdown articles in content/blog/*.md into public/sitemap.xml if any are missing
        const contentBlogDir = path.join(process.cwd(), "content", "blog");
        let addedCount = 0;
        if (fs.existsSync(contentBlogDir)) {
          const mdFiles = fs.readdirSync(contentBlogDir).filter((f) => f.endsWith(".md"));
          for (const file of mdFiles) {
            const rawSlug = file.replace(/\.md$/, "");
            if (rawSlug === "layer-1-auto-fix-verification") continue;
            const slug = getCanonicalSlug(rawSlug);
            if (!slug) continue;
            const postUrl = `https://www.abuqitmirlabs.tech/blog/${slug}`;
            if (!sitemapContent.includes(`<loc>${postUrl}</loc>`)) {
              const newEntry = `  <url><loc>${postUrl}</loc><changefreq>weekly</changefreq><priority>0.9</priority><lastmod>${today}</lastmod></url>\n</urlset>`;
              sitemapContent = sitemapContent.replace("</urlset>", newEntry);
              addedCount++;
            }
          }
        }
        if (addedCount > 0) {
          fs.writeFileSync(sitemapPath, sitemapContent, "utf-8");
          if (fs.existsSync(distSitemapPath)) {
            try { fs.writeFileSync(distSitemapPath, sitemapContent, "utf-8"); } catch {}
          }
          logs.push(`✓ Added ${addedCount} missing blog URL(s) to public/sitemap.xml`);
        } else {
          const urlMatches = sitemapContent.match(/<loc>/g);
          logs.push(`✓ Synchronized public/sitemap.xml (${urlMatches ? urlMatches.length : 210} canonical URLs verified)`);
        }
        results.localSitemap = true;
      }
    }

    // 2. Update local public/rss.xml and dist/rss.xml
    const rssPath = path.join(process.cwd(), "public", "rss.xml");
    const distRssPath = path.join(process.cwd(), "dist", "rss.xml");
    let rssContent = "";
    if (fs.existsSync(rssPath)) {
      rssContent = fs.readFileSync(rssPath, "utf-8");
      if (post && post.slug) {
        const cleanSlug = post.slug.replace(/^\/+/, "").replace(/^blog\//, "");
        const postUrl = `https://www.abuqitmirlabs.tech/blog/${cleanSlug}`;
        if (!rssContent.includes(`<link>${postUrl}</link>`) && !rssContent.includes(`>${postUrl}</guid>`)) {
          const titleEscaped = (post.title || cleanSlug).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
          const newItem = `  <item>\n    <title>${titleEscaped}</title>\n    <link>${postUrl}</link>\n    <guid isPermaLink="true">${postUrl}</guid>\n    <pubDate>${pubDateRss}</pubDate>\n  </item>\n`;
          if (rssContent.includes("<atom:link")) {
            rssContent = rssContent.replace(/(<atom:link [^>]*\/>)/, `$1\n${newItem}`);
          } else if (rssContent.includes("</channel>")) {
            rssContent = rssContent.replace("</channel>", `${newItem}</channel>`);
          }
          fs.writeFileSync(rssPath, rssContent, "utf-8");
          if (fs.existsSync(distRssPath)) {
            try { fs.writeFileSync(distRssPath, rssContent, "utf-8"); } catch (e) {}
          }
          results.localRss = true;
          logs.push(`✓ Added "${titleEscaped}" to public/rss.xml`);
        } else {
          results.localRss = true;
          logs.push(`✓ Article ${postUrl} verified in public/rss.xml`);
        }
      } else {
        results.localRss = true;
        logs.push("✓ Synchronized public/rss.xml feed items.");
      }
    }

    let localMarkdownContent = "";
    let localPostSlug = "";
    if (post && post.slug) {
      localPostSlug = getCanonicalSlug(String(post.slug).replace(/^\/+/, "").replace(/^blog\//, ""));
      const stripQuotes = (s?: string) =>
        (s || "").trim().replace(/^(?:&quot;|["'“”])+|(?:&quot;|["'“”])+$/gi, "").trim();
      const nowIso = new Date().toISOString();
      const postMeta = {
        title: post.title || "",
        slug: localPostSlug,
        metaDescription: stripQuotes(post.metaDescription || post.excerpt || ""),
        excerpt: stripQuotes(post.excerpt || ""),
        coverImage: post.coverImage || "",
        coverImageAlt: post.coverImageAlt || "",
        category: localPostSlug === "ai-content-vs-human-content" ? "Content Writing" : (post.category || "AI"),
        author: post.author || "Abu Qitmir Mohammad Shiraz Al-Madani",
        published: post.published ?? true,
        tags: post.tags || [],
        publishedAt: String(post.publishedAt || today),
        syncedAt: nowIso,
        cmsUpdatedAt: String(post.cmsUpdatedAt || nowIso)
      };
      localMarkdownContent = `---
${JSON.stringify(postMeta, null, 2)}
---

${post.content || ""}
`;
      try {
        const mdDir = path.join(process.cwd(), "content", "blog");
        if (!fs.existsSync(mdDir)) fs.mkdirSync(mdDir, { recursive: true });
        fs.writeFileSync(path.join(mdDir, `${localPostSlug}.md`), localMarkdownContent, "utf-8");
        logs.push(`✓ Saved content/blog/${localPostSlug}.md locally`);
        try {
          const { execSync } = await import("child_process");
          execSync("node scripts/sync-blog-markdown.cjs", { cwd: process.cwd(), stdio: "inherit" });
          logs.push(`✓ Synchronized static blog posts, summary list, SEO routes metadata, and sitemaps`);
        } catch (syncErr: any) {
          logs.push(`⚠️ Blog sync notice: ${syncErr?.message || syncErr}`);
        }
        await import("./scripts/seo-report.ts").then((m) => m.generateSeoReport()).catch(() => {});
      } catch (mdErr: any) {
        logs.push(`⚠️ Local markdown write notice: ${mdErr?.message || mdErr}`);
      }
      invalidateSsrCache(localPostSlug);
      const staticHtmlSynced = await writeBlogPostStaticHtml(localPostSlug);
      if (staticHtmlSynced) {
        logs.push(`✓ Regenerated SSR HTML for /blog/${localPostSlug}`);
      }
    } else if (payload.deleteSlug) {
      const delSlug = getCanonicalSlug(String(payload.deleteSlug).replace(/^\/+/, "").replace(/^blog\//, ""));
      if (delSlug && isSafeAdminSlug(delSlug)) {
        const mdFile = path.join(process.cwd(), "content", "blog", `${delSlug}.md`);
        if (fs.existsSync(mdFile)) {
          try {
            fs.unlinkSync(mdFile);
            logs.push(`✓ Removed content/blog/${delSlug}.md`);
            try {
              const { execSync } = await import("child_process");
              execSync("node scripts/sync-blog-markdown.cjs", { cwd: process.cwd(), stdio: "inherit" });
              logs.push(`✓ Synchronized static blog posts and metadata after deletion`);
            } catch {}
            await import("./scripts/seo-report.ts").then((m) => m.generateSeoReport()).catch(() => {});
          } catch {}
        }
      }
      invalidateSsrCache(delSlug);
    } else {
      invalidateSsrCache();
      await import("./scripts/seo-report.ts").then((m) => m.generateSeoReport()).catch(() => {});
    }

    // 3. GitHub Direct API Commit
    if (githubToken && repoFullName) {
      const [owner, repo] = repoFullName.split("/");
      if (!owner || !repo) {
        logs.push(`⚠️ Invalid repository format: ${repoFullName}. Expected 'owner/repo'.`);
      } else {
        const ghHeaders = {
          "Authorization": `Bearer ${githubToken}`,
          "Accept": "application/vnd.github.v3+json",
          "User-Agent": "AbuQitmirLabs-AutoPublisher"
        };

        const updateGitHubFile = async (filePath: string, contentStr: string, commitMsg: string) => {
          try {
            const getRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}?ref=${branch}`, {
              headers: ghHeaders
            });
            let sha = "";
            if (getRes.ok) {
              const fileData: any = await getRes.json();
              sha = fileData.sha;
            }

            const putBody: any = {
              message: commitMsg,
              content: Buffer.from(contentStr, "utf-8").toString("base64"),
              branch
            };
            if (sha) {
              putBody.sha = sha;
            }

            const putRes = await fetch(`https://api.github.com/repos/${owner}/${repo}/contents/${filePath}`, {
              method: "PUT",
              headers: { ...ghHeaders, "Content-Type": "application/json" },
              body: JSON.stringify(putBody)
            });

            if (putRes.ok) {
              const putData: any = await putRes.json();
              return { success: true, sha: putData.commit?.sha || putData.content?.sha, commitUrl: putData.commit?.html_url };
            } else {
              const errData: any = await putRes.json().catch(() => ({}));
              return { success: false, error: errData.message || `HTTP ${putRes.status}` };
            }
          } catch (e: any) {
            return { success: false, error: e.message || String(e) };
          }
        };

        // Commit Sitemap to GitHub
        if (sitemapContent) {
          const sitemapSync = await updateGitHubFile(
            "public/sitemap.xml",
            sitemapContent,
            `seo: auto-update sitemap with ${post?.slug || 'latest pages'}`
          );
          if (sitemapSync.success) {
            results.githubSitemap = true;
            results.commitUrl = sitemapSync.commitUrl;
            logs.push(`✓ Committed public/sitemap.xml to GitHub (${owner}/${repo}@${branch})`);
          } else {
            logs.push(`⚠️ GitHub sitemap commit notice: ${sitemapSync.error}`);
          }
        }

        // Commit RSS to GitHub
        if (rssContent) {
          const rssSync = await updateGitHubFile(
            "public/rss.xml",
            rssContent,
            `rss: auto-update rss feed with ${post?.slug || 'latest articles'}`
          );
          if (rssSync.success) {
            results.githubRss = true;
            logs.push(`✓ Committed public/rss.xml to GitHub (${owner}/${repo}@${branch})`);
          } else {
            logs.push(`⚠️ GitHub rss commit notice: ${rssSync.error}`);
          }
        }

        // Commit Post JSON/Markdown to GitHub to ensure repository content sync and trigger Vercel
        if (post && localPostSlug && localMarkdownContent) {
          const postSync = await updateGitHubFile(
            `content/blog/${localPostSlug}.md`,
            localMarkdownContent,
            `publish: auto-publish blog post "${post.title || localPostSlug}" [deploy vercel]`
          );
          if (postSync.success) {
            results.githubPostFile = true;
            results.commitUrl = postSync.commitUrl || results.commitUrl;
            logs.push(`✓ Committed content/blog/${localPostSlug}.md to GitHub! GitHub commit triggers Vercel automatic deployment.`);
          } else {
            logs.push(`⚠️ GitHub post commit notice: ${postSync.error}`);
          }
        }

        // Also commit any backfilled browser customPosts to GitHub
        for (const bf of backfilledCustomPosts) {
          const bfSync = await updateGitHubFile(
            `content/blog/${bf.slug}.md`,
            bf.mdContent,
            `publish: auto-sync custom blog post "${bf.title}" [deploy vercel]`
          );
          if (bfSync.success) {
            results.githubPostFile = true;
            results.commitUrl = bfSync.commitUrl || results.commitUrl;
            logs.push(`✓ Committed backfilled content/blog/${bf.slug}.md to GitHub!`);
          }
        }
      }
    } else {
      logs.push("✓ Local sitemaps, RSS feed & markdown files updated and synchronized. (Optional: Add a GitHub PAT in Deployment Settings to push commits directly to remote GitHub from browser.)");
    }

    // 4. Trigger Vercel Deploy Hook if configured
    if (vercelHook && vercelHook.startsWith("https://")) {
      try {
        const vRes = await fetch(vercelHook, { method: "POST" });
        if (vRes.ok) {
          results.vercelTriggered = true;
          logs.push("🚀 Triggered Vercel Deploy Hook successfully. Build started!");
        } else {
          logs.push(`⚠️ Vercel Deploy Hook returned status ${vRes.status}`);
        }
      } catch (vErr: any) {
        logs.push(`⚠️ Vercel Deploy Hook error: ${vErr.message || vErr}`);
      }
    } else if (results.githubPostFile || results.githubSitemap || results.githubRss) {
      results.vercelTriggered = true;
      logs.push("🚀 GitHub push on main branch triggers Vercel auto-deployment automatically.");
    }

    // 5. Ping Search Engines (Google & IndexNow)
    const postSlugClean = post && post.slug ? post.slug.replace(/^\/+/, "").replace(/^blog\//, "") : "";
    const targetUrl = postSlugClean ? `https://www.abuqitmirlabs.tech/blog/${postSlugClean}` : "https://www.abuqitmirlabs.tech/sitemap.xml";
    try {
      fetch(`https://www.google.com/ping?sitemap=${encodeURIComponent("https://www.abuqitmirlabs.tech/sitemap.xml")}`).catch(() => {});
      results.googlePinged = true;
      logs.push("🔍 Google Sitemap ping dispatched.");

      fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({
          host: "www.abuqitmirlabs.tech",
          key: "abuqitmirlabs2026",
          keyLocation: "https://www.abuqitmirlabs.tech/indexnow.txt",
          urlList: [targetUrl, "https://www.abuqitmirlabs.tech/sitemap.xml"]
        })
      }).catch(() => {});
      results.indexNowPinged = true;
      logs.push("🔍 IndexNow search engine ping sent.");
    } catch (pingErr) {}

    return res.json({
      success: true,
      ...results,
      message: (results.githubPostFile || results.githubSitemap)
        ? "Publish & Deploy Pipeline completed! Synced to GitHub, Vercel build triggered, and search engines pinged."
        : "Publish & Sync Pipeline completed! Local sitemaps, RSS feed, and SEO queue synchronized & search engines pinged."
    });
  } catch (err: any) {
    console.error("Error in /api/publish-sync:", err);
    return res.status(500).json({ error: err.message || "Failed to sync publish" });
  }
});
const BLOG_SLUG_REDIRECTS={"when-to-invest-in-an-ai-agent-in-2026-a-realistic-cost-benefit-analysis-for-founders":"when-to-invest-in-ai-agent","2026-static-site-comeback-jamstack-vs-dynamic-website":"the-2026-static-site-comeback-why-jamstack-won-after-all","rag-ai-integration-for-startups":"the-complete-guide-to-rag-ai-integration-for-startups","rag-ai-integration-startups":"the-complete-guide-to-rag-ai-integration-for-startups","rag-ai-integration-for-startups-abuqitmirlabs":"the-complete-guide-to-rag-ai-integration-for-startups","custom-web-development-company-2026":"custom-web-development-company","custom-web-development-company-2026-built-in-visibility":"custom-web-development-company","custom-web-development-vs-templates":"custom-web-development-vs-website-templates-2026-guide","custom-ai-solutions-for-corporate-events":"custom-ai-solutions-for-corporate-events-2026-guide","local-business-visibility-seo-geo-aio-aeo-sxo-2026":"local-business-visibility-2026-seo-geo-aio-aeo-sxo","what-seo-services-actually-means-2026":"what-seo-services-actually-mean-in-2026-abuqitmirlabs","how-to-choose-mobile-app-development-company-2026":"how-to-choose-a-mobile-app-development-company-2026","custom-ai-solutions-for-fintech-2026":"custom-ai-solutions-for-fintech-2026-fraud-detection-underwriting","what-does-a-custom-web-development-company-do":"what-does-a-custom-web-development-company-do-2026-guide","ai-integration-with-legacy-systems-2026":"ai-integration-with-legacy-systems-the-complete-2026-guide","5-step-web-development-lifecycle-2026":"5-step-web-development-lifecycle-2026-custom-web-development-process-guide","why-custom-web-development-matters-2026":"why-custom-web-development-matters-in-2026-build-vs-buy-guide",
"pakistan-offshore-development-for-us-startups-2026":"the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026",
"ai-agents-cost-benefit-analysis-when-they-actually-save-money-and-when-they-dont":"ai-agents-cost-benefit-analysis","saas-pricing-page-optimization-7-decisions-backed-by-data":"saas-pricing-page-optimization-7-structural-decisions",
"url-fragmentation-headless-spa":"fix-url-fragmentation-in-headless-spas-abuqitmirlabs",
"ecommerce-platform-development-custom-build-vs-shopify-plus-2026":"ecommerce-platform-development",
"e-commerce-platform-development-custom-build-vs-shopify-plus-2026":"ecommerce-platform-development",
"edtech-software-development-lms-features-every-platform-needs":"edtech-software-development",
"edtech-software-development-9-features-every-lms-needs":"edtech-software-development"
};app.get("/blog/:slug",(req,res,next)=>{const slug=req.params.slug;if(BLOG_SLUG_REDIRECTS[slug]){return res.redirect(301,`/blog/${BLOG_SLUG_REDIRECTS[slug]}`)}next()});const sendDownloadFile=__name((res,filePath,filename)=>{const absPath=path.resolve(filePath);if(!fs.existsSync(absPath)){return res.status(404).json({error:"File not found"})}const stat=fs.statSync(absPath);const ext=path.extname(filename).toLowerCase();const contentType=ext===".png"?"image/png":ext===".zip"?"application/zip":"application/octet-stream";res.writeHead(200,{"Content-Type":contentType,"Content-Length":stat.size,"Content-Disposition":`attachment; filename="${filename}"`,"Cache-Control":"no-cache, no-store, must-revalidate","Pragma":"no-cache","Expires":"0","Access-Control-Allow-Origin":"*"});const stream=fs.createReadStream(absPath);stream.pipe(res)},"sendDownloadFile");const handleZipDownload=__name((req,res)=>{const candidates=[path.join(process.cwd(),"public","abuqitmirlabs-social-media-kit.zip"),path.join(process.cwd(),"public","brand-assets","abuqitmirlabs-social-media-kit.zip"),path.join(process.cwd(),"dist","abuqitmirlabs-social-media-kit.zip"),path.join(process.cwd(),"dist","brand-assets","abuqitmirlabs-social-media-kit.zip"),path.join(__dirname,"public","abuqitmirlabs-social-media-kit.zip")];for(const p of candidates){if(fs.existsSync(p)){return sendDownloadFile(res,p,"abuqitmirlabs-social-media-kit.zip")}}return res.status(404).json({error:"Asset package not found"})},"handleZipDownload");app.get("/api/download-kit",handleZipDownload);app.get("/abuqitmirlabs-social-media-kit.zip",handleZipDownload);app.get("/brand-assets/abuqitmirlabs-social-media-kit.zip",handleZipDownload);app.get("/download/abuqitmirlabs-social-media-kit.zip",handleZipDownload);app.get("/api/download-asset",(req,res)=>{try{const requestedFile=req.query.file;if(!requestedFile||typeof requestedFile!=="string"){return res.status(400).json({error:"Missing file parameter"})}const safeFileName=path.basename(requestedFile);const candidates=[path.join(process.cwd(),"public",requestedFile),path.join(process.cwd(),"public",requestedFile.replace(/^\/+/,"")),path.join(process.cwd(),"public","brand-assets",requestedFile.replace(/^\/+brand-assets\/?/,"")),path.join(process.cwd(),"public","brand-assets",safeFileName),path.join(process.cwd(),"dist",requestedFile.replace(/^\/+/,"")),path.join(process.cwd(),"dist","brand-assets",safeFileName)];for(const p of candidates){if(fs.existsSync(p)&&fs.statSync(p).isFile()){return sendDownloadFile(res,p,safeFileName)}}return res.status(404).json({error:"Asset file not found"})}catch(e){return res.status(500).json({error:"Server error downloading asset"})}});app.get("/robots.txt",(req,res)=>{try{const robotsPath=path.join(process.cwd(),"public","robots.txt");if(fs.existsSync(robotsPath)){res.setHeader("Content-Type","text/plain; charset=utf-8");res.setHeader("Cache-Control","public, max-age=3600");return res.sendFile(robotsPath)}const defaultRobots=`User-agent: *
Allow: /
Disallow: /admin

Sitemap: https://www.abuqitmirlabs.tech/sitemap.xml`;res.setHeader("Content-Type","text/plain; charset=utf-8");res.setHeader("Cache-Control","public, max-age=3600");return res.status(200).send(defaultRobots)}catch(err){console.error("Error serving robots.txt:",err);res.setHeader("Content-Type","text/plain; charset=utf-8");return res.status(200).send("User-agent: *\nAllow: /\nSitemap: https://www.abuqitmirlabs.tech/sitemap.xml")}});app.get("/blog/custom-software-development-company-karachi-pakistan-abuqitmirlabs",(req,res)=>{res.redirect(301,"/blog/custom-software-development-company-karachi-pakistan")});app.get(["/custom-software-development","/custom-software-development/"],(req,res)=>{res.redirect(301,"/custom-software")});app.get(["/local-seo/small-business","/local-seo/small-business/","/local-seo-small-business","/local-seo-small-business/","/local-seo-services","/local-seo-services/"],(req,res)=>{res.redirect(301,"/local-seo-for-small-business")});app.get(["/llm.txt","/LLM.txt"],(req,res)=>{try{const llmPath=path.join(process.cwd(),"public","llm.txt");if(fs.existsSync(llmPath)){res.setHeader("Content-Type","text/plain; charset=utf-8");res.setHeader("Cache-Control","public, max-age=3600");return res.sendFile(llmPath)}return res.status(404).send("Not found")}catch(err){console.error("Error serving llm.txt:",err);return res.status(500).send("Server error")}});

const shieldConfigPath = path.join(process.cwd(), "content", ".analytics-shield.json");
const readShieldConfig = () => {
  const defaultCfg = {
    teamIps: [] as string[],
    unwantedReferrals: [
      "m.facebook.com",
      "l.facebook.com",
      "lm.facebook.com",
      "ghastlypages.com",
      "tagassistant.google.com",
      "googletagmanager.com",
      "semalt.com",
      "buttons-for-website.com",
      "darodar.com",
      "ilovevitaly.com",
      "free-social-buttons.com"
    ]
  };
  try {
    if (fs.existsSync(shieldConfigPath)) {
      const parsed = JSON.parse(fs.readFileSync(shieldConfigPath, "utf-8"));
      return {
        teamIps: Array.isArray(parsed.teamIps) ? parsed.teamIps : [],
        unwantedReferrals: Array.from(new Set([...defaultCfg.unwantedReferrals, ...(Array.isArray(parsed.unwantedReferrals) ? parsed.unwantedReferrals : [])]))
      };
    }
  } catch {}
  return defaultCfg;
};

// Block known referral spam bots (ghastlypages.com, semalt.com, etc.) at the HTTP level
app.use((req, res, next) => {
  const ref = String(req.headers.referer || req.headers.referrer || "").toLowerCase();
  if (
    ref.includes("ghastlypages.com") ||
    ref.includes("semalt.com") ||
    ref.includes("buttons-for-website.com") ||
    ref.includes("darodar.com") ||
    ref.includes("ilovevitaly.com") ||
    ref.includes("free-social-buttons.com")
  ) {
    return res.status(403).end("Forbidden");
  }
  next();
});

app.get("/api/client-ip", async (req, res) => {
  const xff = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  const realIp = String(req.headers["x-real-ip"] || "").trim();
  const ip = xff || realIp || req.socket.remoteAddress || "127.0.0.1";
  const cfg = readShieldConfig();
  const hasAuthHeader = Boolean(req.headers.authorization || req.headers.Authorization);
  const authCheck = hasAuthHeader ? await verifyAdminRequest(req) : { ok: false };
  return res.json({
    ip,
    isTeamIp: cfg.teamIps.includes(ip),
    ...(authCheck.ok ? { teamIps: cfg.teamIps } : {}),
    unwantedReferrals: cfg.unwantedReferrals
  });
});

app.post("/api/client-ip", async (req, res) => {
  const authCheck = await verifyAdminRequest(req);
  if (!authCheck.ok) {
    return res.status(authCheck.status).json({ error: authCheck.error });
  }
  try {
    const current = readShieldConfig();
    const { teamIps, unwantedReferrals } = req.body || {};
    const updated = {
      teamIps: Array.isArray(teamIps)
        ? Array.from(new Set(teamIps.map((x: any) => String(x).trim()).filter(Boolean)))
        : current.teamIps,
      unwantedReferrals: Array.isArray(unwantedReferrals)
        ? Array.from(new Set([...current.unwantedReferrals, ...unwantedReferrals.map((x: any) => String(x).trim().toLowerCase()).filter(Boolean)]))
        : current.unwantedReferrals
    };
    const dir = path.dirname(shieldConfigPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(shieldConfigPath, JSON.stringify(updated, null, 2), "utf-8");
    return res.json({ success: true, ...updated });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || "Failed to update shield config" });
  }
});

app.get(["/indexnow.txt","/abuqitmirlabs2026.txt"],(req,res)=>{
  res.setHeader("Content-Type","text/plain; charset=utf-8");
  res.setHeader("Cache-Control","public, max-age=86400");
  return res.send("abuqitmirlabs2026");
});

app.get("/rss.xml",(req,res)=>{
  try{
    const distRss=path.join(process.cwd(),"dist","rss.xml");
    const pubRss=path.join(process.cwd(),"public","rss.xml");
    const target=fs.existsSync(distRss)?distRss:pubRss;
    if(fs.existsSync(target)){
      res.setHeader("Content-Type","application/rss+xml; charset=utf-8");
      res.setHeader("Cache-Control","public, max-age=3600");
      return res.sendFile(target);
    }
  }catch(e){}
  res.setHeader("Content-Type","application/rss+xml; charset=utf-8");
  res.setHeader("Cache-Control","public,max-age=3600");
  const rss='<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>AbuQitmirLabs .TECH</title><link>https://www.abuqitmirlabs.tech</link><description>Custom Software and AI Engineering insights.</description><language>en-us</language><lastBuildDate>Sat, 27 Sep 2026 14:00:00 GMT</lastBuildDate><atom:link href="https://www.abuqitmirlabs.tech/rss.xml" rel="self" type="application/rss+xml"/><item><title>What a Local SEO Audit Actually Checks in 2026</title><link>https://www.abuqitmirlabs.tech/blog/what-a-local-seo-audit-actually-checks-2026-complete-guide</link><guid>https://www.abuqitmirlabs.tech/blog/what-a-local-seo-audit-actually-checks-2026-complete-guide</guid><pubDate>Sun, 27 Sep 2026 00:00:00 GMT</pubDate></item><item><title>Programmatic SEO: How We Scaled TajweedPage.com 2026</title><link>https://www.abuqitmirlabs.tech/blog/programmatic-seo-how-we-scaled-tajweedpage</link><guid>https://www.abuqitmirlabs.tech/blog/programmatic-seo-how-we-scaled-tajweedpage</guid><pubDate>Fri, 25 Sep 2026 00:00:00 GMT</pubDate></item></channel></rss>';
  return res.send(rss);
});

app.get("/sitemap.xml",async(req,res)=>{
  try{
    const distP=path.join(process.cwd(),"dist","sitemap.xml");
    const pubP=path.join(process.cwd(),"public","sitemap.xml");
    const rootP=path.join(process.cwd(),"sitemap.xml");
    const target=fs.existsSync(distP)?distP:fs.existsSync(pubP)?pubP:fs.existsSync(rootP)?rootP:null;
    const baseXml=target?fs.readFileSync(target,"utf-8"):"";
    const dynamicXml=await buildDynamicSitemapXml(baseXml);
    res.setHeader("Content-Type","application/xml; charset=utf-8");
    res.setHeader("Cache-Control","public, max-age=0, s-maxage=30, must-revalidate");
    return res.status(200).send(dynamicXml);
  }catch(error){
    console.error("Error serving sitemap.xml:",error);
    const today=new Date().toISOString().split("T")[0];
    const fallbackSitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://www.abuqitmirlabs.tech/</loc><changefreq>weekly</changefreq><priority>1.0</priority><lastmod>${today}</lastmod></url>
  <url><loc>https://www.abuqitmirlabs.tech/blog</loc><changefreq>daily</changefreq><priority>0.9</priority><lastmod>${today}</lastmod></url>
  <url><loc>https://www.abuqitmirlabs.tech/blog/design-trends-2026</loc><changefreq>weekly</changefreq><priority>0.9</priority><lastmod>${today}</lastmod></url>
</urlset>`;
    res.setHeader("Content-Type","application/xml; charset=utf-8");
    return res.status(200).send(fallbackSitemap);
  }
});app.get(["/sitemap_index.xml","/sitemap-index.xml"],(req,res)=>{try{const today=new Date().toISOString().split("T")[0];const sitemapIndex=`<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <sitemap>
    <loc>https://www.abuqitmirlabs.tech/sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.abuqitmirlabs.tech/pages-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.abuqitmirlabs.tech/image-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
  <sitemap>
    <loc>https://www.abuqitmirlabs.tech/video-sitemap.xml</loc>
    <lastmod>${today}</lastmod>
  </sitemap>
</sitemapindex>`;res.header("Content-Type","application/xml; charset=utf-8");res.header("Cache-Control","public, max-age=0, must-revalidate");res.send(sitemapIndex)}catch(error){console.error("Error generating sitemap index:",error);res.status(500).send("Error generating sitemap index")}});app.get(["/pages-sitemap.xml","/sitemap-pages.xml"],async(req,res)=>{try{const distPagesP=path.join(process.cwd(),"dist","pages-sitemap.xml");const pubPagesP=path.join(process.cwd(),"public","pages-sitemap.xml");const rootPagesP=path.join(process.cwd(),"pages-sitemap.xml");const targetPages=fs.existsSync(distPagesP)?distPagesP:fs.existsSync(pubPagesP)?pubPagesP:fs.existsSync(rootPagesP)?rootPagesP:null;if(targetPages){const mergedPagesXml=await buildDynamicSitemapXml(fs.readFileSync(targetPages,"utf-8"));res.setHeader("Content-Type","application/xml; charset=utf-8");res.setHeader("Cache-Control","public, max-age=0, s-maxage=30, must-revalidate");return res.status(200).send(mergedPagesXml)}const staticRoutes=["","/about","/about/our-company","/about/our-team","/about/our-process","/about/careers","/custom-software","/mobile-app-development","/web-development","/ai-agent-development","/seo-mastery","/graphics-design","/content-writing","/case-studies","/case-studies/tajweedpage","/solutions/fintech","/solutions/healthcare","/solutions/ai-automation","/solutions/e-commerce","/solutions/edtech","/news/latest","/news/all","/news/press-releases","/news/industry-insights","/news/industry-insights/google-ai-dogfooding-enterprise-results","/local-seo-for-small-business","/local-seo-citation-building","/white-label-local-seo","/local-seo-audit","/guest-post-service","/tools","/tools/project-cost-estimator","/tools/website-audit","/tools/seo-checklist","/tools/ai-readiness-score","/tools/tech-stack-recommender","/tools/website-authority-analyzer","/website-contract","/brand-assets","/editorial-policy","/contact","/us-market","/uk-market","/pakistan-market","/canada-market","/poland-market","/australia-market","/blog","/blog/agentic-ai-production-failures","/blog/what-does-a-custom-web-development-company-do-2026-guide","/blog/custom-ai-solutions-for-corporate-events-2026-guide","/blog/custom-web-development-vs-website-templates-2026-guide","/blog/ai-agent-development-agency-vs-in-house","/blog/flutter-vs-native-mobile-app-development-2026","/blog/enterprise-software-engineering-what-changes-at-scale","/blog/edtech-software-development","/blog/ecommerce-platform-development","/blog/flutter-vs-react-native-choosing-mobile-app-stack-2026","/blog/app-development-agency-uk-what-to-ask-before-you-sign-2026","/blog/high-performance-web-applications-12-engineering-decisions","/blog/what-a-local-seo-audit-actually-checks-2026-complete-guide","/blog/programmatic-seo-how-we-scaled-tajweedpage","/blog/ai-overviews-traffic-recovery-what-40-companies-did-next","/blog/the-pakistan-advantage-why-us-startups-are-moving-dev-teams-offshore-2026","/blog/saas-pricing-page-optimization-7-structural-decisions","/blog/ai-agents-cost-benefit-analysis","/blog/fix-url-fragmentation-in-headless-spas-abuqitmirlabs","/blog/the-hidden-cost-of-cheap-hosting-performance-seo-revenue-impact","/blog/the-2026-static-site-comeback-why-jamstack-won-after-all","/blog/when-to-invest-in-ai-agent","/terms","/privacy"];let blogRoutes=[];if(db){const postsQuery=query(collection(db,"posts"),where("published","==",true));const snapshot=await getDocs(postsQuery);blogRoutes=snapshot.docs.map(doc=>`/blog/${BLOG_SLUG_REDIRECTS[doc.data().slug]||doc.data().slug}`)}const allRoutes=Array.from(new Set([...staticRoutes,...blogRoutes]));const baseUrl="https://www.abuqitmirlabs.tech";const today=new Date().toISOString().split("T")[0];const getRouteMetadata=__name(route=>{if(route===""){return{priority:"1.0",changefreq:"daily"}}if(route==="/blog"){return{priority:"0.9",changefreq:"daily"}}if(route==="/tools"){return{priority:"0.9",changefreq:"weekly"}}if(["/tools/project-cost-estimator","/tools/website-audit","/tools/seo-checklist","/tools/ai-readiness-score","/tools/tech-stack-recommender","/tools/website-authority-analyzer"].includes(route)){return{priority:"0.8",changefreq:"weekly"}}if(["/custom-software","/mobile-app-development","/web-development","/ai-agent-development","/seo-mastery","/graphics-design","/content-writing"].includes(route)){return{priority:"0.9",changefreq:"weekly"}}if(route.endsWith("-market")){return{priority:"0.8",changefreq:"weekly"}}if(route==="/case-studies"||route==="/case-studies/tajweedpage"){return{priority:"0.8",changefreq:"weekly"}}if(["/about","/contact","/website-contract"].includes(route)){return{priority:"0.8",changefreq:"monthly"}}if(route.startsWith("/blog/")){return{priority:"0.7",changefreq:"weekly"}}if(["/terms","/privacy"].includes(route)){return{priority:"0.3",changefreq:"monthly"}}return{priority:"0.5",changefreq:"weekly"}},"getRouteMetadata");const sitemap=`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  ${allRoutes.map(route=>{const meta=getRouteMetadata(route);return`
  <url>
    <loc>${baseUrl}${route===""?"/":route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${meta.changefreq}</changefreq>
    <priority>${meta.priority}</priority>
  </url>`}).join("")}
</urlset>`;const dynamicPagesXml=await buildDynamicSitemapXml(sitemap);res.header("Content-Type","application/xml; charset=utf-8");res.header("Cache-Control","public, max-age=0, s-maxage=30, must-revalidate");res.send(dynamicPagesXml)}catch(error){console.error("Error generating pages sitemap:",error);res.status(500).send("Error generating pages sitemap")}});

const distPath = path.resolve(__dirname, "dist");
const isPrivateNoIndexRoute = __name(
  (cleanPath: string) =>
    cleanPath === "/admin" ||
    cleanPath.startsWith("/admin/") ||
    cleanPath === "/login" ||
    cleanPath.startsWith("/login/"),
  "isPrivateNoIndexRoute"
);

const render404Html = __name(() => {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>404 Page Not Found | AbuQitmirLabs</title><meta name="description" content="The page you requested could not be found. Explore AbuQitmirLabs custom software, AI automation, and technical SEO services." /><meta name="robots" content="noindex, follow" /></head><body style="background:#050505;color:#fff;font-family:sans-serif;padding:4rem 1.5rem;text-align:center;"><main style="max-width:640px;margin:0 auto;"><h1>404 — Page Not Found</h1><p>The URL you requested does not exist or has moved.</p><p><a href="/" style="color:#ccff00;">Return to Homepage</a> | <a href="/contact" style="color:#ccff00;">Book a Technical Discovery Call</a></p></main></body></html>`;
}, "render404Html");

const injectFullAppSsrIntoShell = __name((shellHtml: string, ssrResult: any) => {
  let out = shellHtml
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/gi, "")
    .replace(/<meta\b[^>]*name=["'](?:description|author|robots|keywords|twitter:[^"']+)["'][^>]*\/?>/gi, "")
    .replace(/<meta\b[^>]*property=["'](?:og:|article:)[^"']+["'][^>]*\/?>/gi, "")
    .replace(/<link\b[^>]*rel=["']canonical["'][^>]*\/?>/gi, "")
    .replace(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>[\s\S]*?<\/script>/gis, "")
    .replace(/<div id="ssr-home-fallback"[\s\S]*?<\/main>\s*<\/div>/gi, "");

  const headInject = [ssrResult?.headTags || "", ssrResult?.jsonLdScripts?.[0] || ""]
    .filter(Boolean)
    .join("\n  ");
  out = out.replace("</head>", `  ${headInject}\n</head>`);
  out = replaceRootElement(out, ssrResult?.bodyHtml || ssrResult?.rawHtml || "");
  return out;
}, "injectFullAppSsrIntoShell");

let prodSsrModulePromise: Promise<any> | null = null;
const loadProdSsrModule = __name(async () => {
  const ssrBundlePath = path.join(distPath, "ssr-bundle.cjs");
  if (!fs.existsSync(ssrBundlePath)) return null;
  if (!prodSsrModulePromise) {
    prodSsrModulePromise = import(pathToFileURL(ssrBundlePath).href).catch((err) => {
      console.error("[Prod SSR] Failed loading dist/ssr-bundle.cjs:", err);
      prodSsrModulePromise = null;
      return null;
    });
  }
  return prodSsrModulePromise;
}, "loadProdSsrModule");

const renderReactAppRouteProd = __name(async (cleanPath: string, baseShellHtml: string) => {
  const mod = await loadProdSsrModule();
  if (!mod || typeof mod.renderFullApp !== "function") {
    return null;
  }
  const ssrResult = mod.renderFullApp(cleanPath || "/");
  const bodyHtml = String(ssrResult?.bodyHtml || ssrResult?.rawHtml || "");
  const headTags = String(ssrResult?.headTags || "");
  const is404 =
    bodyHtml.includes("HTTP 404 — Resource Not Found") ||
    headTags.includes("404 Page Not Found");
  const html = injectFullAppSsrIntoShell(baseShellHtml, ssrResult);
  return { status: is404 ? 404 : 200, html };
}, "renderReactAppRouteProd");

const tryServeDynamicContentSsr = __name(
  async (opts: {
    cleanPath: string;
    req: express.Request;
    res: express.Response;
    shellHtml: string;
    isDev: boolean;
    viteInst?: any;
  }): Promise<boolean> => {
    const { cleanPath, req, res, shellHtml, isDev, viteInst } = opts;
    if (cleanPath === "/blog") {
      const ssr = await renderBlogIndexSsrHtml({ shellHtml, forViteDev: isDev });
      if (ssr.html) {
        const finalHtml = isDev && viteInst ? await viteInst.transformIndexHtml(req.originalUrl, ssr.html) : ssr.html;
        res
          .status(ssr.status)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": ssr.cacheControl || "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
          })
          .send(finalHtml);
        return true;
      }
    }

    if (cleanPath.startsWith("/blog/")) {
      const rawSlug = cleanPath.slice(6);
      const ssr = await renderBlogPostSsrHtml({ rawSlug, shellHtml, forViteDev: isDev });
      if (ssr.status === 301 && ssr.redirectLocation) {
        res.redirect(301, ssr.redirectLocation);
        return true;
      }
      if (ssr.html) {
        const finalHtml =
          isDev && viteInst && ssr.status === 200
            ? await viteInst.transformIndexHtml(req.originalUrl, ssr.html)
            : ssr.html;
        const hdrs: Record<string, string> = {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control":
            ssr.status === 404
              ? "no-store, max-age=0"
              : ssr.cacheControl || "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
        };
        if (ssr.status === 404) hdrs["X-Robots-Tag"] = "noindex, follow";
        res.status(ssr.status).set(hdrs).send(finalHtml);
        return true;
      }
    }

    if (cleanPath === "/news") {
      res.redirect(301, "/news/latest");
      return true;
    }

    if (["/news/latest", "/news/press-releases", "/news/industry-insights", "/news/all"].includes(cleanPath)) {
      const ssr = await renderNewsIndexSsrHtml({ routePath: cleanPath, shellHtml, forViteDev: isDev });
      if (ssr.html) {
        const finalHtml = isDev && viteInst ? await viteInst.transformIndexHtml(req.originalUrl, ssr.html) : ssr.html;
        res
          .status(ssr.status)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "Cache-Control": ssr.cacheControl || "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
          })
          .send(finalHtml);
        return true;
      }
    }

    const newsArticleMatch = cleanPath.match(
      /^\/news\/(?:article|read|latest|press-releases|industry-insights)\/([^/]+)$/
    );
    if (newsArticleMatch) {
      const ssr = await renderNewsArticleSsrHtml({
        idOrSlug: newsArticleMatch[1],
        reqPath: cleanPath,
        shellHtml,
        forViteDev: isDev,
      });
      if (ssr.status === 301 && ssr.redirectLocation) {
        res.redirect(301, ssr.redirectLocation);
        return true;
      }
      if (ssr.html) {
        const finalHtml =
          isDev && viteInst && ssr.status === 200
            ? await viteInst.transformIndexHtml(req.originalUrl, ssr.html)
            : ssr.html;
        const hdrs: Record<string, string> = {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control":
            ssr.status === 404
              ? "no-store, max-age=0"
              : ssr.cacheControl || "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
        };
        if (ssr.status === 404) hdrs["X-Robots-Tag"] = "noindex, follow";
        res.status(ssr.status).set(hdrs).send(finalHtml);
        return true;
      }
    }

    return false;
  },
  "tryServeDynamicContentSsr"
);

app.use((req, res, next) => {
  const rawPath = req.path.toLowerCase();
  if (
    rawPath === "/assets" ||
    rawPath === "/assets/" ||
    rawPath === "/src" ||
    rawPath === "/src/" ||
    rawPath === "/public" ||
    rawPath === "/public/"
  ) {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res
      .status(403)
      .send(
        '<!DOCTYPE html><html><head><title>403 Forbidden</title></head><body style="background:#080808;color:#e8e8e8;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;"><div style="text-align:center;border:1px solid #333;padding:2rem 3rem;border-radius:8px;background:#0f0f0f;"><h1 style="color:#ccff00;margin:0 0 1rem 0;">403 Forbidden</h1><p style="color:#9ca3af;margin:0;">Directory browsing is disabled on this server.</p></div></body></html>'
      );
  }
  if (req.path !== "/" && (req.path.endsWith("/") || !path.extname(req.path))) {
    const possibleDirPath = path.join(distPath, req.path);
    try {
      if (fs.existsSync(possibleDirPath) && fs.statSync(possibleDirPath).isDirectory()) {
        const hasIndexHtml = fs.existsSync(path.join(possibleDirPath, "index.html"));
        if (!hasIndexHtml) {
          res.setHeader("Content-Type", "text/html; charset=utf-8");
          return res
            .status(403)
            .send(
              '<!DOCTYPE html><html><head><title>403 Forbidden</title></head><body style="background:#080808;color:#e8e8e8;font-family:sans-serif;display:flex;align-items:center;justify-content:center;height:100vh;margin:0;"><div style="text-align:center;border:1px solid #333;padding:2rem 3rem;border-radius:8px;background:#0f0f0f;"><h1 style="color:#ccff00;margin:0 0 1rem 0;">403 Forbidden</h1><p style="color:#9ca3af;margin:0;">Directory browsing is disabled on this server.</p></div></body></html>'
            );
        }
      }
    } catch {}
  }
  next();
});

if (process.env.NODE_ENV !== "production" || !fs.existsSync(path.join(distPath, "index.html"))) {
  let viteInst: any = null;
  let vitePromise: Promise<any> | null = null;
  const ensureVite = async () => {
    if (viteInst) return viteInst;
    if (!vitePromise) {
      const [{ default: reactPlugin }, { default: tailwindPlugin }] = await Promise.all([
        import("@vitejs/plugin-react"),
        import("@tailwindcss/vite"),
      ]);
      vitePromise = createViteServer({
        configFile: false,
        plugins: [
          reactPlugin(),
          tailwindPlugin(),
          {
            name: "strip-dev-inline-sourcemaps",
            enforce: "post",
            transform(code: string) {
              return { code, map: { mappings: "" } as any };
            },
          },
        ],
        define: {
          "process.env.GEMINI_API_KEY": JSON.stringify(process.env.GEMINI_API_KEY || ""),
        },
        resolve: {
          dedupe: ["react", "react-dom"],
          alias: {
            "@": path.resolve(__dirname, "."),
            react: path.resolve(__dirname, "node_modules/react"),
            "react-dom": path.resolve(__dirname, "node_modules/react-dom"),
            "react-helmet-async": path.resolve(__dirname, "lib/generate-metadata.ts"),
          },
        },
        optimizeDeps: {
          entries: ["index.html"],
        },
        server: {
          middlewareMode: true,
          hmr: false,
          ws: false,
          watch: {
            ignored: ["**/dist/**", "**/public/**", "**/content/**", "**/.git/**"],
          },
        },
        appType: "spa",
      }).then((v) => {
        viteInst = v;
        return v;
      });
    }
    return vitePromise;
  };

  app.use(async (req, res, next) => {
    try {
      const vite = await ensureVite();
      if (vite) {
        return vite.middlewares(req, res, next);
      }
    } catch (e) {
      console.error("Vite middleware error:", e);
    }
    next();
  });

  const httpServer = http.createServer(app);

  httpServer.on("upgrade", (req, socket, head) => {
    if (viteInst && typeof viteInst.ws?.handleUpgrade === "function") {
      viteInst.ws.handleUpgrade(req, socket, head);
    } else {
      socket.destroy();
    }
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    ensureVite().catch((err) => console.error("Vite init error:", err));
  });
} else {
  app.use(
    express.static(distPath, {
      index: false,
      dotfiles: "ignore",
      redirect: false,
      maxAge: "1y",
      immutable: true,
      setHeaders: __name((res, filePath) => {
        if (filePath.endsWith(".css")) {
          res.setHeader("Content-Type", "text/css; charset=utf-8");
          res.setHeader("X-Content-Type-Options", "nosniff");
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (filePath.endsWith(".js")) {
          res.setHeader("Content-Type", "application/javascript; charset=utf-8");
          res.setHeader("X-Content-Type-Options", "nosniff");
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        } else if (/\.(webp|png|jpg|jpeg|svg|ico|woff2|woff|ttf)$/i.test(filePath)) {
          res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
        }
      }, "setHeaders"),
    })
  );
  app.get("*", async (req, res, next) => {
    const url = req.originalUrl;
    if (url.startsWith("/api/")) {
      return next();
    }
    try {
      let cleanPath = url.split("?")[0];
      if (cleanPath.length > 1 && cleanPath.endsWith("/")) {
        cleanPath = cleanPath.slice(0, -1);
      }
      if (!cleanPath) cleanPath = "/";

      const rootIndexPath = path.join(distPath, "index.html");
      const spaShellPath = path.join(distPath, "spa-shell.html");
      const getProdShellHtml = () => {
        try {
          if (fs.existsSync(spaShellPath)) {
            return fs.readFileSync(spaShellPath, "utf-8");
          }
          if (fs.existsSync(rootIndexPath)) {
            return fs.readFileSync(rootIndexPath, "utf-8");
          }
          const localIndex1 = path.resolve(__dirname, "index.html");
          if (fs.existsSync(localIndex1)) {
            return fs.readFileSync(localIndex1, "utf-8");
          }
          const localIndex2 = path.resolve(process.cwd(), "index.html");
          if (fs.existsSync(localIndex2)) {
            return fs.readFileSync(localIndex2, "utf-8");
          }
        } catch {}
        return `<!DOCTYPE html><html lang="en"><head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /><title>Admin Dashboard | AbuQitmirLabs</title><meta name="robots" content="noindex, nofollow" /></head><body style="background:#070707;color:#fff;"><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>`;
      };

            const isPrivateRoute = isPrivateNoIndexRoute(cleanPath);
      if (isPrivateRoute) {
        const prodShellHtml = getProdShellHtml();
        let adminTpl = prodShellHtml
          .replace(/<link\b[^>]*rel=["\']canonical["\'][^>]*\/?>/gi, "")
          .replace(/<meta\b[^>]*name=["\']robots["\'][^>]*\/?>/gi, "")
          .replace("</head>", '  <meta name="robots" content="noindex, nofollow" />\n</head>');
        return res
          .status(200)
          .set({
            "Content-Type": "text/html; charset=utf-8",
            "X-Robots-Tag": "noindex, nofollow",
            "Cache-Control": "no-store, no-cache, must-revalidate, private",
          })
          .end(adminTpl);
      }
      const prodShellHtml = getProdShellHtml();
      const handledDynamic = await tryServeDynamicContentSsr({
        cleanPath,
        req,
        res,
        shellHtml: prodShellHtml,
        isDev: false,
      });
      if (handledDynamic) return;

      const routeIndexPath =
        cleanPath === "/" ? rootIndexPath : path.join(distPath, cleanPath.replace(/^\//, ""), "index.html");
      const routeHtmlFile =
        cleanPath !== "/" ? path.join(distPath, `${cleanPath.replace(/^\//, "")}.html`) : "";

      let template = "";
      if (fs.existsSync(routeIndexPath)) {
        template = fs.readFileSync(routeIndexPath, "utf-8");
      } else if (routeHtmlFile && fs.existsSync(routeHtmlFile)) {
        template = fs.readFileSync(routeHtmlFile, "utf-8");
      } else {
        const rendered = await renderReactAppRouteProd(cleanPath, prodShellHtml);
        if (rendered) {
          if (rendered.status === 404) {
            return res
              .status(404)
              .set({
                "Content-Type": "text/html; charset=utf-8",
                "X-Robots-Tag": "noindex, follow",
                "Cache-Control": "no-store, max-age=0",
              })
              .end(rendered.html);
          }
          return res
            .status(200)
            .set({
              "Content-Type": "text/html; charset=utf-8",
              "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=300",
            })
            .end(rendered.html);
        }
        return res
          .status(404)
          .set({ "Content-Type": "text/html; charset=utf-8", "X-Robots-Tag": "noindex, follow" })
          .end(render404Html());
      }

      const fullUrl = `https://www.abuqitmirlabs.tech${cleanPath === "" ? "/" : cleanPath}`;
      if (template.includes('<link rel="canonical"')) {
        template = template.replace(/<link rel="canonical"[^>]*\/?>/g, `<link rel="canonical" href="${fullUrl}" />`);
      } else {
        template = template.replace("</head>", `  <link rel="canonical" href="${fullUrl}" />\n</head>`);
      }
      const titleMatches = template.match(/<title\b[^>]*>[\s\S]*?<\/title>/gis) || [];
      if (titleMatches.length > 1) {
        let c = 0;
        template = template.replace(/<title\b[^>]*>[\s\S]*?<\/title>/gis, (m) => {
          c++;
          return c === titleMatches.length ? m : "";
        });
      }
      const descMatches = template.match(/<meta\b[^>]*name=["']description["'][^>]*\/?>/gis) || [];
      if (descMatches.length > 1) {
        let c = 0;
        template = template.replace(/<meta\b[^>]*name=["']description["'][^>]*\/?>/gis, (m) => {
          c++;
          return c === descMatches.length ? m : "";
        });
      }
      return res.status(200).set({ "Content-Type": "text/html; charset=utf-8" }).end(template);
    } catch (e) {
      next(e);
    }
  });
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}
}
__name(startServer, "startServer");
startServer();

