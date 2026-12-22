// Run before every publish. If anything is wrong it exits with an error and the live site stays as it was.
import fs from 'fs';import vm from 'vm';
const bad=[],str=x=>typeof x==='string'&&x.trim().length>0,ck=(ok,m)=>{if(!ok)bad.push(m)};
const load=f=>{try{return JSON.parse(fs.readFileSync(f,'utf8'))}catch(e){bad.push(f+': '+e.message);return null}};
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))try{new vm.Script(m[1])}catch(e){bad.push('index.html: '+e.message)}
const spl=html.split('\n'),a=spl.findIndex(l=>l.startsWith('const SPL='));
const SPL=vm.runInNewContext(spl.slice(a,a+2).join('\n').replace('const SPL=','(').replace(/;\s*$/,')'));
const n=load('news.json');
if(n){ck(str(n.date),'news: no date');ck(Array.isArray(n.stories)&&n.stories.length>=10,'news: fewer than 10 stories');
 (n.stories||[]).forEach((s,i)=>{const w=`news ${i+1} (${s.t}): `;
  for(const k of ['t','d','src','p'])ck(str(s[k]),w+'missing '+k);
  ck(/^https:\/\//.test(s.url||''),w+'bad link');
  ck(Array.isArray(s.v)&&s.v.length>=4&&s.v.every(x=>x.length===2&&x.every(str)),w+'vocabulary');
  ck(str(s.p)&&Array.isArray(s.e)&&SPL(s.p).length===s.e.length,w+'translations do not match sentences');
  ck(Array.isArray(s.q)&&s.q.length===2&&s.q.every(q=>str(q[0])&&q[1]?.length===3&&q[1].every(str)&&new Set(q[1]).size===3),w+'questions')})}
const c=load('conv.json');
if(c){ck(Array.isArray(c)&&c.length>=15,'conv: fewer than 15');if(Array.isArray(c)){ck(new Set(c.map(x=>x.t)).size===c.length,'conv: repeated title');
 c.forEach(x=>{const w=`conv (${x.t}): `;for(const k of ['t','set','a'])ck(str(x[k]),w+'missing '+k);
  ck(Array.isArray(x.g)&&x.g.length&&x.g.every(y=>y.length===2&&y.every(str)),w+'vocabulary');
  ck(Array.isArray(x.l)&&x.l.length>=8&&x.l[0][0]==='A'&&x.l.at(-1)[0]==='B',w+'lines');
  (x.l||[]).forEach(l=>ck(str(l[1])&&str(l[2])&&(l[0]==='A'||(l[0]==='B'&&l[3]?.length===2&&l[3].every(str)&&!l[3].includes(l[1]))),w+'line "'+l[1]+'"'))})}}
if(bad.length){console.error('NOT PUBLISHED:\n- '+bad.join('\n- '));process.exit(1)}
console.log(`OK: ${n.stories.length} news stories (${n.date}), ${c.length} conversations`);
