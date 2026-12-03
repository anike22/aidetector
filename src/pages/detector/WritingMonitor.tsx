import { useState, useRef, useEffect, type KeyboardEvent } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, Play, Square, FileText, Download, Clock, PenTool } from 'lucide-react';
import { toast } from 'sonner';
import { countWritingWords, writingWordsPerMinute, formatWritingSessionReport, emptyWritingMetrics, type WritingSession } from '@/lib/writingSessionReport';

export default function WritingMonitor() {
  const [content, setContent] = useState('');
  const [recording, setRecording] = useState(false);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [metrics, setMetrics] = useState(emptyWritingMetrics);
  const [completed, setCompleted] = useState<WritingSession | null>(null);
  const live = useRef(false);
  const start = useRef(0);
  const startedAt = useRef('');
  const lastKey = useRef<number | null>(null);
  const counters = useRef(emptyWritingMetrics());
  const editor = useRef<HTMLTextAreaElement>(null);
  const update = () => setMetrics({...counters.current});
  function countPause(now: number) {
    if (lastKey.current !== null && now - lastKey.current >= 2000) {
      counters.current.pauses++;
      lastKey.current = null;
      return true;
    }
    return false;
  }
  useEffect(() => {
    if (!recording) return;
    const timer = window.setInterval(() => {
      if (!live.current) return;
      const now = performance.now();
      setElapsedMs(Math.max(0,now-start.current));
      if (countPause(now)) update();
    },250);
    return () => window.clearInterval(timer);
  },[recording]);
  useEffect(() => { if(recording) editor.current?.focus(); },[recording]);
  function startSession() {
    if (completed && !window.confirm('Start a new session? Your previous text and report will be cleared. Download the report first if you need it.')) return;
    live.current=true; start.current=performance.now(); startedAt.current=new Date().toISOString();
    lastKey.current=null; counters.current=emptyWritingMetrics();
    setContent(''); setCompleted(null); setElapsedMs(0); update(); setRecording(true);
  }
  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if(!live.current) return;
    const now=performance.now(); countPause(now);
    counters.current.keyEvents++;
    if(e.key==='Backspace'||e.key==='Delete') counters.current.deletionKeyEvents++;
    lastKey.current=now; update();
  }
  function stopSession() {
    if(!live.current) return;
    const now=performance.now(); countPause(now); live.current=false;
    const duration=Math.max(0,now-start.current);
    setElapsedMs(duration); update();
    setCompleted({startedAt:startedAt.current,finishedAt:new Date().toISOString(),elapsedMs:duration,words:countWritingWords(editor.current?.value ?? content),...counters.current});
    setRecording(false);
  }
  function downloadReport() {
    if(!completed) return;
    try {
      const url=URL.createObjectURL(new Blob([formatWritingSessionReport(completed)],{type:'text/plain;charset=utf-8'}));
      const link=document.createElement('a');
      link.href=url; link.download='aidetector-writing-session-'+completed.startedAt.slice(0,10)+'.txt';
      document.body.appendChild(link); link.click(); link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),1000);
    } catch { toast.error('Unable to download the session report. Please try again.'); }
  }
  const words=completed?.words ?? countWritingWords(content);
  const seconds=Math.floor(elapsedMs/1000);
  const wpm=writingWordsPerMinute(words,elapsedMs);
  return <div className="pt-2 space-y-4">
    <div className="rounded-xl border border-border bg-muted/30 p-4 text-sm text-muted-foreground">
      <p className="font-semibold text-foreground">Document your writing process</p>
      <p className="mt-1">Record activity in this editor. These descriptive statistics do not verify human authorship or identify AI use. Different typing patterns and paste events are not evidence of misconduct. Reports are generated locally and exclude your written text.</p>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <Card className="lg:col-span-8 flex flex-col min-w-0 overflow-hidden">
        <CardHeader className="border-b border-border py-4"><CardTitle className="flex flex-wrap items-center justify-between gap-2 text-base"><span className="flex items-center gap-2"><PenTool className="h-4 w-4 text-primary"/>Writing editor</span><Badge variant={recording?'default':'secondary'}>{recording?'Recording':completed?'Completed':'Ready'}</Badge></CardTitle></CardHeader>
        <CardContent className="p-0 flex-1"><Textarea ref={editor} aria-label="Writing session text" className="min-h-[320px] resize-y rounded-none border-0 p-5 leading-relaxed" value={content} readOnly={!recording} placeholder={recording?'Write here…':completed?'':'Start monitoring to begin your writing session.'} onChange={e=>{if(live.current)setContent(e.target.value);}} onKeyDown={handleKeyDown} onPaste={()=>{if(live.current){counters.current.pasteEvents++;update();}}}/></CardContent>
        <div className="border-t border-border bg-muted/20 p-4 flex flex-wrap items-center justify-between gap-3"><div className="flex flex-wrap gap-4 text-sm text-muted-foreground"><span className="flex items-center gap-1.5"><FileText className="h-4 w-4"/>{words} words</span><span className="flex items-center gap-1.5"><Clock className="h-4 w-4"/>{Math.floor(seconds/60)}:{String(seconds%60).padStart(2,'0')}</span></div>
          {recording?<Button type="button" onClick={stopSession} variant="outline"><Square className="h-4 w-4 mr-2"/>Finish session</Button>:<Button type="button" onClick={startSession}><Play className="h-4 w-4 mr-2"/>{completed?'Start new session':'Start monitoring'}</Button>}
        </div>
      </Card>
      <div className="lg:col-span-4 min-w-0 space-y-4">
        <Card><CardHeader className="pb-3"><CardTitle className="flex items-center gap-2 text-base"><Activity className="h-4 w-4 text-primary"/>Session metrics</CardTitle></CardHeader><CardContent className="space-y-3"><dl className="grid grid-cols-2 gap-3">
          {[['Average WPM',wpm??'—'],['Key events',metrics.keyEvents],['Deletion keys',metrics.deletionKeyEvents],['Observed pauses',metrics.pauses],['Paste events',metrics.pasteEvents],['Final/current words',words]].map(([label,value])=><div key={label} className="rounded-lg border border-border bg-muted/20 p-3"><dt className="text-xs text-muted-foreground">{label}</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{value}</dd></div>)}
        </dl><p className="text-xs text-muted-foreground">Average WPM includes idle time and pasted text. Pauses count at most once per gap of at least two seconds after an editor key event. Key events are not character counts.</p></CardContent></Card>
        <Card><CardHeader className="pb-3"><CardTitle className="text-base">{completed?'Session report ready':'Writing session report'}</CardTitle></CardHeader><CardContent className="space-y-3"><p className="text-sm text-muted-foreground">{completed?'Download the measured activity from your completed session. This is a descriptive report, not an authorship certificate.':'Finish a session to download its recorded activity. No verification score is generated.'}</p><Button type="button" className="w-full" disabled={!completed} onClick={downloadReport}><Download className="h-4 w-4 mr-2"/>Download session report</Button></CardContent></Card>
      </div>
    </div>
  </div>;
}
