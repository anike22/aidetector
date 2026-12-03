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
        resultTitle.textContent = "AI Detection Score";
        resultText.innerHTML = `<strong>AI Probability:</strong> <span style="font-size: 18px; color: ${data.aiProbability > 50 ? '#ef4444' : '#10b981'};">${data.aiProbability}%</span>`;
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
