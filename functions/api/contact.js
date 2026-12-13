const TOPICS=["headspa","massage","stones","premium","reflex","naturo","duo","gift","company","advice","other"];
const TOPIC_NAMES=["Head Spa","Massages et modelages","Pierres chaudes","Rituels Premium","Réflexologie","Naturopathie","Bien-être à deux","Cartes cadeaux","Massages en entreprise","Je ne sais pas quel soin choisir","Autre demande"];
function validate(data){
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const fields={firstName:80,lastName:80,city:100,postcode:16,phone:40,email:254,topic:24,method:10,message:1200,website:200,token:2048,language:4};const clean={};
 for(const [k,max] of Object.entries(fields)){const v=data[k]??"";if(typeof v!=="string"||v.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v))return null;clean[k]=v.trim()}
 if(clean.website||!clean.firstName||!TOPICS.includes(clean.topic)||!["phone","email","either"].includes(clean.method)||!clean.token||!["fr","en","es","de","it","nl","ru","zh","ja"].includes(clean.language))return null;
 if(clean.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email))return null;
 if(clean.phone&&(!/^[+0-9().\s-]+$/.test(clean.phone)||clean.phone.replace(/\D/g,"").length<6||clean.phone.replace(/\D/g,"").length>20))return null;
 if(!clean.phone&&!clean.email||clean.method==="phone"&&!clean.phone||clean.method==="email"&&!clean.email)return null;
 return clean;
}
// Désactivé sur demande du propriétaire le 13 décembre 2026. Ne réactiver que sur demande explicite.
const CONTACT_FORM_OWNER_ENABLED=false;
function configured(env){return CONTACT_FORM_OWNER_ENABLED&&env.CONTACT_ENABLED==="true"&&/^[a-f0-9]{32}$/i.test(env.CONTACT_ACCOUNT_ID||"")&&!!env.CONTACT_EMAIL_TOKEN&&!!env.CONTACT_FROM&&!!env.CONTACT_TURNSTILE_SITE_KEY&&!!env.CONTACT_TURNSTILE_SECRET}
function json(value,status=200){return new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}})}
async function boundedJSON(request){const reader=request.body?.getReader();if(!reader)throw Error("body");const chunks=[];let total=0;try{while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>12000){await reader.cancel();throw Error("size")}chunks.push(value)}const bytes=new Uint8Array(total);let n=0;for(const c of chunks){bytes.set(c,n);n+=c.length}return JSON.parse(new TextDecoder("utf-8",{fatal:true}).decode(bytes))}finally{reader.releaseLock()}}
export async function onRequest({request,env}){
 const host=new URL(request.url).hostname;if(!["www.lecocon14.com","lecocon14.com"].includes(host))return json({enabled:false},404);
 if(request.method==="GET")return json(configured(env)?{enabled:true,siteKey:env.CONTACT_TURNSTILE_SITE_KEY}:{enabled:false});
 if(request.method!=="POST")return json({ok:false},405);
 if(!configured(env))return json({ok:false},503);
 if(request.headers.get("Origin")!==new URL(request.url).origin||!/^application\/json(?:\s*;|$)/i.test(request.headers.get("Content-Type")||""))return json({ok:false},403);
 let d;try{d=validate(await boundedJSON(request))}catch{return json({ok:false},400)}if(!d)return json({ok:false},400);
 try{const check=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:env.CONTACT_TURNSTILE_SECRET,response:d.token})});const verification=await check.json();if(!check.ok||!verification.success||verification.hostname!==host||verification.action!=="cocon_contact")return json({ok:false},400);
 const subject="Le Cocon : nouvelle demande de renseignements";
 const body=["Demande transmise depuis lecocon14.com","Prénom : "+d.firstName,"Nom : "+(d.lastName||"Non indiqué"),"Commune : "+(d.city||"Non indiquée"),"Code postal : "+(d.postcode||"Non indiqué"),"Téléphone : "+(d.phone||"Non indiqué"),"E-mail : "+(d.email||"Non indiqué"),"Sujet : "+TOPIC_NAMES[TOPICS.indexOf(d.topic)],"Contact préféré : "+({phone:"Téléphone",email:"E-mail",either:"Sans préférence"}[d.method]),"Langue : "+d.language,"Message : "+(d.message||"Aucun")].join("\n");
 const sent=await fetch("https://api.cloudflare.com/client/v4/accounts/"+env.CONTACT_ACCOUNT_ID+"/email/sending/send",{method:"POST",headers:{Authorization:"Bearer "+env.CONTACT_EMAIL_TOKEN,"Content-Type":"application/json"},body:JSON.stringify({to:"salon@lecocon14.com",from:env.CONTACT_FROM,subject,text:body})});const result=await sent.json();const accepted=[...(result.result?.delivered||[]),...(result.result?.queued||[])].some(a=>String(a).toLowerCase()==="salon@lecocon14.com");if(!sent.ok||!result.success||!accepted)return json({ok:false},502);return json({ok:true});
 }catch{return json({ok:false},502)}
}
