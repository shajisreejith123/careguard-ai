import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeWithGemini,validateModelOutput,DEFAULT_MODEL} from '../server/gemini.mjs';
import {createServer} from '../server.mjs';
const raw='Amelia declined breakfast. She walked to the garden with staff.';
const fixture={sections:[{section:'Nutrition & hydration',text:'Amelia declined breakfast.',evidence:['Amelia declined breakfast.']},{section:'Mobility & activity',text:'Amelia walked to the garden with staff.',evidence:['She walked to the garden with staff.']}],observations:[{category:'nutrition',excerpt:'Amelia declined breakfast.'}],missing:['Handover not documented.']};
test('validates actual response shape and exact quotations',()=>{const a=validateModelOutput(fixture,raw,DEFAULT_MODEL);assert.equal(a.mode,'gemini-v2');assert.equal(a.sections.length,2);assert.equal(a.observations[0].label,'Food & fluid intake');});
test('rejects invented evidence in report sections and observations',()=>{const bad=structuredClone(fixture);bad.sections[0].evidence=['Amelia fell.'];assert.throws(()=>validateModelOutput(bad,raw,DEFAULT_MODEL),/invalid or unsupported evidence/);const bad2=structuredClone(fixture);bad2.observations[0].excerpt='Refused all meals';assert.throws(()=>validateModelOutput(bad2,raw,DEFAULT_MODEL));});
test('sends a structured request with the secret in header only; validates mocked model response',async()=>{const a=await analyzeWithGemini(raw,{apiKey:'fake-test-token',fetchImpl:async(url,opts)=>{assert.equal(url,'https://generativelanguage.googleapis.com/v1beta/models/'+DEFAULT_MODEL+':generateContent');assert.equal(opts.headers['x-goog-api-key'],'fake-test-token');assert.ok(!opts.body.includes('fake-test-token'));const body=JSON.parse(opts.body);assert.equal(body.generationConfig.responseMimeType,'application/json');return new Response(JSON.stringify({candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(fixture)}]}}]}));}});assert.equal(a.mode,'gemini-v2');});
test('quota error surfaces without silently substituting local rules',async()=>{await assert.rejects(analyzeWithGemini(raw,{apiKey:'test',fetchImpl:async()=>new Response('blocked',{status:429})}),e=>e.status===429);});
test('missing key never contacts external provider',async()=>{await assert.rejects(analyzeWithGemini(raw,{apiKey:'',fetchImpl:async()=>{throw new Error('Unexpected request');}}),e=>e.status===503);});
test('HTTP server serves public files, blocks secret paths and rejects non-synthetic submissions',async()=>{
 const server=createServer({apiKey:'fake-secret',analyze:async(note)=>validateModelOutput(fixture,note,DEFAULT_MODEL)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port;
 try{
 for(const path of ['/','/src/app.js','/src/api.js','/src/style.css'])assert.equal((await fetch(base+path)).status,200);
 for(const path of ['/.env','/server.mjs','/server/gemini.mjs','/.gitignore','/package.json'])assert.equal((await fetch(base+path)).status,404);
 const status=await(await fetch(base+'/api/status')).text();assert.ok(!status.includes('fake-secret'));
 const request=body=>fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});
 assert.equal((await request({raw,synthetic:false})).status,400);
 assert.equal((await fetch(base+'/api/analyze',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://example.com'},body:JSON.stringify({raw,synthetic:true})})).status,403);
 const result=await request({raw,synthetic:true});assert.equal(result.status,200);assert.equal((await result.json()).mode,'gemini-v2');
 }finally{await new Promise(r=>server.close(r));}
});
