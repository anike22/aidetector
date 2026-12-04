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

  chrome.storage.local.get(['sb_token', 'pendingDetection'], (result) => {
    if (result.sb_token) {
      authToken = result.sb_token;
      disconnectedBox.style.display = 'none';
      mainUI.style.display = 'block';
      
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
    } else {
      disconnectedBox.style.display = 'block';
      mainUI.style.display = 'none';
    }
  });

  btnConnect.addEventListener('click', () => {
    chrome.tabs.create({ url: "https://aidetector.cx/dashboard" });
  });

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
      chrome.tabs.create({ url: "https://aidetector.cx/dashboard" });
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
      const endpoint = action === 'detect' ? `${API_URL}/run-detector` : `${API_URL}/run-humanizer`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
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
        if (action === 'detect' && res.status === 429) {
          const payload = await res.clone().json().catch(() => null);
          if (payload?.errorCode === 'FREE_AI_CAPACITY_EXHAUSTED') {
            showCapacityNotice(payload);
            return;
          }
        }
        const error = new Error(await getApiErrorMessage(res));
        error.reconnect = res.status === 401;
        throw error;
      }

      if (action === 'detect') {
        const data = await res.json();
        if (data.success !== true || typeof data.aiProbability !== 'number' || !Number.isFinite(data.aiProbability) || data.aiProbability < 0 || data.aiProbability > 100) {
          throw new Error(data.error || 'AI analysis unavailable. No detection result was generated.');
        }
        resultTitle.textContent = "AI Detection Analysis";
        renderDetectionDetails(data);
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
