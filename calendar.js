import {wedding as w,title} from './config.js'
export function calendar(){
 const stamp=d=>new Date(d).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z'
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Wedding//Invitation//EN','CALSCALE:GREGORIAN']
 for(const e of w.events)lines.push('BEGIN:VEVENT','UID:'+stamp(e.start)+'@'+new URL(w.site).hostname,'DTSTAMP:'+stamp(Date.now()),'DTSTART:'+stamp(e.start),'SUMMARY:'+e.title[0]+' - '+title,'LOCATION:'+e.venue[0]+'\\, '+w.place[0],'END:VEVENT')
 return [...lines,'END:VCALENDAR',''].join('\r\n')
}
