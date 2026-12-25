/**
 * Replace this adapter with a server-side LLM service in V2.
 * V1 is deterministic pattern matching, NOT a trained model or clinical assessment.
 * Every flagged observation preserves an exact substring of the source note.
 */
export const categories=[
 {id:'nutrition',label:'Food & fluid intake',pattern:/\b(?:declined (?:breakfast|lunch|dinner|food|water)|ate very little|reduced (?:meal|food|fluid) intake|refused (?:food|water)|drank very little|skipped (?:breakfast|lunch|dinner))\b/i},
 {id:'mobility',label:'Mobility observations',pattern:/\b(?:dizz(?:y|iness)|unsteady|stumbled|near fall|fell|fall occurred|slipped)\b/i},
 {id:'medication',label:'Medication documentation',pattern:/\b(?:missed (?:dose|medication)|medication not given|refused medication|dose was missed)\b/i},
 {id:'distress',label:'Distress observations',pattern:/\b(?:appeared distressed|crying|reported pain|became upset|very anxious)\b/i}
];
function sentences(raw){return raw.match(/[^.!?\n]+[.!?]?/g)?.map(x=>x.trim()).filter(Boolean)||[];}
function negated(sentence,match){const before=sentence.slice(0,match.index).split(/[,;]|\bbut\b/i).pop();return /\b(?:no|not|never|denied|without|did not|didn't)\b[^.!?]{0,36}$/i.test(before);}
export function analyzeReport(raw){
 const parts=sentences(raw);
 const observations=categories.flatMap(category=>parts.flatMap(sentence=>{
 const match=category.pattern.exec(sentence);return match&&!negated(sentence,match)?[{category:category.id,label:category.label,excerpt:sentence}]:[];
 }));
 const missing=[];
 if(!/\b(?:ate|meal|breakfast|lunch|dinner|food|drink|drank|water|fluid|nutrition)\b/i.test(raw))missing.push('Food or fluid intake not mentioned');
 if(!/\b(?:walk|walking|mobility|transfer|wheelchair|unsteady|fell|stumbled)\b/i.test(raw))missing.push('Mobility or activity not mentioned');
 if(!/\b(?:handover|notified|informed|reported to|follow.up|escalated)\b/i.test(raw))missing.push('Handover or follow-up not mentioned');
 return {mode:'demo-rules-v1',summary:parts.join(' '),observations,missing,notice:'Demonstration only. No diagnosis or clinical risk score. Review source notes and follow established procedures.'};
}
export function deriveAlerts(reports){
 const alerts=[];
 for(const report of reports){
 for(const category of categories){
 const evidence=report.analysis.observations.filter(o=>o.category===category.id).map(o=>({reportId:report.id,date:report.date,mode:report.analysis.mode,excerpt:o.excerpt}));
 if(evidence.length)alerts.push({id:'single:'+report.id+':'+category.id,participantId:report.participantId,title:category.label,type:'Single shift',priority:'Review',evidence});
 }}
 // Repeat category across distinct reports for the same participant, not across participants.
 const participants=[...new Set(reports.map(r=>r.participantId))];
 for(const participantId of participants)for(const category of categories){
 const related=reports.filter(r=>r.participantId===participantId&&r.analysis.observations.some(o=>o.category===category.id)).sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id));
 if(!related.length)continue;
 const latest=Date.parse(related.at(-1).date);
 const recent=related.filter(r=>latest-Date.parse(r.date)<=7*86400000);
 if(recent.length<2)continue;
 const evidence=recent.flatMap(r=>r.analysis.observations.filter(o=>o.category===category.id).map(o=>({reportId:r.id,date:r.date,mode:r.analysis.mode,excerpt:o.excerpt})));
 alerts.push({id:'pattern:'+participantId+':'+category.id+':'+recent.map(r=>r.id).join(','),participantId,title:'Recurring '+category.label.toLowerCase(),type:'Cross-shift pattern',priority:'Priority review',evidence});
 }
 return alerts.sort((a,b)=>Number(b.type==='Cross-shift pattern')-Number(a.type==='Cross-shift pattern')||b.evidence.at(-1).date.localeCompare(a.evidence.at(-1).date));
}
