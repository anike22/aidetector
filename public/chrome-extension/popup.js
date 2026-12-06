document.addEventListener('DOMContentLoaded', () => {
  const inputText = document.getElementById('inputText');
  const btnDetect = document.getElementById('btnDetect');
  const btnHumanize = document.getElementById('btnHumanize');
  const btnGetPageText = document.getElementById('btnGetPageText');
  const resultBox = document.getElementById('resultBox');
  const resultTitle = document.getElementById('resultTitle');
  const resultText = document.getElementById('resultText');
  const btnCopy = document.getElementById('btnCopy');
  const contextArea = document.getElementById('contextArea');
  const loading = document.getElementById('loading');
  const errorBox = document.getElementById('error');
  const disconnectedBox = document.getElementById('disconnected');
  const mainUI = document.getElementById('mainUI');
  const btnConnect = document.getElementById('btnConnect');

  const MAX_WORDS = 1200;
  const wordCount = document.getElementById('wordCount');
  const countWords = (value) => value.trim() ? value.trim().split(/\s+/).length : 0;
  const updateWordCount = () => {
    const count = countWords(inputText.value);
    wordCount.textContent = count.toLocaleString() + ' / 1,200 words';
    wordCount.style.color = count > MAX_WORDS ? '#b91c1c' : '#64748b';
  };
  inputText.addEventListener('input', updateWordCount);
  let authToken = null;
  const API_URL = 'https://opivtrfgurwndilnbfmm.supabase.co/functions/v1';

  const disconnectUI = (reason = null) => {
    const notice=document.getElementById('sessionNotice');
    notice.textContent=reason==='inactivity'?'Your session has expired due to inactivity. Please sign in again.':'';
    notice.hidden=reason!=='inactivity';
    authToken=null;
    disconnectedBox.style.display='block';
    mainUI.style.display='none';
    resultBox.classList.remove('visible');
    resultText.replaceChildren();
  };
  const openLogin=()=>chrome.runtime.sendMessage({action:'auth_connect'}).then(result=>{if(!result?.ok)throw Error(result?.error||'Unable to open AIDetector.cx login.');}).catch(error=>{document.getElementById('signInMessage').textContent=error.message;});
  btnConnect.addEventListener('click',openLogin);
  document.getElementById('btnLogout').addEventListener('click',async()=>{
    await chrome.runtime.sendMessage({action:'auth_logout'});disconnectUI();
  });
  chrome.storage.onChanged.addListener((changes,area)=>{
    if(area==='local' && changes.extensionAuth && !changes.extensionAuth.newValue){
      chrome.storage.local.get('extensionLogoutReason').then(({extensionLogoutReason})=>disconnectUI(extensionLogoutReason)).catch(()=>disconnectUI());
    }else if(area==='local' && changes.extensionAuth?.newValue && !changes.extensionAuth.oldValue && !authToken){
      // Refresh the popup only after a successful website session handoff.
      window.location.reload();
    }
  });
  let popupActivityAt=0;
  for(const type of ['pointerdown','keydown','wheel','pointermove'])document.addEventListener(type,event=>{
    if(event.isTrusted && Date.now()-popupActivityAt>=15000){popupActivityAt=Date.now();chrome.runtime.sendMessage({action:'auth_activity'}).catch(()=>{});}
  },{passive:true});
  // The worker enforces expiry before returning a token, including after browser restart.
  chrome.runtime.sendMessage({action:'auth_get'}).then(async session=>{
    if(!session?.ok){disconnectedBox.style.display='block';mainUI.style.display='none';document.getElementById('signInMessage').textContent=session?.error||'Unable to check your session. Reopen the extension to retry.';return;}
    if(!session.connected){disconnectUI(session.reason);return;}
    authToken=session.token;
    disconnectedBox.style.display='none';
    mainUI.style.display='block';
    const result=await chrome.storage.local.get('pendingDetection');
      if (result.pendingDetection) {
        inputText.value = result.pendingDetection.text;
        updateWordCount();
        inputText.scrollTop = 0;
        if (result.pendingDetection.title || result.pendingDetection.url) {
          contextArea.textContent = `Source: ${result.pendingDetection.title || result.pendingDetection.url}`;
          contextArea.title = result.pendingDetection.url || '';
          contextArea.style.display = 'block';
        }
        chrome.storage.local.remove('pendingDetection');
        setTimeout(() => {
          (result.pendingDetection.action === 'humanize' ? btnHumanize : btnDetect).click();
        }, 100);
      } else {
        getPageText('getSelectedText');
      }
  }).catch(disconnectUI);

  const getPageText = (actionType) => {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs[0]) {
        chrome.tabs.sendMessage(tabs[0].id, { action: actionType }, (response) => {
          if (!chrome.runtime.lastError && response && response.text && response.text.trim()) {
            inputText.value = response.text.trim();
            updateWordCount();
            inputText.scrollTop = 0; // Scroll to top
            
            // Always show context if we auto-extracted
            if (response.title || response.url) {
              contextArea.textContent = `Source: ${response.title || response.url}`;
              contextArea.title = response.url || '';
              contextArea.style.display = 'block';
            }
          } else if (actionType === 'getPageText') {
            inputText.value = "";
            updateWordCount();
            showError("No readable text found on this page. Please select text or paste manually.", false);
          }
        });
      }
    });
  };

  btnGetPageText.addEventListener('click', () => {
    inputText.value = '';
    updateWordCount();
    contextArea.style.display = 'none';
    getPageText('getPageText');
  });

  const showError = (msg, reconnect = false) => {
    errorBox.style.cssText = '';
    errorBox.replaceChildren();
    const message = document.createElement('div');
    message.textContent = msg || 'Something went wrong. Please try again.';
    errorBox.appendChild(message);

    const reconnectButton = document.createElement('button');
    reconnectButton.id = 'btnReconnect';
    reconnectButton.type = 'button';
    reconnectButton.textContent = 'Reconnect / Check Login';
    reconnectButton.style.cssText = 'margin-top:8px; width:100%; background:#ef4444; color:white; border:none; padding:6px; border-radius:4px;';
    reconnectButton.addEventListener('click', () => {
      openLogin();
    });
    if (reconnect) errorBox.appendChild(reconnectButton);
    errorBox.style.display = 'block';
    resultBox.classList.remove('visible');
  };

  const showCapacityNotice = (payload) => {
    errorBox.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = payload.title || 'Free capacity reached for now.';
    const detail = document.createElement('p');
    detail.textContent = payload.detail || 'High demand has used up our shared free pool. Free checks reopen when capacity resets, or you can View Plans for more access.';
    detail.style.margin = '8px 0';
    const plans = document.createElement('button');
    plans.type = 'button';
    plans.textContent = 'View Plans';
    plans.style.cssText = 'width:100%; background:#2563eb; color:white; border:none; padding:8px; border-radius:6px;';
    plans.addEventListener('click', () => chrome.tabs.create({ url: 'https://aidetector.cx/pricing' }));
    errorBox.append(heading, detail, plans);
    errorBox.style.cssText = 'display:block;color:#92400e;background:#fffbeb;border-color:#fde68a;';
    resultBox.classList.remove('visible');
  };

  // Distinguish renewable limits from paid-only features and non-billing errors.
  const creditNoticeFor = (status, payload) => {
    if (![402, 403, 429].includes(status) || !payload || typeof payload !== 'object') return null;
    const code = String(payload.errorCode || payload.error_code || '').toUpperCase();
    const message = [payload.error, payload.message, payload.detail, payload.details].filter(v => typeof v === 'string').join(' ');
    const daily = /^(?:DAILY_(?:LIMIT|CREDIT|CREDITS|QUOTA|CHECKS)(?:_EXCEEDED|_EXHAUSTED|_REACHED)?|FREE_DAILY_LIMIT(?:_REACHED)?|DAILY_USAGE_LIMIT)$/.test(code)
      || /daily (?:free )?(?:credit[s]?|check[s]?|quota|limit|allowance|usage).*?(?:used|exhaust|reach|exceed|limit)|(?:reach|exhaust|exceed).*?daily (?:limit|quota|credit|check)/i.test(message);
    const rawReset = payload.reset_at || payload.resetAt;
    const reset = typeof rawReset === 'string' ? Date.parse(rawReset) : NaN;
    const hasReset = Number.isFinite(reset) && reset > Date.now();
    const billing = daily || /^(?:UPGRADE_REQUIRED|TRIAL_EXHAUSTED|CREDITS_EXHAUSTED|INSUFFICIENT_CREDITS|PLAN_REQUIRED|CREDIT_LIMIT_REACHED|FREE_LIMIT_REACHED)$/.test(code)
      || payload.upgrade_required === true
      || /(?:active (?:pro |paid )?subscription|requires (?:a |an )?(?:pro|paid|business)|insufficient credits|credits? (?:exhausted|used up)|upgrade (?:your plan|to continue)|trial checks used)/i.test(message);
    if (!billing) return null;
    if (daily || hasReset) {
      const resetText = hasReset ? ' Your next reset is ' + new Date(reset).toLocaleString(undefined, {dateStyle:'medium',timeStyle:'short'}) + '.' : '';
      return {title:daily?'Daily credit limit reached':'Credit limit reached',detail:'Upgrade your plan for more access, or wait for your credits to reset.' + resetText};
    }
    if (/^(?:TRIAL_EXHAUSTED|CREDITS_EXHAUSTED|INSUFFICIENT_CREDITS)$/.test(code)) {
      return {title:'Credits exhausted',detail:'Upgrade your plan or add credits to continue. If your allowance renews, you can also wait for its next reset.'};
    }
    return {title:'Upgrade to continue',detail:'Upgrade your plan for more access. If you have reached a daily credit limit, you can also wait for your allowance to reset.'};
  };

  const showCreditNotice = (notice) => {
    errorBox.replaceChildren();
    const heading = document.createElement('strong');
    heading.textContent = notice.title;
    const detail = document.createElement('p');
    detail.textContent = notice.detail;
    detail.style.margin = '8px 0';
    const upgrade = document.createElement('button');
    upgrade.type = 'button';
    upgrade.textContent = 'View Plans / Upgrade';
    upgrade.style.cssText = 'width:100%; background:#2563eb; color:white; border:none; padding:8px; border-radius:6px;';
    upgrade.addEventListener('click', () => chrome.tabs.create({ url: 'https://aidetector.cx/pricing' }));
    errorBox.append(heading, detail, upgrade);
    errorBox.style.cssText = 'display:block;color:#92400e;background:#fffbeb;border-color:#fde68a;';
    resultBox.classList.remove('visible');
  };

  const getApiErrorMessage = async (response) => {
    const raw = await response.text().catch(() => '');
    let message = '';
    if (raw) {
      try {
        const payload = JSON.parse(raw);
        message = payload.message || payload.error_description || payload.error || payload.details || payload.hint;
        if (typeof message !== 'string') message = '';
      } catch (_) {
        message = raw.trim();
      }
    }

    if (response.status === 401) {
      return message || 'Your session has expired. Reconnect your AIDetector.cx account and try again.';
    }
    if (response.status === 403) {
      return message || 'Your account does not have enough free checks or credits for this action. Please review your plan or credits.';
    }
    if (response.status === 429) {
      return message || 'Too many requests. Please wait a moment and try again.';
    }
    if (response.status >= 500) {
      return message || 'AIDetector.cx is temporarily unavailable. Please try again shortly.';
    }
    return message || `Request failed (HTTP ${response.status}). Please try again.`;
  };

  // Display only data from the completed detector request. Never synthesize scores.
  const renderDetectionDetails = (data) => {
    const make = (tag, className, content) => {
      const element = document.createElement(tag);
      if (className) element.className = className;
      if (content !== undefined) element.textContent = String(content);
      return element;
    };
    const validScore = value => typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 100;
    const panel = make('div', 'detection-details');
    const overview = make('div', 'detection-overview');
    overview.append(make('span', 'detection-label', 'AI Probability'));
    const score = make('strong', 'detection-score', data.aiProbability + '%');
    score.style.color = data.aiProbability > 50 ? '#b91c1c' : '#047857';
    overview.append(score);
    panel.append(overview);

    const metrics = make('dl', 'detection-metrics');
    const metric = (label, value) => {
      if (value === undefined || value === null) return;
      const item = make('div', 'detection-metric');
      item.append(make('dt', '', label), make('dd', '', value));
      metrics.append(item);
    };
    if (validScore(data.confidenceScore)) metric('Confidence', data.confidenceScore + '%');
    if (typeof data.riskLevel === 'string' && data.riskLevel.trim()) metric('Risk level', data.riskLevel);
    const sentences = Array.isArray(data.sentences) ? data.sentences.filter(item => item && typeof item.text === 'string' && item.text.trim()) : [];
    // The existing API may repeat its document-level metrics in every sentence.
    // Show these as reported metrics, not independently calculated sentence scores.
    for (const [label, key] of [['Perplexity score', 'perplexityScore'], ['Burstiness score', 'burstinessScore']]) {
      if (validScore(data[key])) metric(label, data[key] + ' / 100');
      else if (sentences.length && sentences.every(item => validScore(item[key]) && item[key] === sentences[0][key])) {
        metric(label, sentences[0][key] + ' / 100');
      }
    }
    if (metrics.children.length) panel.append(metrics);

    const evidence = (label, value) => {
      if (!value || typeof value !== 'object') return;
      const indicators = Array.isArray(value.indicators) ? value.indicators.filter(item => typeof item === 'string' && item.trim()) : [];
      if (!validScore(value.score) && !indicators.length) return;
      const section = make('section', 'detection-section');
      section.append(make('h3', '', label));
      if (validScore(value.score)) section.append(make('p', 'detection-evidence-score', 'Reported score: ' + value.score + '%'));
      if (indicators.length) {
        const list = make('ul', 'detection-evidence');
        for (const indicator of indicators) list.append(make('li', '', indicator));
        section.append(list);
      }
      panel.append(section);
    };
    evidence('Human-writing evidence', data.humanEvidence);
    evidence('AI-writing evidence', data.aiEvidence);

    if (sentences.length) {
      const section = make('details', 'detection-section detection-sentences');
      section.append(make('summary', '', 'Sentence details (' + sentences.length + ')'));
      const shared = sentences.every(item => validScore(item.aiProbability) && item.aiProbability === data.aiProbability);
      if (shared) section.append(make('p', 'detection-note', 'The API reports the overall AI probability for each sentence, not an independent sentence-level assessment.'));
      const list = make('ol', 'detection-sentence-list');
      for (const item of sentences) {
        const row = make('li', 'detection-sentence');
        row.append(make('p', '', item.text.trim()));
        const scores = [];
        if (validScore(item.aiProbability)) scores.push((shared ? 'Overall AI probability: ' : 'Reported AI probability: ') + item.aiProbability + '%');
        if (validScore(item.perplexityScore)) scores.push('Perplexity: ' + item.perplexityScore);
        if (validScore(item.burstinessScore)) scores.push('Burstiness: ' + item.burstinessScore);
        if (scores.length) row.append(make('div', 'detection-note', scores.join(' · ')));
        list.append(row);
      }
      section.append(list);
      panel.append(section);
    }
    if (!metrics.children.length && panel.children.length === 1) panel.append(make('p', 'detection-note', 'No additional analysis was returned for this check.'));
    panel.append(make('p', 'detection-note', 'AI detection is an estimate, not proof of authorship.'));
    resultText.replaceChildren(panel);
  };

  // Render the authoritative refined endpoint results, not a second local score.
  const renderWebsiteAnalysis = ({ balanced: report, strict }) => {
    const node = (tag, cls, text) => {
      const el = document.createElement(tag);
      if (cls) el.className = cls;
      if (text !== undefined) el.textContent = String(text);
      return el;
    };
    const panel = node('div', 'detection-details');
    const section = (title, expandable = false) => {
      const el = node(expandable ? 'details' : 'section', 'detection-section');
      el.append(node(expandable ? 'summary' : 'h3', '', title));
      panel.append(el);
      return el;
    };
    const paragraph = (parent, text, cls = '') => {
      if (typeof text === 'string' && text.trim()) parent.append(node('p', cls, text));
    };
    const bullets = (parent, items) => {
      if (!Array.isArray(items) || !items.length) return;
      const ul = node('ul', 'detection-evidence');
      for (const item of items) if (typeof item === 'string') ul.append(node('li', '', item));
      parent.append(ul);
    };
    const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100;
    const metric = (parent, label, value, suffix = '') => {
      if (value === undefined || value === null) return;
      const row = node('div', 'detection-metric');
      row.append(node('dt', '', label), node('dd', '', String(value) + suffix));
      parent.append(row);
    };
    const bar = (parent, label, value, color) => {
      if (!valid(value)) return;
      const line = node('div', 'website-score-line');
      line.append(node('span', '', label), node('strong', '', value + '%'));
      const track = node('div', 'website-score-track');
      const fill = node('div', 'website-score-fill');
      fill.style.width = value + '%';
      fill.style.backgroundColor = color;
      track.append(fill);
      parent.append(line, track);
    };
    const humanColor = '#047857', aiColor = '#b91c1c', mixedColor = '#b45309';
    const pretty = value => typeof value === 'string' ? value.replace(/-/g, ' ') : '';
    const overall = report.overall;
    // Presentation only: both authoritative mode results stay independent.
    const comparison = node('div', 'dual-mode-grid');
    const modeCard = (title, variant, description, score, verdict) => {
      const card = node('section', 'mode-card mode-card-' + variant);
      card.append(node('h3', 'mode-title', title));
      paragraph(card, description, 'mode-description');
      const hero = node('div', 'detection-overview mode-score');
      hero.append(node('span', 'detection-label', 'AI Probability'),
        node('strong', 'detection-score', score + '%'),
        node('strong', 'mode-verdict', verdict));
      card.append(hero);
      comparison.append(card);
      return card;
    };
    const balanced = modeCard('Balanced Detector — Recommended', 'balanced',
      'Balanced accuracy and reduced false positives.', overall.aiProbability,
      overall.verdictLabel || pretty(overall.verdict));
    bar(balanced, 'AI', overall.aiProbability, aiColor);
    bar(balanced, 'Human', overall.humanProbability, humanColor);
    bar(balanced, 'Mixed', overall.mixedProbability, mixedColor);
    const high = modeCard('High-Sensitivity Analysis — Strict', 'strict',
      'Flags weaker AI-like patterns.', strict.ai, strict.risk + ' Risk');
    bar(high, 'AI', strict.ai, aiColor);
    bar(high, 'Human', strict.human, humanColor);
    paragraph(high, 'Two categories only: AI and Human.', 'mode-note');
    panel.append(comparison);
    const details = section('Balanced Analysis Details');
    const metrics = node('dl', 'detection-metrics');
    metric(metrics, 'Risk level', overall.riskLevel);
    metric(metrics, 'Confidence', overall.confidence, '%');
    metric(metrics, 'Confidence level', overall.confidenceLevel);
    metric(metrics, 'Language', report.language?.primary?.name);
    metric(metrics, 'Content type', report.contentType);
    metric(metrics, 'Word count', report.textSufficiency?.wordCount);
    details.append(metrics);
    if (report.textSufficiency?.status && report.textSufficiency.status !== 'ok') paragraph(details, 'Text is ' + report.textSufficiency.status + '. Min recommended: ' + report.textSufficiency.minRecommended + ' words.', 'detection-note');
    const strictDetails = section('High-Sensitivity Analysis Details', true);
    paragraph(strictDetails, 'This detector is intentionally more sensitive and may flag polished, formal or heavily edited human writing. It is not inherently more accurate.', 'detection-note');
    if (strict.recommendations?.length) {
      strictDetails.append(node('strong', '', 'Engine Signals'));
      bullets(strictDetails, strict.recommendations);
    }
    const diff = Math.abs(overall.aiProbability - strict.ai);
    const bHuman = overall.aiProbability < 40, bAi = overall.aiProbability >= 65;
    const aHuman = strict.ai < 40, aAi = strict.ai >= 65;
    const humanVerdicts = ['likely-human', 'mostly-human-ai-assisted'];
    const aiVerdicts = ['likely-ai', 'mostly-ai-human-edited'];
    if (diff >= 25 || (bHuman && aAi) || (bAi && aHuman) || (humanVerdicts.includes(overall.verdict) && strict.ai >= 60) || (aiVerdicts.includes(overall.verdict) && aHuman) || (overall.verdict === 'mixed' && aAi)) {
      const disagreement = section('Detectors reached different conclusions');
      paragraph(disagreement, 'The detectors reached different conclusions because they use different scoring and calibration methods.');
      paragraph(disagreement, 'Use the Balanced Detector as the primary result. Treat High-Sensitivity Analysis — Strict as an additional warning signal rather than conclusive proof.');
    }
    if (report.warnings?.length) {
      const warnings = section('Warnings');
      bullets(warnings, report.warnings.map(w => w.message));
    }
    const explanations = section('Result Explanation & Factors');
    explanations.append(node('h3', '', 'Simple Overview'));
    paragraph(explanations, report.explanation.simple);
    const technical = node('details', 'detection-section');
    technical.append(node('summary', '', 'Technical Details'));
    paragraph(technical, report.explanation.technical || 'Technical details are not available for this result.');
    explanations.append(technical);
    if (report.explanation.factors?.length) {
      const factors = node('ul', 'detection-evidence');
      for (const f of report.explanation.factors) {
        const li = node('li', '', f.label + ' · ' + f.impact);
        li.style.color = f.direction === 'ai' ? aiColor : f.direction === 'human' ? humanColor : mixedColor;
        factors.append(li);
      }
      explanations.append(factors);
    }
    if (report.linguisticProfile && report.statisticalProfile) {
      const linguistic = section('Linguistic Metrics', true);
      const lp = report.linguisticProfile, sp = report.statisticalProfile;
      // Exact display formulas from AITextDetector.tsx, not detection recalibration.
      const readability = Math.min(100, Math.max(20, Math.round(60 - lp.avgSentenceLength * 1.5 + lp.lexicalDiversity * 40)));
      const stats = [['Readability', readability], ['Burstiness (Human trait)', Math.round(sp.burstiness * 100)], ['Predictability (AI trait)', Math.round(sp.tokenPredictability * 100)], ['Complexity variance', Math.min(100, Math.round(lp.sentenceLengthVariance * 3))]];
      const dl = node('dl', 'detection-metrics');
      for (const [label, value] of stats) if (valid(value)) metric(dl, label, value, '/100');
      linguistic.append(dl);
    }
    const pattern = section('Pattern Profile', true);
    const family = report.modelFamilies?.[0];
    if (family) {
      paragraph(pattern, family.family + ' · ' + family.probability + '% Match');
      paragraph(pattern, family.signals?.[0]);
    } else paragraph(pattern, 'No strong pattern signal detected.');
    if (report.humanization) {
      const humanization = section('Humanization Signal', true);
      paragraph(humanization, report.humanization.detected ? report.humanization.confidence + '%' : 'None');
      paragraph(humanization, report.humanization.explanation);
    }
    if (report.paragraphs?.length) {
      const timeline = section('Paragraph Timeline', true);
      report.paragraphs.forEach((p, i) => bar(timeline, 'Paragraph ' + (i + 1) + ': ' + pretty(p.verdict), p.aiProbability, p.verdict === 'likely-ai' || p.verdict === 'mostly-ai-human-edited' ? aiColor : p.verdict === 'mixed' ? mixedColor : humanColor));
    }
    const flagged = section('Flagged Passages', true);
    if (report.highlights?.length) for (const h of report.highlights.slice(0, 6)) {
      const row = node('div', 'detection-sentence');
      row.append(node('strong', '', pretty(h.verdict) + ' · ' + h.confidence + '% confidence'));
      paragraph(row, h.text);
      paragraph(row, h.reason, 'detection-note');
      flagged.append(row);
    } else paragraph(flagged, 'No passages have sufficiently strong local evidence to highlight confidently. The sentence and paragraph analysis remains available above.');
    if (report.limitations?.length) {
      const limits = section('Limitations & Interpretation');
      bullets(limits, report.limitations);
    }
    if (Array.isArray(report.sentences)) {
      const sentences = section('Sentence-Level Analysis (' + report.sentences.length + ')', true);
      const filter = node('select', 'website-sentence-filter');
      filter.setAttribute('aria-label', 'Filter sentences');
      for (const [value, label] of [['all', 'All sentences'], ['likely-human', 'Likely human'], ['mixed', 'Mixed'], ['likely-ai', 'Likely AI']]) {
        const option = node('option', '', label + ' (' + (value === 'all' ? report.sentences.length : report.sentences.filter(x => x.verdict === value).length) + ')');
        option.value = value;
        filter.append(option);
      }
      sentences.append(filter);
      const list = node('div', '');
      const renderSentences = () => {
        list.replaceChildren();
        for (const item of report.sentences.filter(x => filter.value === 'all' || x.verdict === filter.value)) {
          const row = node('div', 'detection-sentence');
          const highlight = node('p', 'website-sentence-highlight', item.text);
          highlight.dataset.verdict = item.verdict;
          row.append(highlight, node('strong', '', pretty(item.verdict)));
          paragraph(row, item.explanation);
          paragraph(row, 'AI: ' + item.aiProbability + '% · Human: ' + item.humanProbability + '% · Mixed: ' + item.mixedProbability + '%', 'detection-note');
          list.append(row);
        }
        if (!list.children.length) paragraph(list, 'No sentences match the selected filter.');
      };
      filter.value = 'all';
      filter.addEventListener('change', renderSentences);
      renderSentences();
      sentences.append(list);
    }
    resultText.replaceChildren(panel);
  };

  const processApi = async (action, text) => {
    resultBox.classList.remove('visible');
    if (countWords(text) > MAX_WORDS) {
      showError('Chrome extension checks are limited to 1,200 words. Please shorten your text.');
      return;
    }
    if (!text || text.length < 10) {
      errorBox.style.cssText = '';
      errorBox.textContent = 'Please enter at least 10 characters.';
      errorBox.style.display = 'block';
      return;
    }

    errorBox.style.display = 'none';
    loading.style.display = 'block';
    resultBox.classList.remove('visible');
    btnDetect.disabled = true;
    btnHumanize.disabled = true;
    btnCopy.style.display = 'none';

    try {
      const session=await chrome.runtime.sendMessage({action:'auth_get'});
      if(!session?.ok)throw Error(session?.error||'Authentication unavailable. Try again.');
      if(!session.connected){disconnectUI(session.reason);return;}
      authToken=session.token;
      const endpoint = action === 'detect' ? `${API_URL}/chrome-refined-detector` : `${API_URL}/run-humanizer`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`,
          ...(action === 'detect' ? { 'x-idempotency-key': crypto.randomUUID(), 'x-timezone': Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC' } : {})
        },
        body: JSON.stringify(action === 'detect' ? { text, type: 'text', source: 'chrome-extension' } : { 
          action, 
          text,
          level: '2',
          tone: 'standard',
          preserveSeo: true
        })
      });

      if (!res.ok) {
        if ([402, 403, 429].includes(res.status)) {
          const payload = await res.clone().json().catch(() => null);
          if (res.status === 429 && (payload?.errorCode || payload?.error_code) === 'FREE_AI_CAPACITY_EXHAUSTED') {
            showCapacityNotice(payload);
            return;
          }
          const notice = creditNoticeFor(res.status, payload);
          if (notice) {
            showCreditNotice(notice);
            return;
          }
        }
        const error = new Error(await getApiErrorMessage(res));
        error.reconnect = res.status === 401;
        if(error.reconnect)await chrome.runtime.sendMessage({action:'auth_rejected',token:authToken});
        throw error;
      }

      if (action === 'detect') {
        const data = await res.json();
        const report = data.analysis;
        const overall = report?.balanced?.overall;
        const valid = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 100;
        if (data.success !== true || report?.engine !== 'native-first-frozen-lab-v2-nonblocking' || !overall || ![overall.aiProbability, overall.humanProbability, overall.mixedProbability, overall.confidence, report.strict?.ai, report.strict?.human].every(valid) || typeof report.balanced.explanation?.simple !== 'string' || !Array.isArray(report.balanced.sentences)) {
          throw new Error('Detailed analysis unavailable. No detection result was generated.');
        }
        resultTitle.textContent = "AI Detection Analysis";
        renderWebsiteAnalysis(report);
        resultBox.classList.add('visible');
      } else if (action === 'humanize') {
        // Humanize returns SSE stream, but for extension popup we can just read the whole stream easily or read it chunk by chunk
        const reader = res.body.getReader();
        const decoder = new TextDecoder('utf-8');
        let fullOutput = '';
        let buffer = '';
        
        resultTitle.textContent = "Humanized Text";
        resultText.textContent = "Loading...";
        btnCopy.style.display = 'block';
        btnCopy.textContent = 'Copy';
        btnCopy.disabled = true;
        btnCopy.style.opacity = '0.5';
        resultBox.classList.add('visible');

        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            btnCopy.disabled = false;
            btnCopy.style.opacity = '1';
            break;
          }
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const dataStr = line.slice(6).trim();
              if (dataStr === '[DONE]') continue;
              try {
                const data = JSON.parse(dataStr);
                if (data.text) {
                  fullOutput += data.text;
                  resultText.textContent = fullOutput;
                }
              } catch(e) {}
            }
          }
        }
      }
    } catch (err) {
      showError(err.message, err.reconnect === true);
    } finally {
      loading.style.display = 'none';
      btnDetect.disabled = false;
      btnHumanize.disabled = false;
    }
  };

  btnDetect.addEventListener('click', () => {
    processApi('detect', inputText.value.trim());
  });

  btnHumanize.addEventListener('click', () => {
    processApi('humanize', inputText.value.trim());
  });

  btnCopy.addEventListener('click', () => {
    navigator.clipboard.writeText(resultText.textContent).then(() => {
      btnCopy.textContent = 'Copied!';
      setTimeout(() => { btnCopy.textContent = 'Copy'; }, 2000);
    });
  });
});
