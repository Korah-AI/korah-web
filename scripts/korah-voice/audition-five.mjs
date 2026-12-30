// Explicit paid provisioning only. Each ID is saved before its audition is attempted.
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
import {designVoice,profile,replyAudio} from '../../korah-bot/api/_lib/korah-gemini.js';
const root=new URL('../../',import.meta.url);
const folder=new URL('.korah-voice/tutors/',root);
const output=new URL('ap-media/voice-auditions/Tutors/',root);
const designs=[
 ['Rowan','A grounded baritone in his mid thirties. Soft rounded vowels, a very smooth, warm chest tone, intimate and quietly thoughtful. His pitch settles gently at the end of each observation.'],
 ['Eli','A young adult teaching assistant with a light, clear midrange voice. Slightly forward resonance, relaxed conversational contractions, a hint of a smile when something clicks.'],
 ['Miles','A seasoned teacher in his forties with a deep, mellow, full bass-baritone. A steady measured pace. Clear front consonants and a soft, unhurried release at the end of a thought.'],
 ['Theo','An inquisitive lab instructor around thirty. A clear, bright tenor, fluid phrasing, a gentle upward inflection on a question and a quieter reflective answer.'],
 ['Reed','A soft-spoken adult storyteller with a velvety mid-low voice and a very slight American Southern warmth. Spacious phrasing with delicate consonants, especially clear on scientific terms.']
];
const sample="Yes, you spotted the difference. The dotted line connects two separate water molecules. If the two bonds still look alike, try this. Start at the hydrogen and follow the line. Does it lead to an oxygen in the same molecule, or a different one?";
const common='An American male tutor explaining a diagram to one student. Natural close studio recording, clear and fully voiced, no music, hiss or room echo. Take a soft, quiet breath between ideas. Pause for thought after a question. No announcer voice, vocal fry, whispering or exaggerated praise.';
if(!process.argv.includes('--create')){console.log(designs,sample);process.exit(0)}
process.loadEnvFile(fileURLToPath(new URL('korah-bot/.env.local',root)));
const key=process.env.GEMINI_API_KEY;
if(!key)throw Error('Missing Gemini key');
process.env.KORAH_REPLY_ENGINE='gemini';
for(const d of [folder,output])fs.mkdirSync(d,{recursive:true});
for(const [i,[name,description]] of designs.entries()){
 const record=new URL(name+'.json',folder), dest=new URL('0'+(i+1)+'-'+name+'.wav',output);
 if(fs.existsSync(dest)) continue;
 if(!fs.existsSync(record)){
   const voice={...profile,display_name:'Korah '+name,prompted:{input:description+' '+common}};
   fs.writeFileSync(record,JSON.stringify({status:'pending',voice}),{flag:'wx',mode:0o600});
   const result=await designVoice(key,voice);
   if(!/^voice_[a-zA-Z0-9_-]+$/.test(result.id)) throw Error('Check voice registration for '+name);
   fs.writeFileSync(record,JSON.stringify({id:result.id,voice},null,2));
   console.log(name,'registered');
 }
 const {id}=JSON.parse(fs.readFileSync(record));
 if(!id)throw Error('Check pending registration for '+name);
 process.env.KORAH_GEMINI_VOICE_ID=id;
 const r=await replyAudio({action:'ask',audio:true},sample,key);
 if(!r.audio)throw Error('Audition failed for '+name);
 fs.writeFileSync(dest,Buffer.from(r.audio,'base64'));
 console.log(name,'audition ready');
}
