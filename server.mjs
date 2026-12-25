import {analyzeTimeline} from './server/longitudinal.mjs';
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {analyzeWithGemini,DEFAULT_MODEL,AnalysisError} from './server/gemini.mjs';

const envFile=fileURLToPath(new URL('.env',import.meta.url));
if(existsSync(envFile)&&typeof process.loadEnvFile==='function')process.loadEnvFile(envFile);
// Explicit public asset allowlist. Never serve .env, server code or other private files.
const files=new Map([
 ['/', ['index.html','text/html; charset=utf-8']],
 ['/index.html',['index.html','text/html; charset=utf-8']],
 ...['app','data','analysis','api','evaluation','intelligence','benchmark'].map(n=>['/src/'+n+'.js',['src/'+n+'.js','text/javascript; charset=utf-8']]),
 ['/src/style.css',['src/style.css','text/css; charset=utf-8']]
]);
const send=(res,status,data,type='application/json; charset=utf-8')=>{
 res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY'});res.end(type.startsWith('application/json')?JSON.stringify(data):data);
};
async function jsonBody(req){
 let size=0;const chunks=[];
 for await(const chunk of req){size+=chunk.length;if(size>80000)throw new AnalysisError('Request too large.',413);chunks.push(chunk);}
 try{return JSON.parse(Buffer.concat(chunks).toString('utf8'));}catch{throw new AnalysisError('Invalid JSON request.',400);}
}
export function createServer({analyze=analyzeWithGemini,apiKey=process.env.GEMINI_API_KEY,model=process.env.GEMINI_MODEL||DEFAULT_MODEL}={}){
 let busy=false;
 return http.createServer(async(req,res)=>{
  try{
   // Local development only. Reject external Host headers (DNS rebinding) and cross-origin API posts.
   if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host||''))return send(res,403,{error:'Local requests only.'});
   const url=new URL(req.url,'http://localhost'),path=url.pathname;
   if(path==='/api/status'&&req.method==='GET')return send(res,200,{configured:Boolean(apiKey),model,notice:'Configured does not mean the model has been tested.'});
   if(['/api/analyze','/api/timeline'].includes(path)&&req.method==='POST'){
    if(req.headers.origin&&req.headers.origin!=='http://'+req.headers.host)return send(res,403,{error:'Cross-origin requests are not allowed.'});
    if(!String(req.headers['content-type']).startsWith('application/json'))return send(res,415,{error:'Expected JSON.'});
    if(busy)return send(res,429,{error:'Another analysis is running. Please wait.'});
    const body=await jsonBody(req);
    if(path==='/api/timeline'){if(body?.synthetic!==true||!Array.isArray(body.reports)||typeof body.participantId!=='string'||body.reports.some(r=>r?.participantId!==body.participantId))return send(res,400,{error:'Confirm fictional reports for one participant.'});if(busy)return send(res,429,{error:'Another analysis is running.'});busy=true;try{return send(res,200,await analyzeTimeline(body.reports,{apiKey,model}));}finally{busy=false;}}
    if(body?.synthetic!==true||typeof body.raw!=='string'||body.raw.trim().length<10||body.raw.length>6000)return send(res,400,{error:'Confirm synthetic data and enter 10–6,000 characters of notes.'});
    if(busy)return send(res,429,{error:'Another analysis is running. Please wait.'});
    busy=true;try{return send(res,200,await analyze(body.raw,{apiKey,model}));}finally{busy=false;}
   }
   if(req.method==='GET'&&files.has(path)){
    const [file,type]=files.get(path);return send(res,200,await readFile(new URL(file,import.meta.url)),type);
   }
   return send(res,404,{error:'Not found.'});
  }catch(e){return send(res,e instanceof AnalysisError?e.status:500,{error:e instanceof AnalysisError?e.message:'Unexpected local server error.'});}
 });
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===resolve(process.argv[1])){
 const port=Number(process.env.PORT||3000);
 createServer().listen(port,'127.0.0.1',()=>console.log('CareGuard AI V4: http://localhost:'+port+' | Gemini '+(process.env.GEMINI_API_KEY?'configured':'not configured')));
}
