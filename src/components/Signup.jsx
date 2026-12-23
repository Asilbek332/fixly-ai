import {useState} from 'react';
import {S} from '../translations';
export default function Signup({lang}){const t=S[lang];const [n,setN]=useState(0),[v,setV]=useState({mail:'',code:'',a:'',b:''}),[err,setErr]=useState('');
const field=(k,label,type)=><p><input className="btn" style={{width:'100%'}} type={type} aria-label={label} placeholder={label} autoComplete="off" value={v[k]} onChange={e=>setV({...v,[k]:e.target.value})}/></p>;
function next(){if(n===0&&!/^[^\s@]+@gmail\.com$/i.test(v.mail.trim()))return setErr('bad');if(n===1&&!/^\d{6}$/.test(v.code))return setErr('code');if(n===2&&(v.a.length<8||v.a!==v.b))return setErr('pw');setErr('');setN(Math.min(n+1,2))}
return <main><section className="glass" style={{maxWidth:420,margin:'32px auto'}}><h2 style={{marginTop:0}}>{t.up}</h2><p><b>{t.off}</b></p>
{n===0&&field('mail','Gmail','email')}{n===1&&field('code',t.code,'text')}{n===2&&<>{field('a',t.p1,'password')}{field('b',t.p2,'password')}</>}
<p role="alert">{err==='code'?t.code:err?t[err]:''}</p>
<div className="row">{n>0&&<button onClick={()=>{setN(n-1);setErr('')}}>{t.back}</button>}<button className="go" onClick={next}>{t.next}</button></div></section></main>}
