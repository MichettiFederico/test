import {verify} from '../engine/curve-score.js';
import {readFileSync,writeFileSync,renameSync} from 'node:fs';
import {levels} from '../data/levels.config.js';

// A single process stores only the ten highest distinct verified marks per course.
export function ranking(file){
  let rows=levels.map(()=>[]);
  if(file){
    try{
      const saved=JSON.parse(readFileSync(file,'utf8'));
      rows=rows.map((_,i)=>Array.isArray(saved[i])?saved[i].filter(Number.isInteger).slice(0,10):[]);
    }catch(e){if(e.code!=='ENOENT')throw e}
  }
  let until=0,budget=0;
  return async (req,res)=>{
    const reply=(status,data={})=>res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'}).end(JSON.stringify(data));
    if(req.method!=='POST')return reply(405);
    if(req.headers['content-type']!=='application/json')return reply(415);
    if(Date.now()>=until){until=Date.now()+1000;budget=30}
    if(--budget<0)return reply(429);
    let run;
    try{
      let raw='';
      for await(const chunk of req){
        raw+=chunk;
        if(raw.length>1600)return reply(413);
      }
      run=JSON.parse(raw);
    }catch{return reply(400)}
    const mark=verify(run);
    if(!mark)return reply(422);
    const best=[...new Set([...rows[run.i],mark])].sort((a,b)=>b-a).slice(0,10);
    if(!rows[run.i].includes(mark)&&best.includes(mark)){
      const next=rows.slice();
      next[run.i]=best;
      if(file){
        try{
          writeFileSync(file+'.tmp',JSON.stringify(next),{mode:0o600});
          renameSync(file+'.tmp',file);
        }catch{return reply(503)}
      }
      rows=next;
    }
    reply(200,{mark,best});
  };
}
