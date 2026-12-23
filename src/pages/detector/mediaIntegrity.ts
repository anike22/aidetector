// Local inspection only. No inference, persistence, entitlement or payment adapter.
type Kind = 'voice' | 'deepfake_image' | 'deepfake_video';
const messages = {
  unsupported: 'Unsupported media format',
  insufficient_quality: 'Insufficient evidence',
  failed: 'Unable to analyze this file',
  unavailable: 'Analysis unavailable',
} as const;
type Status = keyof typeof messages;
type Result = {
  status: Status; mediaType: Kind; classification: null; calibratedProbability: null;
  modelScore: null; model: null; evidence: []; analyzedFrames: 0;
  analyzedDurationSeconds: 0; analysisId: string;
};
export function validateResult(value: unknown): Result {
  const r = value as Result;
  if (!r || typeof r.status !== 'string' || !Object.prototype.hasOwnProperty.call(messages, r.status)
    || !['voice','deepfake_image','deepfake_video'].includes(r.mediaType)
    || r.classification !== null || r.calibratedProbability !== null || r.model !== null
    || r.modelScore !== null || !Array.isArray(r.evidence) || r.evidence.length
    || r.analyzedFrames !== 0 || r.analyzedDurationSeconds !== 0
    || typeof r.analysisId !== 'string' || !r.analysisId || Object.keys(r).length !== 10)
    throw new Error('Invalid local inspection');
  return r;
}

const modes = {
  voice: ['AI Voice Detector','PCM WAV · 16-bit · up to 60 seconds',12],
  deepfake_image: ['Deepfake Image Detector','PNG or JPEG · up to 12 megapixels',8],
  deepfake_video: ['Deepfake Video Detector','WebM or MP4 · up to 60 seconds and 1080p',24]
} as const;

function stillSize(b: Uint8Array, v: DataView) {
  if ([137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x)
    && v.getUint32(12)===0x49484452 && v.getUint32(b.length-8)===0x49454e44)
    return [v.getUint32(16), v.getUint32(20), 'image/png'] as const;
  if (v.getUint16(0)===0xffd8 && v.getUint16(b.length-2)===0xffd9) {
    for (let i=2; i+9<b.length && b[i]===255;) {
      const code=b[i+1], n=v.getUint16(i+2);
      if (n<2 || i+2+n>b.length || code===218) break;
      if (code===192 || code===194) return [v.getUint16(i+7),v.getUint16(i+5),'image/jpeg'] as const;
      i+=2+n;
    }
  }
  return null;
}

function contrast(source: CanvasImageSource) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const ctx=canvas.getContext('2d')!;
  ctx.drawImage(source,0,0,96,96);
  const pixels=ctx.getImageData(0,0,96,96).data;
  for (let i=4;i<pixels.length;i++)
    if (Math.abs(pixels[i]-pixels[i%4])>5) return true;
  return false;
}

export function mountMediaCheck(host: HTMLElement, kind: Kind) {
  const [title,formats,limit]=modes[kind];
  const root=document.createElement('section');
  root.style.cssText='padding:20px;border:1px solid #d8deed;border-radius:18px;background:white;color:#15203a;line-height:1.55;overflow-wrap:anywhere';
  host.replaceChildren(root);
  function add<K extends keyof HTMLElementTagNameMap>(tag:K, text='', parent:HTMLElement=root) {
    const node=document.createElement(tag);
    node.textContent=text;
    parent.append(node);
    return node;
  }
  add('h2',title).style.cssText='font-size:22px;font-weight:700;margin:0 0 8px';
  add('p','Authenticity analysis is unavailable. Check a file locally without uploading it or using credits.');
  add('p',formats+' · '+limit+' MiB maximum').style.cssText='font-size:14px;color:#475569;margin:12px 0';
  const input=add('input');
  input.type='file';
  input.setAttribute('aria-label','Choose a file for '+title);
  input.style.cssText='max-width:100%;font:inherit';
  const clear=add('button','Clear');
  clear.type='button';
  clear.style.cssText='background:#4338ca;color:white;border:0;border-radius:9px;padding:10px 18px;margin:10px 0;font:inherit;cursor:pointer';
  const preview=add('div');
  const output=add('div');
  output.setAttribute('role','status');
  output.setAttribute('aria-live','polite');
  output.style.cssText='padding:14px;background:#eef2ff;border-radius:12px;margin:12px 0';
  add('small','AI detection results are probabilistic and may contain errors. Review the available evidence before making decisions about a recording, image or video.');
  let current:AbortController|undefined;
  let url='';
  function reset(keepSelection=false) {
    current?.abort();
    preview.querySelectorAll('audio,video').forEach(el=>{
      const player=el as HTMLMediaElement;
      player.pause(); player.removeAttribute('src'); player.load();
    });
    if (url) URL.revokeObjectURL(url);
    url='';
    preview.replaceChildren();
    output.replaceChildren();
    if(!keepSelection) input.value='';
    clear.hidden=true;
  }
  reset();
  clear.onclick=()=>{reset();input.focus();};
  input.onchange=async()=>{
    const file=input.files?.[0];
    reset(true);
    if (!file) return;
    clear.hidden=false;
    const controller=current=new AbortController();
    const signal=controller.signal;
    let sampled=0;
    const finish=(status:Status,detail:string)=>{
      if(signal.aborted) return;
      const r=validateResult({mediaType:kind,status,analysisId:crypto.randomUUID(),model:null,
        classification:null,calibratedProbability:null,modelScore:null,evidence:[],
        analyzedDurationSeconds:0,analyzedFrames:0});
      output.replaceChildren();
      add('strong',messages[r.status],output);
      add('div',detail,output);
      add('small','No authenticity verdict or score. No credits used.',output);
    };
    const fail=()=>{
      if(signal.aborted) return;
      finish('failed','Decoding failed or timed out. '+(sampled?sampled+' frames sampled before interruption.':''));
      controller.abort();
      preview.replaceChildren();
      if(url) URL.revokeObjectURL(url);
      url='';
    };
    const timer=window.setTimeout(fail,15000);
    signal.addEventListener('abort',()=>window.clearTimeout(timer),{once:true});
    output.textContent='Reading media on this device…';
    try {
      if(!file.size) return finish('failed','The file is empty.');
      if(file.size>limit*1048576) return finish('unsupported','The file exceeds the size limit.');
      const data=await file.arrayBuffer();
      if(signal.aborted) return;
      const v=new DataView(data), b=new Uint8Array(data);
      if(b.length<16) return finish('failed','Incomplete file header.');
      const blob=(type:string)=>url=URL.createObjectURL(new Blob([data],{type}));
      if(kind==='voice') {
        if(v.getUint32(0)!==0x52494646 || v.getUint32(8)!==0x57415645)
          return finish('unsupported','Choose a PCM WAV recording.');
        if(v.getUint32(4,true)+8!==b.length) throw Error();
        let rate=0, channels=0, length=0;
        for(let i=12;i+8<=b.length;) {
          const tag=v.getUint32(i), n=v.getUint32(i+4,true);
          i+=8;
          if(i+n>b.length) throw Error();
          if(tag===0x666d7420) {
            if(rate || n<16 || v.getUint16(i,true)!==1 || v.getUint16(i+14,true)!==16)
              return finish('unsupported','Use 16-bit PCM.');
            channels=v.getUint16(i+2,true); rate=v.getUint32(i+4,true);
          }
          if(tag===0x64617461) { if(length) throw Error(); length=n; }
          i+=n+(n%2);
        }
        if(!length || !rate || !channels || length%(2*channels)) throw Error();
        if(channels>2 || rate<8000 || rate>48000 || length>120*channels*rate)
          return finish('unsupported','Use mono or stereo, 8–48 kHz, up to 60 seconds.');
        const src=blob('audio/wav');
        const audio=await new OfflineAudioContext(channels,1,rate).decodeAudioData(data);
        if(signal.aborted) return;
        if(audio.length*channels*2!==length || audio.numberOfChannels!==channels) throw Error();
        const player=add('audio','',preview);
        player.controls=true; player.src=src; player.style.width='100%';
        const wave=add('canvas','',preview);
        wave.width=480; wave.height=84; wave.style.width='100%';
        wave.setAttribute('aria-label','Peak amplitude of the decoded recording');
        wave.setAttribute('role','img');
        const ctx=wave.getContext('2d')!;
        ctx.fillStyle='#4338ca';
        let active=0, clipped=0;
        const peaks=new Float32Array(480);
        for(let c=0;c<channels;c++){
          const samples=audio.getChannelData(c);
          for(let i=0;i<samples.length;i++){
            const a=Math.abs(samples[i]), k=Math.floor(i*480/samples.length);
            peaks[k]=Math.max(peaks[k],a);
            if(a>0.001) active++;
            if(a>=0.999) clipped++;
          }
        }
        peaks.forEach((a,i)=>ctx.fillRect(i,42-41*a,1,Math.max(1,82*a)));
        const info=audio.duration.toFixed(2)+' s · '+rate+' Hz · '+channels+' channel(s). ';
        if(!active || audio.duration<1 || clipped>audio.length*channels/10)
          return finish('insufficient_quality',info+(!active?'Silent or near silent.':audio.duration<1?'Recording too short.':'Extensive peak clipping.'));
        return finish('unavailable',info+'Speech presence and synthesis were not assessed.');
      }
      if(kind==='deepfake_image') {
        const size=stillSize(b,v);
        if(!size) return finish('unsupported','Choose a complete PNG or JPEG.');
        const [w,h,type]=size;
        if(!w || !h || w*h>12000000 || Math.max(w,h)>8192)
          return finish('unsupported','Invalid or excessive image dimensions.');
        const img=add('img','',preview);
        img.alt='Selected image'; img.style.cssText='max-width:100%;max-height:280px;margin:auto';
        img.src=blob(type);
        await img.decode();
        if(signal.aborted) return;
        const info=w+' × '+h+' pixels. ';
        if(Math.min(w,h)<96 || !contrast(img))
          return finish('insufficient_quality',info+'Image quality is insufficient for a reliable facial manipulation assessment.');
        return finish('unavailable',info+'Face visibility and manipulation were not assessed.');
      }
      const type=v.getUint32(4)===0x66747970?'video/mp4':v.getUint32(0)===0x1a45dfa3?'video/webm':'';
      if(!type) return finish('unsupported','Choose a WebM or MP4 video.');
      const video=add('video','',preview);
      video.muted=true; video.playsInline=true;
      video.style.cssText='width:100%;max-height:280px';
      const wait=(event:string)=>new Promise<void>((resolve,reject)=>{
        const done=()=>{
          video.removeEventListener(event,success);
          video.removeEventListener('error',failure);
          signal.removeEventListener('abort',failure);
        };
        const success=()=>{done();resolve();};
        const failure=()=>{done();reject(Error());};
        video.addEventListener(event,success);
        video.addEventListener('error',failure);
        signal.addEventListener('abort',failure);
      });
      const ready=wait('loadedmetadata');
      video.preload='auto'; video.src=blob(type);
      await ready;
      const {duration,videoWidth:w,videoHeight:h}=video;
      if(!Number.isFinite(duration) || duration<=0 || duration>60 || !h || !w || w*h>2073600 || Math.max(w,h)>1920) {
        video.removeAttribute('src'); video.load(); video.remove();
        return finish('unsupported','A decodable video track within the listed limits is required.');
      }
      const count=Math.min(12,Math.max(3,Math.ceil(duration/3)));
      let varied=0;
      for(let i=0;i<count;i++){
        if(signal.aborted) return;
        const seek=wait('seeked');
        video.currentTime=duration*(i+0.5)/count;
        await seek;
        if(signal.aborted) return;
        if(contrast(video)) varied++;
        sampled++;
      }
      video.currentTime=0; video.controls=true;
      finish(varied?'unavailable':'insufficient_quality',duration.toFixed(2)+' s · '+w+' × '+h+' · '+sampled+
        ' frame samples checked for contrast. '+(varied?'':'No usable contrast in samples. ')+
        'No face tracking, audio or manipulation analysis.');
    } catch { fail(); }
    finally { window.clearTimeout(timer); }
  };
  return ()=>{reset();root.remove();};
}
