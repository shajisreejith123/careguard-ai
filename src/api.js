export async function analyzeOnline(raw){
 const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({raw,synthetic:true})});
 const data=await response.json();
 if(!response.ok){const error=new Error(data.error||'Gemini request failed.');error.status=response.status;throw error;}
 if(data.mode!=='gemini-v2'||!Array.isArray(data.sections)||!Array.isArray(data.observations)||!Array.isArray(data.missing))throw new Error('Unexpected server response.');
 return data;
}
