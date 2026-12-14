(()=>{"use strict";
const lang=document.documentElement.lang==="en"?"en":"es";
const valid=v=>v==="es"||v==="en";
const cookie=n=>document.cookie.split(";").map(s=>s.trim()).find(s=>s.startsWith(n+"="))?.slice(n.length+1);
const set=(n,v,age=15552000)=>{document.cookie=n+"="+v+"; Path=/; Max-Age="+age+"; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")};
const read=(type,key)=>{try{return window[type].getItem(key)}catch{return null}};
const write=(type,key,value)=>{try{window[type].setItem(key,value)}catch{}};
const params=new URLSearchParams(location.search);
const target=v=>{const p=new URLSearchParams(location.search);p.set("lang",v);return "/"+(v==="en"?"en.html":"")+"?"+p.toString()+location.hash};
const consentKey="cps_consent_v2";
for(const k of ["cps_lang","cps_cookie_choice"])if(cookie(k)!==undefined)set(k,"",0);
const language=document.getElementById("language-menu");
if(language){
 for(const a of language.querySelectorAll("[data-language]")){
 const v=a.dataset.language;a.href=target(v);
 a.addEventListener("click",e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;e.preventDefault();write("localStorage","cps_language_preference",v);write("sessionStorage","cps_language_session",v);language.open=false;if(v!==lang)location.assign(target(v));});
 }
 document.addEventListener("click",e=>{if(!language.contains(e.target))language.open=false;});
 language.addEventListener("keydown",e=>{if(e.key==="Escape"){language.open=false;language.querySelector("summary").focus();}});
}
const banner=document.getElementById("cookie-banner"),prefs=document.getElementById("cookie-settings");
const accept=document.getElementById("cookie-accept"),reject=document.getElementById("cookie-reject");
const status=()=>cookie(consentKey)||read("sessionStorage",consentKey);
const close=()=>{banner.hidden=true;document.body.classList.remove("consent-visible")};
const show=(focus=false)=>{banner.hidden=false;document.body.classList.add("consent-visible");if(focus)reject.focus()};
const decide=v=>{set(consentKey,v);write("sessionStorage",consentKey,v);window.dispatchEvent(new CustomEvent("cps:consent",{detail:{optional:v==="accepted"}}));close();};
accept.addEventListener("click",()=>decide("accepted"));reject.addEventListener("click",()=>decide("rejected"));
prefs.addEventListener("click",()=>show(true));
window.CPSConsent=Object.freeze({allowsOptional:()=>status()==="accepted"});
if(!["accepted","rejected"].includes(status()))show();else close();
async function resolve(){const explicit=params.get("lang");if(valid(explicit)){write("sessionStorage","cps_language_session",explicit);if(explicit!==lang)location.replace(target(explicit));return}
if(lang==="en")return;
const saved=read("localStorage","cps_language_preference")||read("sessionStorage","cps_language_session");if(valid(saved)){if(saved!==lang)location.replace(target(saved));return}
let v=(navigator.languages||[navigator.language]).map(x=>String(x).toLowerCase()).find(x=>/^(es|en)(-|$)/.test(x))?.slice(0,2);
if(!v){try{const ctl=new AbortController();const timer=setTimeout(()=>ctl.abort(),2500);try{const r=await fetch("/api/locale",{cache:"no-store",signal:ctl.signal});if(r.ok){const j=await r.json();if(valid(j.language))v=j.language}}finally{clearTimeout(timer)}}catch{}}
v=v||"es";write("sessionStorage","cps_language_session",v);if(v!==lang)location.replace(target(v));
}resolve();
})();
;(()=>{const foot=document.querySelector("footer");if(!foot)return;const legal=[...foot.querySelectorAll("h3")].find(x=>/información legal|legal information|^legal$/i.test(x.textContent));if(!legal)return;const en=document.documentElement.lang==="en";const a=document.createElement("a");a.href="libro-reclamaciones.html"+(en?"?lang=en":"");a.textContent=en?"Complaints Book":"Libro de Reclamaciones";a.style.cssText="display:block;width:fit-content;border:1px solid currentColor;border-radius:8px;padding:8px 12px;margin:6px 0;font-weight:700";legal.after(a)})();
