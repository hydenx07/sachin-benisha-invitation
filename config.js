const hall=["St. Barbara’s Community Hall","புனித பார்பரா சமுதாயக் கூடம்"]
const church=["St. Barbara’s Church","புனித பார்பரா ஆலயம்"]
export const wedding={
  site:globalThis.process?.env?.SITE_URL || (globalThis.process?.env?.VERCEL_PROJECT_PRODUCTION_URL ? "https://"+globalThis.process.env.VERCEL_PROJECT_PRODUCTION_URL : "https://ricky-benisha-050227.sachindally04.chatgpt.site"),
  whatsapp:"", // International digits only. Empty opens WhatsApp's recipient picker.
  waBase:"https://wa.me/",
  maps:"https://www.google.com/maps/dir/?api=1&destination=",
  place:["Ramanthurai","இராமன்துறை"],
  zone:"Asia/Kolkata",
  couple:[["Ricky Sachin","ரிக்கி சச்சின்"],["Benisha","பெனிஷா"]],
  parents:[["Mr. Victor Sasi & Mrs. Mary Dally","திரு. விக்டர் சசி மற்றும் திருமதி. மேரி டாலி"],["Mr. Pelkees & Mrs. Densley","திரு. பெல்கீஸ் மற்றும் திருமதி. டென்ஸ்லி"]],
  events:[
    {title:["Groom Side Reception","மணமகன் வீட்டு வரவேற்பு"],start:"2027-02-04T16:30:00+05:30",venue:hall},
    {title:["Holy Matrimony","திருமணத் திருப்பலி"],start:"2027-02-05T10:30:00+05:30",venue:church},
    {title:["Reception","திருமண வரவேற்பு"],start:"2027-02-05T11:30:00+05:30",venue:hall}
  ]
}
export const date=(e,l=0,parts={weekday:'long',day:'numeric',month:'long',year:'numeric'})=>new Date(e.start).toLocaleDateString(l?'ta-IN':'en-GB',{timeZone:wedding.zone,...parts})
export const time=(e,l)=>new Date(e.start).toLocaleTimeString(l?'ta-IN':'en-US',{timeZone:wedding.zone,hour:'numeric',minute:'2-digit',hour12:true})
export const title=wedding.couple.map(n=>n[0]).join(' & ')
