import {analyzeReport} from './analysis.js';
export const participants=[
 {id:'P-104',name:'Amelia Morgan',initials:'AM',colour:'mint',support:'Daily living support',location:'North residence'},
 {id:'P-108',name:'Noah Chen',initials:'NC',colour:'blue',support:'Community access',location:'Community program'},
 {id:'P-112',name:'Isla Patel',initials:'IP',colour:'peach',support:'Supported independent living',location:'East residence'},
 {id:'P-116',name:'Oliver Reed',initials:'OR',colour:'lilac',support:'Daily living support',location:'North residence'},
 {id:'P-120',name:'Mia Thompson',initials:'MT',colour:'blue',support:'Community access',location:'Community program'}
];
const source=[
 ['R-1001','P-104','Jordan Lee','2026-12-21','08:00–14:00','Amelia ate very little at lunch and appeared tired. Walked to the garden with support. Handover provided to evening worker.'],
 ['R-1002','P-108','Taylor Brooks','2026-12-21','09:00–15:00','Noah attended community activities and ate lunch. Walked independently. Handover completed.'],
 ['R-1003','P-104','Alex Wilson','2026-12-22','08:00–14:00','Amelia declined breakfast and reported dizziness. Mobility support provided. Informed the team lead during handover.'],
 ['R-1004','P-112','Jordan Lee','2026-12-22','14:00–20:00','Isla enjoyed a craft activity, ate dinner and drank water. Walked with staff. Handover provided.'],
 ['R-1005','P-116','Casey Martin','2026-12-23','08:00–14:00','Oliver refused medication. The worker notified the team lead. Ate breakfast and walked in the courtyard.'],
 ['R-1006','P-120','Taylor Brooks','2026-12-23','09:00–15:00','Mia attended a community event and ate lunch. Handover completed.'],
 ['R-1007','P-104','Alex Wilson','2026-12-24','08:00–14:00','Amelia appeared unsteady while walking to the dining area. Drank very little during the morning. Worker informed the shift supervisor.'],
 ['R-1008','P-112','Casey Martin','2026-12-24','08:00–14:00','Isla ate breakfast and lunch, went for a walk, and participated in art. Handover completed.']
];
export function seed(){return {reports:source.map(([id,participantId,worker,date,shift,raw])=>({id,participantId,worker,date,shift,raw,analysis:analyzeReport(raw)})),reviews:{},organization:'Harbour Care Services'};}
const KEY='careguard-v1-demo';
export function load(){try{const obj=JSON.parse(localStorage.getItem(KEY));if(obj&&Array.isArray(obj.reports)&&obj.reviews&&typeof obj.organization==='string')return obj;}catch{}return seed();}
export function persist(data){localStorage.setItem(KEY,JSON.stringify(data));}
