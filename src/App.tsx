import { useCallback, useEffect, useRef, useState } from 'react';
import { Bell, Clock, Download, Moon, Play, Plus, RefreshCw, Settings, Signal, Sun, Trash2, Upload, Wifi, WifiOff, X, Zap } from 'lucide-react';

type Trigger = 'manual' | 'backOnline' | 'interval';
type Action = 'httpGet' | 'httpPost' | 'notification' | 'vibration';
interface Routine { id: string; name: string; enabled: boolean; trigger: Trigger; allowMobile: boolean; action: Action; url: string; body: string; msg: string; last?: string; }
interface QItem { id: string; name: string; action: Action; url: string; body: string; at: string; }
interface Log { id: string; name: string; status: string; net: string; ms: number; at: string; detail: string; }

const uid = () => Math.random().toString(36).slice(2, 9);
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const netLabel = () => !navigator.onLine ? 'Offline' : ((navigator as Navigator & { connection?: { effectiveType?: string } }).connection?.effectiveType?.toUpperCase() || 'Mobile');

const DEMOS: Routine[] = [
  { id: 'd1', name: 'Ping Test Webhook', enabled: true, trigger: 'manual', allowMobile: true, action: 'httpGet', url: 'https://jsonplaceholder.typicode.com/todos/1', body: '', msg: '' },
  { id: 'd2', name: 'Back Online Sync', enabled: true, trigger: 'backOnline', allowMobile: true, action: 'httpPost', url: 'https://jsonplaceholder.typicode.com/posts', body: '{"event":"online"}', msg: '' },
  { id: 'd3', name: 'Local Alert', enabled: true, trigger: 'manual', allowMobile: true, action: 'notification', url: '', body: '', msg: 'SignalFlow triggered!' },
];

export default function App() {
  const [tab, setTab] = useState<'routines' | 'queue' | 'settings'>('routines');
  const [dark, setDark] = useState(() => load('sf_dark', true));
  const [online, setOnline] = useState(navigator.onLine);
  const [net, setNet] = useState(netLabel());
  const [routines, setRoutines] = useState<Routine[]>(() => load('sf_r', DEMOS));
  const [queue, setQueue] = useState<QItem[]>(() => load('sf_q', []));
  const [logs, setLogs] = useState<Log[]>(() => load('sf_l', []));
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ name: '', trigger: 'manual' as Trigger, allowMobile: true, action: 'httpGet' as Action, url: 'https://jsonplaceholder.typicode.com/todos/1', body: '{"ok":true}', msg: 'Triggered!' });
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => localStorage.setItem('sf_r', JSON.stringify(routines)), [routines]);
  useEffect(() => localStorage.setItem('sf_q', JSON.stringify(queue)), [queue]);
  useEffect(() => localStorage.setItem('sf_l', JSON.stringify(logs.slice(0, 80))), [logs]);
  useEffect(() => localStorage.setItem('sf_dark', JSON.stringify(dark)), [dark]);

  const log = useCallback((name: string, status: string, ms: number, detail: string) =>
    setLogs((p) => [{ id: uid(), name, status, net: netLabel(), ms, at: new Date().toLocaleTimeString(), detail }, ...p.slice(0, 79)]), []);

  const run = useCallback(async (r: Routine, retry = false) => {
    const t0 = performance.now();
    if (r.action === 'vibration') { navigator.vibrate?.([120, 60, 120]); log(r.name, 'Success', 1, 'Vibrated'); return true; }
    if (r.action === 'notification') {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') new Notification(r.name, { body: r.msg });
      navigator.vibrate?.(80); log(r.name, 'Success', 2, r.msg || 'Alert'); return true;
    }
    if (!navigator.onLine) {
      if (!retry) setQueue((p) => [{ id: uid(), name: r.name, action: r.action, url: r.url, body: r.body, at: new Date().toLocaleTimeString() }, ...p]);
      log(r.name, 'Queued', 0, 'Offline — waiting'); return false;
    }
    try {
      const res = await fetch(r.url, { method: r.action === 'httpPost' ? 'POST' : 'GET', headers: r.action === 'httpPost' ? { 'Content-Type': 'application/json' } : undefined, body: r.action === 'httpPost' ? r.body : undefined });
      log(r.name, res.ok ? (retry ? 'Retried' : 'Success') : 'Failed', Math.round(performance.now() - t0), `HTTP ${res.status}`);
      setRoutines((p) => p.map((x) => (x.id === r.id ? { ...x, last: `HTTP ${res.status} · ${new Date().toLocaleTimeString()}` } : x)));
      return res.ok;
    } catch {
      if (!retry) setQueue((p) => [{ id: uid(), name: r.name, action: r.action, url: r.url, body: r.body, at: new Date().toLocaleTimeString() }, ...p]);
      log(r.name, 'Queued', Math.round(performance.now() - t0), 'Network error — queued'); return false;
    }
  }, [log]);

  const flush = useCallback(async () => {
    if (!navigator.onLine || !queue.length) return;
    const left: QItem[] = [];
    for (const q of queue) {
      const ok = await run({ id: q.id, name: q.name, enabled: true, trigger: 'manual', allowMobile: true, action: q.action, url: q.url, body: q.body, msg: '' }, true);
      if (!ok) left.push(q);
    }
    setQueue(left);
  }, [queue, run]);

  useEffect(() => {
    const up = () => { setOnline(true); setNet(netLabel()); flush(); routines.filter((r) => r.enabled && r.trigger === 'backOnline').forEach((r) => run(r)); };
    const dn = () => { setOnline(false); setNet('Offline'); };
    window.addEventListener('online', up); window.addEventListener('offline', dn);
    return () => { window.removeEventListener('online', up); window.removeEventListener('offline', dn); };
  }, [flush, routines, run]);

  const bg = dark ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900';
  const card = dark ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200';
  const mut = dark ? 'text-slate-400' : 'text-slate-500';

  return (
    <div className={`min-h-screen flex flex-col max-w-md mx-auto ${bg}`}>
      <header className="sticky top-0 z-10 px-4 py-3 bg-indigo-600 text-white flex justify-between items-center">
        <span className="font-bold flex items-center gap-1.5"><Zap className="w-5 h-5" /> SignalFlow</span>
        <span className="text-xs bg-black/25 px-2.5 py-1 rounded-full flex items-center gap-1">
          {online ? <Wifi className="w-3.5 h-3.5 text-emerald-300" /> : <WifiOff className="w-3.5 h-3.5 text-rose-300" />}
          {online ? `Online · ${net}` : 'Offline'} {queue.length > 0 && `(${queue.length})`}
        </span>
      </header>
      <main className="flex-1 p-4 pb-24 space-y-3">
        {tab === 'routines' && routines.map((r) => (
          <div key={r.id} className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="font-semibold">{r.name}</div>
                <div className="flex gap-1.5 mt-1 text-xs">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400">{r.allowMobile ? 'Mobile Data' : 'Wi-Fi Only'}</span>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-500/15 text-indigo-400">{r.trigger}</span>
                </div>
              </div>
              <button onClick={() => setRoutines((p) => p.map((x) => (x.id === r.id ? { ...x, enabled: !x.enabled } : x)))} className={`w-10 h-5 rounded-full relative ${r.enabled ? 'bg-indigo-600' : 'bg-slate-600'}`}>
                <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white ${r.enabled ? 'right-0.5' : 'left-0.5'}`} />
              </button>
            </div>
            {r.last && <div className={`text-xs ${mut}`}>Last: {r.last}</div>}
            <div className="flex justify-between pt-1">
              <button onClick={() => run(r)} className="text-xs bg-indigo-600 text-white px-3 py-1.5 rounded-xl flex items-center gap-1"><Play className="w-3.5 h-3.5" /> Run</button>
              <button onClick={() => setRoutines((p) => p.filter((x) => x.id !== r.id))} className="text-rose-400 p-1"><Trash2 className="w-4 h-4" /></button>
            </div>
          </div>
        ))}
        {tab === 'routines' && <button onClick={() => setOpen(true)} className="fixed bottom-20 right-5 w-14 h-14 rounded-full bg-indigo-600 text-white shadow-lg flex items-center justify-center"><Plus className="w-6 h-6" /></button>}
        {tab === 'queue' && (
          <div className="space-y-3">
            <div className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
              <div className="flex justify-between items-center">
                <span className="font-semibold flex items-center gap-1.5"><Signal className="w-4 h-4 text-amber-400" /> Queue ({queue.length})</span>
                <div className="flex gap-2">
                  <button onClick={flush} className="text-xs bg-indigo-600 text-white px-2.5 py-1 rounded-lg flex items-center gap-1"><RefreshCw className="w-3 h-3" /> Retry</button>
                  <button onClick={() => setQueue([])} className="text-xs bg-rose-500/15 text-rose-400 px-2.5 py-1 rounded-lg">Clear</button>
                </div>
              </div>
              {queue.length === 0 ? <p className={`text-xs ${mut}`}>Queue is empty.</p> : queue.map((q) => <div key={q.id} className="text-xs p-2 rounded-xl bg-amber-500/10 flex justify-between"><span>{q.name}</span><span>{q.at}</span></div>)}
            </div>
            <div className={`p-3.5 rounded-2xl border ${card} space-y-2`}>
              <div className="flex justify-between"><span className="font-semibold flex items-center gap-1.5"><Clock className="w-4 h-4 text-indigo-400" /> Logs</span><button onClick={() => setLogs([])} className={`text-xs ${mut}`}>Clear</button></div>
              {logs.map((l) => <div key={l.id} className="text-xs py-1.5 border-t border-slate-800/40 flex justify-between"><div><div className="font-medium">{l.name}</div><div className={mut}>{l.detail} · {l.net} · {l.ms}ms</div></div><span className="text-emerald-400">{l.status}</span></div>)}
            </div>
          </div>
        )}
        {tab === 'settings' && (
          <div className="space-y-3">
            <div className={`p-4 rounded-2xl border ${card} flex justify-between items-center`}>
              <span className="flex items-center gap-2">{dark ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} Dark Mode</span>
              <button onClick={() => setDark((d) => !d)} className="px-3 py-1 rounded-xl bg-indigo-600 text-white text-xs">{dark ? 'On' : 'Off'}</button>
            </div>
            <div className={`p-4 rounded-2xl border ${card} flex justify-between items-center`}>
              <span className="flex items-center gap-2"><Bell className="w-4 h-4" /> Notifications</span>
              <button onClick={() => Notification?.requestPermission?.()} className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs">Enable</button>
            </div>
            <div className={`p-4 rounded-2xl border ${card} flex gap-2`}>
              <button onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ routines })], { type: 'application/json' })); a.download = 'signalflow.json'; a.click(); }} className="flex-1 py-2 rounded-xl bg-indigo-600 text-white text-xs flex items-center justify-center gap-1"><Download className="w-4 h-4" /> Export</button>
              <button onClick={() => fileRef.current?.click()} className="flex-1 py-2 rounded-xl bg-slate-700 text-white text-xs flex items-center justify-center gap-1"><Upload className="w-4 h-4" /> Import</button>
              <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={(e) => e.target.files?.[0]?.text().then((t) => { const j = JSON.parse(t); if (Array.isArray(j.routines)) setRoutines(j.routines); }).catch(() => {})} />
            </div>
          </div>
        )}
      </main>
      {open && (
        <div className="fixed inset-0 z-30 bg-black/70 flex items-end justify-center p-3">
          <div className={`w-full max-w-md rounded-2xl border p-4 space-y-2.5 ${card}`}>
            <div className="flex justify-between font-bold"><span>New Routine</span><button onClick={() => setOpen(false)}><X className="w-5 h-5" /></button></div>
            <input placeholder="Name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-800/50 border border-slate-700 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <select value={f.trigger} onChange={(e) => setF({ ...f, trigger: e.target.value as Trigger })} className="px-2 py-2 rounded-xl bg-slate-800/50 border border-slate-700 text-sm"><option value="manual">Manual</option><option value="backOnline">Back Online</option><option value="interval">Interval</option></select>
              <select value={f.action} onChange={(e) => setF({ ...f, action: e.target.value as Action })} className="px-2 py-2 rounded-xl bg-slate-800/50 border border-slate-700 text-sm"><option value="httpGet">HTTP GET</option><option value="httpPost">HTTP POST</option><option value="notification">Notification</option><option value="vibration">Vibration</option></select>
            </div>
            {(f.action === 'httpGet' || f.action === 'httpPost') && <input placeholder="URL" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-slate-800/50 border border-slate-700 text-sm" />}
            <button onClick={() => { if (!f.name.trim()) return; setRoutines((p) => [{ id: uid(), enabled: true, ...f, name: f.name.trim() }, ...p]); setOpen(false); }} className="w-full py-2 rounded-xl bg-indigo-600 text-white font-semibold text-sm">Save</button>
          </div>
        </div>
      )}
      <nav className={`fixed bottom-0 left-0 right-0 max-w-md mx-auto border-t ${card} flex justify-around py-2.5 z-20`}>
        <button onClick={() => setTab('routines')} className={`flex flex-col items-center text-xs ${tab === 'routines' ? 'text-indigo-400' : mut}`}><Zap className="w-5 h-5" />Routines</button>
        <button onClick={() => setTab('queue')} className={`flex flex-col items-center text-xs ${tab === 'queue' ? 'text-indigo-400' : mut}`}><Signal className="w-5 h-5" />Queue</button>
        <button onClick={() => setTab('settings')} className={`flex flex-col items-center text-xs ${tab === 'settings' ? 'text-indigo-400' : mut}`}><Settings className="w-5 h-5" />Settings</button>
      </nav>
    </div>
  );
}
