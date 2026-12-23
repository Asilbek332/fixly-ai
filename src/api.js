const b64 = file => new Promise((ok, fail) => {
  const r = new FileReader();
  r.onload = () => ok({ type: file.type, data: r.result.split(',')[1] });
  r.onerror = fail;
  r.readAsDataURL(file);
});
async function call(prompt, opts = {}) {
  const images = await Promise.all((opts.images || []).map(b64));
  const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ prompt, images }) });
  if (!res.ok) throw new Error('AI ' + res.status);
  return res.json();
}
call.limits = async () => ({ images: true });
call.json = async (prompt, opts) => {
  const { text } = await call(prompt, opts);
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1));
};
export const api = call;
