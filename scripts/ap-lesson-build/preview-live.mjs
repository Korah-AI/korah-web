// Local lesson player with same-origin Gemini and Korah narration.
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import { createReadStream, existsSync } from 'node:fs';
import { stat, realpath } from 'node:fs/promises';
import path from 'node:path';
import handler from '../../korah-bot/api/ap/lesson.js';

process.chdir(fileURLToPath(new URL('../../korah-bot/', import.meta.url)));
if (existsSync('.env.local')) process.loadEnvFile('.env.local');
const tutor = process.env.KORAH_PREVIEW_TUTOR;
if (tutor) {
  if (!['Korah','Rowan','Eli','Miles','Theo','Reed'].includes(tutor)) throw Error('Unknown tutor');
  const { readFile } = await import('node:fs/promises');
  const { id } = JSON.parse(await readFile('../.korah-voice/tutors/'+tutor+'.json','utf8'));
  if (!/^voice_[a-zA-Z0-9_-]+$/.test(id)) throw Error('Missing saved voice');
  process.env.KORAH_GEMINI_VOICE_ID = id;
  process.env.KORAH_REPLY_ENGINE = 'gemini';
}
const port = Number(process.env.KORAH_PREVIEW_PORT) || 8093;
const host = '127.0.0.1:' + port;
const origin = 'http://' + host;
const types = {html:'text/html',css:'text/css',js:'text/javascript',json:'application/json',
  woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',png:'image/png',svg:'image/svg+xml',
  webp:'image/webp',jpg:'image/jpeg',mp3:'audio/mpeg',gif:'image/gif',ico:'image/x-icon'};
http.createServer(async (req,res)=>{
  const fail = status => {res.statusCode=status;res.end();};
  try {
    if(req.headers.host!==host) return fail(403);
    const url = new URL(req.url,origin);
    if (req.method==='GET' && (url.pathname==='/review' || /^\/review\/ap-(precalculus|physics-1)-pilot\.png$/.test(url.pathname))) {
      const page=url.pathname==='/review';
      const file=page?'../scripts/ap-lesson-build/pilot-review.html':'../ap-media/illustrated-plates/'+path.basename(url.pathname);
      if(!existsSync(file))return fail(404);
      res.setHeader('Content-Type',page?'text/html; charset=utf-8':'image/png');
      res.setHeader('Cache-Control','no-store');
      return createReadStream(file).on('error',()=>res.destroy()).pipe(res);
    }
    if (url.pathname==='/' && req.method==='GET') {
      res.setHeader('Content-Type','text/html; charset=utf-8');
      res.setHeader('Cache-Control','no-store');
      return createReadStream('../scripts/ap-lesson-build/course-review.html').on('error',()=>res.destroy()).pipe(res);
    }
    if(url.pathname==='/api/ap/lesson'){
      if(req.method!=='POST' || req.headers.origin!==origin ||
        !req.headers['content-type']?.startsWith('application/json')) return fail(403);
      let size=0;
      const parts=[];
      for await(const part of req){
        if((size+=part.length)>4000000) return fail(413);
        parts.push(part);
      }
      req.body=JSON.parse(Buffer.concat(parts).toString());
      res.status=code=>{res.statusCode=code;return res};
      res.json=obj=>{res.setHeader('Content-Type','application/json');res.end(JSON.stringify(obj))};
      return await handler(req,res);
    }
    if(!['GET','HEAD'].includes(req.method)) return fail(405);
    const file=decodeURIComponent(url.pathname).slice(1);
    if(!/^(ap|transitions|logo-images|app|study|ui-components)\/|^sidebar-loader\.js$/.test(file) ||
       !/^[\w./ -]+$/.test(file) || file.split('/').some(x=>x.startsWith('.'))) return fail(404);
    const type=types[path.extname(file).slice(1)];
    if(!type || !(await realpath(file)).startsWith(process.cwd()+path.sep)) return fail(404);
    const {size}=await stat(file);
    const range=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
    const start=Number(range?.[1]||0),end=Math.min(size-1,Number(range?.[2]||size-1));
    if(start>end) return fail(416);
    if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
    res.setHeader('Accept-Ranges','bytes');
    res.setHeader('Content-Type',type);
    res.setHeader('Content-Length',end-start+1);
    if(req.method==='HEAD') return res.end();
    createReadStream(file,{start,end}).on('error',()=>res.destroy()).pipe(res);
  } catch {fail(404)}
}).listen(port,'127.0.0.1');
