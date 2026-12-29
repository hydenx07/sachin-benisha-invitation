import {calendar} from './calendar.js'
import {wedding as w,title,date,time} from './config.js'
const e=w.events[1]
export default {plugins:[{name:'invitation',generateBundle(){this.emitFile({type:'asset',fileName:'Wedding.ics',source:calendar()})},configureServer(server){server.middlewares.use('/Wedding.ics',(req,res)=>{res.setHeader('Content-Type','text/calendar');res.end(calendar())})},transformIndexHtml(html){
return html.replaceAll('__TITLE__',title.replace('&','&amp;')).replaceAll('__URL__',w.site).replaceAll('__DATE__',date(e)+' · '+time(e,0)+' IST · '+w.place[0])
}}]}
