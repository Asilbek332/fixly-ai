import {useState,useEffect,useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Snow from './components/Snow';
import Signup from './components/Signup';
import {L,S,X} from './translations';
import {load,save} from './storage';
import {api} from './api';
export default function App(){
const [lang,setLang]=useState(load('lang','uz')),[snow,setSnow]=useState(load('snow',true));
const [text,setText]=useState(''),[files,setFiles]=useState([]),[drag,setDrag]=useState(false);
const [busy,setBusy]=useState(false),[msg,setMsg]=useState(''),[hist,setHist]=useState(load('hist',[]));
const [sol,setSol]=useState(null),[done,setDone]=useState({}),[q,setQ]=useState(''),[chat,setChat]=useState([]);
const ai=useRef(),t=L[lang];
const [view,setView]=useState('home');
const home=()=>{setView('home');setSol(null);scrollTo(0,0)};
useEffect(()=>{ai.current=api;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
if(Lenis){const l=new Lenis();const r=n=>{l.raf(n);requestAnimationFrame(r)};requestAnimationFrame(r)}
if(gsap){gsap.registerPlugin(ScrollTrigger);gsap.from('h1,.hero',{y:30,opacity:0,duration:.9,stagger:.15});gsap.utils.toArray('.rv').forEach(e=>gsap.from(e,{y:40,opacity:0,scrollTrigger:{trigger:e,start:'top 90%'}}))}},[]);
useEffect(()=>{save('lang',lang);document.documentElement.lang=lang},[lang]);
useEffect(()=>save('snow',snow),[snow]);
const add=list=>setFiles(o=>[...o,...[...list].filter(f=>f.type.startsWith('image/')&&f.size<3.5e6)].slice(0,4));
const rules=()=>`You are FIXLY AI, a repair and how-to helper. Reply in ${t.name} unless asked otherwise. Never invent device details; say when information is insufficient. For gas, mains electricity, swollen batteries or hazardous substances, warn and send the user to a qualified specialist instead of giving repair steps.`;
async function run(){if(!ai.current)return setMsg(t.noai);setBusy(true);setMsg('');
try{const opts={cache:false};if(files.length){const lim=await ai.current.limits();if(lim.images)opts.images=files}
const r=await ai.current.json(`${rules()}
Problem: ${text||'(see photos)'}
Return only JSON: {"title":"","summary":"","causes":[""],"difficulty":"","time":"","tools":[""],"warning":"","questions":[""],"steps":[{"title":"","text":""}],"check":"","videoQuery":""}. For phones give the exact menu path for the OS; ask for model and version in questions if unknown.`,opts);
const item={...r,id:Date.now()};setSol(item);setDone({});setChat([]);const h=[item,...hist].slice(0,10);setHist(h);save('hist',h);scrollTo(0,0)}catch{setMsg(t.err)}setBusy(false)}
async function ask(question){if(!ai.current)return setMsg(t.noai);setBusy(true);setMsg('');
try{const r=await ai.current(`${rules()}
Solution: ${JSON.stringify(sol)}
Earlier chat: ${JSON.stringify(chat)}
Question: ${question}
Answer in plain text.`,{cache:false});setChat(c=>[...c,{q:question,a:r.text}]);setQ('')}catch{setMsg(t.err)}setBusy(false)}
function voice(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R)return setMsg(t.nov);const r=new R();r.lang={uz:'uz-UZ',ru:'ru-RU',en:'en-US'}[lang];r.onresult=e=>setText(v=>(v+' '+e.results[0][0].transcript).trim());r.onerror=()=>setMsg(t.nov);r.start()}
return <><Snow on={snow}/>
<header><b style={{cursor:'pointer'}} onClick={home}>FIXLY AI</b><button onClick={home}>🏠 {S[lang].home}</button><button className="go" onClick={()=>{setView('signup');scrollTo(0,0)}}>{S[lang].up}</button><button aria-pressed={snow} onClick={()=>setSnow(!snow)}>{t.snow}</button>
<select aria-label="Language" value={lang} onChange={e=>setLang(e.target.value)}><option value="uz">🇺🇿 O‘zbekcha</option><option value="ru">🇷🇺 Русский</option><option value="en">🇬🇧 English</option></select></header>
{view==='signup'&&<Signup lang={lang}/>}
<main style={{display:view==='signup'?'none':'block'}}>
<div style={{display:sol?'none':'block'}}><h1>{t.h}</h1><p className="hero">{t.s}</p>
<h2>{X[lang].how}</h2><div className="grid">{X[lang].hs.map((h,i)=><div className="glass" key={i}><b style={{fontSize:28}}>{i+1}</b><br/>{h}</div>)}</div>
<h2>{X[lang].cat}</h2><div className="grid">{X[lang].c.map(([ic,n,pre])=><button className="tile" key={n} onClick={()=>{setText(pre);const a=document.querySelector('textarea');a.focus({preventScroll:true});a.scrollIntoView({block:'center'})}}><span style={{fontSize:32}}>{ic}</span><br/>{n}</button>)}</div>
<p>{X[lang].hint}</p>
<div className={'glass hero'+(drag?' drag':'')} onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)} onDrop={e=>{e.preventDefault();setDrag(false);add(e.dataTransfer.files)}}>
<textarea aria-label={t.ph} placeholder={t.ph} value={text} onChange={e=>setText(e.target.value)}/>
<div className="row">{files.map((f,i)=><img key={i} alt={f.name} src={URL.createObjectURL(f)} onClick={()=>setFiles(files.filter((_,j)=>j!==i))}/>)}</div>
<div className="row"><label className="btn">{t.photo}<input hidden type="file" accept="image/*" multiple onChange={e=>add(e.target.files)}/></label><button onClick={voice}>{t.voice}</button>
<button className="go" disabled={busy||(!text.trim()&&!files.length)} onClick={run}>{busy?t.wait:t.send}</button></div></div></div>
<p role="status">{msg}</p>
{sol&&<section className="glass"><h2>{sol.title}</h2><p>{sol.summary}</p>
{sol.warning&&<p className="glass"><b>{t.warn}:</b> {sol.warning}</p>}
<p><b>{t.level}:</b> {sol.difficulty}<br/><b>{t.time}:</b> {sol.time}</p>
<h2>{t.causes}</h2><ul>{sol.causes?.map((c,i)=><li key={i}>{c}</li>)}</ul>
<h2>{t.tools}</h2><ul>{sol.tools?.map((c,i)=><li key={i}>{c}</li>)}</ul>
{sol.questions?.map((c,i)=><button key={i} onClick={()=>setQ(c+' — ')}>{c}</button>)}
<h2>{t.steps}</h2>{sol.steps?.map((s,i)=><div key={i} className={'step'+(done[i]?' done':'')}><b>{i+1}</b><div><h3>{s.title}</h3><p>{s.text}</p><div className="row"><button onClick={()=>setDone({...done,[i]:!done[i]})}>{done[i]?'✓ ':''}{t.done}</button><button disabled={busy} onClick={()=>ask(`${t.more}: ${s.title}`)}>{t.more}</button></div></div></div>)}
<h2>{t.check}</h2><p>{sol.check}</p>
<a className="btn" target="_blank" rel="noopener" href={'https://www.youtube.com/results?search_query='+encodeURIComponent(sol.videoQuery||sol.title)}>{t.video}</a>
{chat.map((c,i)=><div key={i}><h3>{c.q}</h3><p style={{whiteSpace:'pre-wrap'}}>{c.a}</p></div>)}
<div className="row" style={{marginTop:16}}><input className="btn" aria-label={t.ask} placeholder={t.ask} value={q} onChange={e=>setQ(e.target.value)}/><button className="go" disabled={busy||!q.trim()} onClick={()=>ask(q)}>{busy?t.wait:t.send}</button></div></section>}
<div className="rv"><h2>{t.pop}</h2><div className="row">{t.ex.map(e=><button key={e} onClick={()=>{setText(e);setSol(null);scrollTo(0,0)}}>{e}</button>)}</div></div>
<div className="rv"><h2>{t.hist}</h2>{hist.length?<div className="row">{hist.map(h=><button key={h.id} onClick={()=>{setSol(h);setDone({});setChat([]);scrollTo(0,0)}}>{h.title}</button>)}</div>:<p>{t.none}</p>}</div>
<div className="glass" style={{marginTop:32}}><b>⚠️ {X[lang].safe}</b><p>{X[lang].st}</p></div>
<button className="go" style={{marginTop:24,width:'100%',padding:16}} onClick={()=>{home();setTimeout(()=>document.querySelector('textarea').focus(),50)}}>{X[lang].cta}</button>
<div className="rv"><h2>{t.pro}</h2><table><thead><tr><th></th><th>{t.free}</th><th>Pro</th></tr></thead><tbody>{t.feat.map((f,i)=><tr key={f}><td>{f}</td><td>{t.fv[i]}</td><td>{t.pv[i]}</td></tr>)}</tbody></table><p>{t.soon}</p></div>
</main></>}
