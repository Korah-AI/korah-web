import fs from 'node:fs';
import {LESSON_PILOTS} from '../../korah-bot/ap/js/lesson-format.js';
export const wave=process.env.KORAH_GUIDED_SCOPE==='wave-one';
const scope=wave?JSON.parse(fs.readFileSync(new URL('./wave-one.json',import.meta.url))):null;
export const included=(course,row)=>wave
  ? Object.hasOwn(scope,course)&&(!row||scope[course].includes(row.topic))
  : !LESSON_PILOTS.includes(course);
export function validateScope(course,rows){
  if(wave && (rows.length!==scope[course].length || new Set(rows.map(r=>r.topic)).size!==rows.length))
    throw Error('Check approved topics in '+course);
}
