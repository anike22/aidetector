// Chrome-only interface for the existing website Humanizer pipeline.
const ChromeHumanizer = (() => {
  const DEFAULTS = Object.freeze({
    style:'standard',level:'balanced',tone:'neutral',audience:'general',readingLevel:'standard',
    preserveFacts:true,preserveKeywords:true,preserveCitations:true,preserveFormatting:true,preserveParagraphStructure:true,preserveTechnicalTerminology:true,
    shortenText:false,expandExplanations:false,reducePassiveVoice:false,increaseSentenceVariation:true,improveTransitions:true,removeRepetition:true,improveClarity:true,
    increaseEmotionalWarmth:false,reduceFormality:false,preserveBrandVoice:false,avoidContractions:false,allowContractions:false,useBritishEnglish:false,useAmericanEnglish:true,
    wordsToPreserve:'',wordsToAvoid:'',preferredTerminology:'',brandVoiceInstructions:'',additionalInstructions:'',styleReferenceSample:''
  });
  const OPTIONS = [
    ['style','Writing Style Mode',[['standard','Standard (General & Balanced)'],['academic','Academic (Scholarly & Citations)'],['professional','Professional (Executive & Formal)'],['conversational','Conversational (Engaging & Warm)'],['technical','Technical (Precise & Specialized)'],['marketing','Marketing (Persuasive & Value-Driven)']]],
    ['level','Humanization Level',['light','balanced','strong','advanced','custom']],
    ['tone','Writing Tone',['neutral','conversational','professional','academic','formal','friendly','persuasive','confident','empathetic','technical','journalistic','creative']],
    ['audience','Target Audience',['general','students','teachers','researchers','professionals','executives','customers','developers',['technical_experts','Technical Experts'],'children']],
    ['readingLevel','Reading Level',['simple','standard','intermediate','advanced','academic']]
  ];
  const LEVEL_HELP={light:'Improves grammar, fluency, and rhythm with minimal wording changes.',balanced:'Restructures sentences and improves naturalness while preserving style.',strong:'Makes deeper structural changes while preserving meaning and facts.',advanced:'Rewrites paragraphs more substantially.',custom:'Uses your specific configuration below.'};
  const GROUPS = [
    ['Style & Cadence', [['styleReferenceSample','Writing Style Reference Sample (Optional)','textarea'],['reducePassiveVoice','Reduce Passive Voice'],['increaseEmotionalWarmth','Emotional Warmth'],['reduceFormality','Reduce Formality'],['allowContractions','Allow Contractions'],['useBritishEnglish','British English'],['useAmericanEnglish','American English']]],
    ['Entity Preservation', [['wordsToPreserve','Locked Exact Terms (Comma-separated)','text'],['preserveFacts','Preserve Facts & Numbers'],['preserveKeywords','Preserve Keywords'],['preserveCitations','Preserve Citations ([1], [Smith])'],['preserveFormatting','Preserve Markdown Formatting'],['preserveParagraphStructure','Preserve Paragraphs'],['preserveTechnicalTerminology','Preserve Tech Terms & Code']]],
    ['Structure & Flow', [['shortenText','Shorten Text (Concise)'],['expandExplanations','Expand Explanations'],['increaseSentenceVariation','Sentence Variation'],['improveTransitions','Improve Transitions'],['removeRepetition','Remove Repetition'],['improveClarity','Improve Clarity']]],
    ['Custom Instructions', [['wordsToAvoid','Words to Avoid','text'],['preferredTerminology','Preferred Terminology','text'],['brandVoiceInstructions','Brand Voice Instructions','text'],['additionalInstructions','Additional Instructions','textarea']]]
  ];
  const SLOTS = [
    ['Most Faithful','Minimal changes, preserving exact structure while fixing robotic tones.','scale'],
    ['Most Natural','Balanced restructure for the most human-like conversational flow.','book'],
    ['Most Concise','Removes filler and redundancy for a sharper, clearer message.','zap']
  ];
  const METRICS=[['humanization_score','Overall Score',''],['ai_signal_after','AI Signal After','%'],['meaning_preservation_score','Meaning Preservation','%'],['naturalness_score','Naturalness','%']];
  const normalize = text => String(text??'').normalize('NFC').replace(/\s+/g,' ').trim();
  const isReady = (alt,source) => alt?.status==='Completed' && typeof alt.text==='string' && !!normalize(alt.text) && normalize(alt.text)!==normalize(source);
  const isTerminal = job => ['completed','partial','failed','cancelled'].includes(job?.status);
  const settingsPayload = settings => ({...DEFAULTS,...settings,lockedTerms:String(settings.wordsToPreserve??'').split(',').map(s=>s.trim()).filter(Boolean)});
  const node = (tag,cls,text) => {const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el;};
  const button = (label,fn,primary=false) => {const b=node('button',primary?'hz-primary':'hz-outline',label);b.type='button';b.addEventListener('click',fn);return b;};
  const link=(label,url)=>{const a=node('a','hz-outline',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;};
  const slotIcon=(kind)=>{
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('width','20');svg.setAttribute('height','20');svg.setAttribute('fill','none');svg.setAttribute('stroke','currentColor');svg.setAttribute('stroke-width','1.8');svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');svg.setAttribute('aria-hidden','true');
    const paths={scale:'M12 3v17m-5 1h10M4 7h16M6 7l-4 8h8L6 7Zm12 0-4 8h8l-4-8Z',book:'M12 6v15M3 4h4c2 0 4 1 5 3 1-2 3-3 5-3h4v14h-4c-2 0-4 1-5 3-1-2-3-3-5-3H3Z',zap:'M13 2 3 14h8l-1 8 11-12h-8l1-8Z'};
    const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',paths[kind]);svg.append(p);return svg;
  };
  async function invoke(action,payload,{baseUrl,getToken,handleHttpError,fetcher=fetch,timeoutMs=120000}){
    const token=await getToken();
    if(!token)throw new Error('Connect your AIDetector.cx account to continue.');
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),timeoutMs);
    try{
      const response=await fetcher(baseUrl+'/humanizer-pipeline',{
        method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+token,'x-timezone':Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC'},
        body:JSON.stringify({action,...payload}),signal:controller.signal
      });
      const result=await response.json().catch(()=>null);
      // The website pipeline returns a persisted job even on partial or failed processing.
      if(result?.job && (response.ok||['process_job','retry_missing_versions','retry_all'].includes(action)))return result.job;
      if(!response.ok){await handleHttpError(response.status,result,token);const e=new Error(result?.error||result?.message||'Humanizer request failed.');e.handled=true;throw e;}
      if(!result?.success||!result.job)throw new Error(result?.error||'The Humanizer did not return a job.');
      return result.job;
    }finally{clearTimeout(timer);}
  }
  function mount({root,baseUrl,getText,countWords,getToken,handleHttpError,showError,onBusy,onOpen}){
    let job=null,source='',busy=false,selected=null;
    const config=node('div','hz-config'),results=node('div','hz-results'),state=node('p','hz-state');
    const controls={};
    const header=node('div','hz-heading');header.append(node('h3','','Humanizer Configuration'),link('History','https://aidetector.cx/humanizer/history'));
    const form=node('fieldset','hz-fields');const grid=node('div','hz-config-grid');
    const levelHelp=node('small','hz-level-help',LEVEL_HELP.balanced);
    function field(key,label,options,type,container){
      const wrap=node('label','hz-field');wrap.append(node('span','',label));
      const input=node(options?'select':type==='textarea'?'textarea':'input','hz-control');input.name=key;
      if(options){for(const item of options){const [value,caption]=Array.isArray(item)?item:[item,item.charAt(0).toUpperCase()+item.slice(1)];const option=node('option','',caption);option.value=value;input.append(option);}}
      else if(type!=='textarea')input.type=type||'checkbox';
      if(!options&&!type){wrap.className='hz-check';input.checked=!!DEFAULTS[key];wrap.replaceChildren(input,node('span','',label));}
      else{input.value=DEFAULTS[key]??'';wrap.append(input);}
      controls[key]=input;container.append(wrap);
      if(key==='level'){wrap.append(levelHelp);input.addEventListener('change',()=>{levelHelp.textContent=LEVEL_HELP[input.value]||'';});}
      return input;
    }
    for(const [key,label,options] of OPTIONS)field(key,label,options,null,grid);
    const advanced=node('details','hz-advanced');advanced.append(node('summary','','Advanced Controls'));
    for(const [label,fields] of GROUPS){const group=node('details','hz-group');group.append(node('summary','',label));const body=node('div','hz-group-body');for(const [key,caption,type] of fields)field(key,caption,null,type,body);group.append(body);advanced.append(group);}
    controls.useBritishEnglish.addEventListener('change',()=>{if(controls.useBritishEnglish.checked)controls.useAmericanEnglish.checked=false;});
    controls.useAmericanEnglish.addEventListener('change',()=>{if(controls.useAmericanEnglish.checked)controls.useBritishEnglish.checked=false;});
    const actions=node('div','hz-actions');
    function reset(){for(const [key,input] of Object.entries(controls)){if(input.type==='checkbox')input.checked=!!DEFAULTS[key];else input.value=DEFAULTS[key]??'';}levelHelp.textContent=LEVEL_HELP.balanced;}
    function settings(){return settingsPayload(Object.fromEntries(Object.entries(controls).map(([k,input])=>[k,input.type==='checkbox'?input.checked:input.value])));}
    const generate=button('Generate 3 Versions',()=>runNew(),true);
    actions.append(button('Reset',reset),generate);form.append(grid,advanced,actions);config.append(header,form);
    root.replaceChildren(config,state,results);root.hidden=true;results.hidden=true;state.setAttribute('role','status');state.setAttribute('aria-live','polite');
    const call=(action,payload)=>invoke(action,payload,{baseUrl,getToken,handleHttpError});
    const updateBusy=value=>{busy=value;form.disabled=value;onBusy(value);};
    function open(){if(busy)return;root.hidden=false;document.body.classList.add('humanizer-open');config.hidden=false;onOpen();}
    function hide(){if(busy)return false;root.hidden=true;document.body.classList.remove('humanizer-open');return true;}
    function report(err){if(!err?.handled)showError(err?.name==='AbortError'?'The request timed out. Check saved results before retrying.':err?.message||'Humanizer failed. Please try again.');}
    async function copy(text,b){try{await navigator.clipboard.writeText(text);b.textContent='Copied';setTimeout(()=>{b.textContent='Copy Text';},1800);}catch{showError('Unable to copy text. Select the preview to copy manually.');}}
    function render(current){
      job=current;results.hidden=false;results.replaceChildren();config.hidden=true;
      const validCount=SLOTS.filter(([type])=>isReady(job.alternatives?.find(a=>a.alternative_type===type),source)).length;
      const top=node('div','hz-heading');top.append(node('h3','','Select Best Version'),link('History','https://aidetector.cx/humanizer/history'));results.append(top,node('p','hz-subtitle',validCount===3?'We generated three distinct alternatives for your text. Copy any version directly or select your favorite.':validCount+' of 3 versions ready. Failed or unchanged versions cannot be selected.'));
      if(validCount===3&&job.saved===true)results.append(node('p','hz-saved','All 3 versions auto-saved'));
      const cards=node('div','hz-cards');
      for(const [type,description,icon] of SLOTS){
        const alt=job.alternatives?.find(a=>a.alternative_type===type);
        const ready=isReady(alt,source);
        const card=node('article','hz-card');const head=node('div','hz-card-header'),name=node('h4','hz-card-name');name.append(slotIcon(icon),node('span','',type));head.append(name,node('p','hz-description',description),node('span',ready?'hz-status hz-completed':'hz-status',ready?'Completed':alt?.status==='Completed'?'Validation Failed':alt?.status||'Pending'));card.append(head);
        if(ready){
          const metrics=node('div','hz-metrics');
          for(const [key,label,suffix] of METRICS){const val=alt.scores?.[key];const actual=typeof val==='number'&&Number.isFinite(val)&&val>=0&&val<=100;const cell=node('div','hz-metric');const rating=key==='ai_signal_after'?100-val:val;cell.append(node('span','',label),node('strong',actual?(rating>=90?'hz-green':rating>=70?'hz-amber':'hz-red'):'',actual?String(val)+suffix:'—'));metrics.append(cell);}
          card.append(metrics,node('div','hz-preview-label','PREVIEW'),node('pre','hz-preview',alt.text));
          const buttons=node('div','hz-card-actions');let copyButton;copyButton=button('Copy Text',()=>copy(alt.text,copyButton));const final=button('Select as Final',()=>choose(type,alt.text),true);buttons.append(copyButton,final);card.append(buttons);
        }else{
          card.append(node('p','hz-unavailable',alt?.status==='Completed'?'No changed text was returned. This version cannot be used.':alt?.error_message|| (isTerminal(job)?'This version could not be generated.':'Generating this version…')));
        }
        cards.append(card);
      }
      results.append(cards);
      const bottom=node('div','hz-actions');bottom.append(button('Return to Input',()=>{if(busy)return;results.hidden=true;config.hidden=false;state.textContent='';}));
      if(job.job_id&&isTerminal(job)&&validCount<3)bottom.append(button(validCount?'Retry Missing Versions':'Retry All',()=>retry(validCount?'retry_missing_versions':'retry_all'),true));
      if(job.job_id){if(!isTerminal(job))bottom.append(button('Refresh Results',()=>refresh()));bottom.append(link('Open on AIDetector.cx','https://aidetector.cx/humanizer/alternatives/'+encodeURIComponent(job.job_id)));}
      results.append(bottom);
    }
    async function recover(err){
      if(job?.job_id&&!err?.handled){
        try{const latest=await call('get_job',{job_id:job.job_id});render(latest);state.textContent=isTerminal(latest)?'':'Processing is still in progress. Refresh results or open the website to continue.';return;}catch{}
      }
      report(err);
    }
    async function runNew(){
      if(busy)return;
      source=getText().trim();if(source.length<10||source.length>50000||countWords(source)>1200){showError('Enter at least 10 characters and no more than 1,200 words (50,000 characters).');return;}
      job=null;selected=null;results.hidden=true;results.replaceChildren();updateBusy(true);state.textContent='Creating your humanization job…';
      try{
        const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(source));
        const text_hash=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
        job=await call('create_job',{text:source,settings:settings(),text_hash});
        if(!job?.job_id)throw new Error('The Humanizer did not return a job ID.');
        state.textContent='Generating Most Faithful, Most Natural and Most Concise…';
        const processed=await call('process_job',{job_id:job.job_id});render(processed);state.textContent='';
      }catch(err){await recover(err);}finally{updateBusy(false);}
    }
    async function retry(action){if(busy||!job?.job_id)return;updateBusy(true);state.textContent='Retrying versions…';try{render(await call(action,{job_id:job.job_id}));state.textContent='';}catch(err){await recover(err);}finally{updateBusy(false);}}
    async function refresh(){if(busy||!job?.job_id)return;updateBusy(true);try{render(await call('get_job',{job_id:job.job_id}));state.textContent='';}catch(err){report(err);}finally{updateBusy(false);}}
    async function choose(type,text){
      if(busy||!job?.job_id||!isReady(job.alternatives?.find(a=>a.alternative_type===type),source))return;
      updateBusy(true);state.textContent='Selecting your final version…';
      try{const final=await call('select_alternative',{job_id:job.job_id,alternative_type:type});if(normalize(final.humanized_text)!==normalize(text))throw new Error('The selected version could not be verified.');selected=type;results.replaceChildren(node('h3','','Selected Final Version'),node('p','hz-saved',selected),node('pre','hz-final-text',final.humanized_text));const actions=node('div','hz-actions');let b;b=button('Copy Text',()=>copy(final.humanized_text,b),true);actions.append(button('Compare Versions',()=>render(job)),b,link('Open Final Result','https://aidetector.cx/humanizer/result/'+encodeURIComponent(job.job_id)));results.append(actions);state.textContent='';}catch(err){report(err);}finally{updateBusy(false);}
    }
    return {open,hide};
  }
  return {mount,invoke,DEFAULTS,OPTIONS,GROUPS,SLOTS,METRICS,isReady,settingsPayload};
})();
