module.exports = function handler(req,res){
const country=String(req.headers["x-vercel-ip-country"]||"").toUpperCase();
const spanish=new Set(["PE","ES","MX","AR","BO","CL","CO","CR","CU","DO","EC","SV","GT","HN","NI","PA","PY","PR","UY","VE","GQ"]);
const preferred=String(req.headers["accept-language"]||"").split(",").map(x=>x.split(";")[0].trim().toLowerCase()).find(x=>/^(es|en)(-|$)/.test(x));
res.setHeader("Cache-Control","private, no-store");
res.status(200).json({language:preferred?preferred.slice(0,2):country?spanish.has(country)?"es":"en":"es"});
}