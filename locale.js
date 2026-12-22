(()=>{"use strict";
const lang=document.documentElement.lang==="en"?"en":"es";
const valid=v=>v==="es"||v==="en";
const cookie=n=>document.cookie.split(";").map(s=>s.trim()).find(s=>s.startsWith(n+"="))?.slice(n.length+1);
const set=(n,v,age=15552000)=>{document.cookie=n+"="+v+"; Path=/; Max-Age="+age+"; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")};
const read=(type,key)=>{try{return window[type].getItem(key)}catch{return null}};
const write=(type,key,value)=>{try{window[type].setItem(key,value)}catch{}};
// Cada página declara su equivalente en el otro idioma con <link rel="alternate">.
const target=v=>document.querySelector('link[hreflang="'+v+'"]').getAttribute("href")+location.hash;
const consentKey="cps_consent_v2";
const language=document.getElementById("language-menu");
for(const a of language.querySelectorAll("[data-language]"))a.addEventListener("click",e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();
 const v=a.dataset.language;write("localStorage","cps_language_preference",v);language.open=false;
 // El parámetro conserva la elección aunque el navegador bloquee el almacenamiento.
 if(v!==lang)location.assign(target(v).replace(/(#|$)/,"?lang="+v+"$1"));
});
document.addEventListener("click",e=>{if(!language.contains(e.target))language.open=false;});
language.addEventListener("keydown",e=>{if(e.key==="Escape"){language.open=false;language.querySelector("summary").focus();}});
const banner=document.getElementById("cookie-banner");
const accept=document.getElementById("cookie-accept"),reject=document.getElementById("cookie-reject");
const status=()=>cookie(consentKey)||read("sessionStorage",consentKey);
const decide=v=>{set(consentKey,v);write("sessionStorage",consentKey,v);window.dispatchEvent(new CustomEvent("cps:consent",{detail:{optional:v==="accepted"}}));banner.hidden=true;};
accept.addEventListener("click",()=>decide("accepted"));reject.addEventListener("click",()=>decide("rejected"));
document.getElementById("cookie-settings").addEventListener("click",()=>{banner.hidden=false;reject.focus();});
window.CPSConsent=Object.freeze({allowsOptional:()=>status()==="accepted"});
banner.hidden=["accepted","rejected"].includes(status());
(async()=>{
 const explicit=new URLSearchParams(location.search).get("lang");
 if(valid(explicit)){write("localStorage","cps_language_preference",explicit);if(explicit!==lang)location.replace(target(explicit));return}
 // Solo se redirige desde la portada en español; un enlace directo a otra página se respeta.
 if(lang==="en"||document.body.dataset.page!=="index")return;
 const saved=read("localStorage","cps_language_preference");
 if(valid(saved)){if(saved==="en")location.replace(target("en"));return}
 let v=(navigator.languages||[navigator.language]).map(x=>String(x).toLowerCase()).find(x=>/^(es|en)(-|$)/.test(x))?.slice(0,2);
 if(!v){try{const r=await fetch("/api/locale",{cache:"no-store",signal:AbortSignal.timeout(2500)});if(r.ok){const j=await r.json();if(valid(j.language))v=j.language}}catch{}}
 if(v==="en")location.replace(target("en"));
})();
})();
