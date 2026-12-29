import { API_URL } from './config';

export async function api(accion, extra) {
  const res = await fetch(API_URL, { method: 'POST', body: JSON.stringify({ accion, ...extra }) });
  const r = await res.json();
  if (!r.ok) throw new Error(r.error);
  return r;
}
