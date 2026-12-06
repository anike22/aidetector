// Independent extension session. No website refresh token sharing.
const AUTH_URL = 'https://opivtrfgurwndilnbfmm.supabase.co/auth/v1';
const PUBLIC_KEY = "sb_publishable_1nj6NzUwD8Q4Jp3Fnb1bjQ_sw_MVGgq";
const AUTH_KEY = 'extensionAuth';
const IDLE_MS = 60 * 60 * 1000;
const REFRESH_MARGIN = 60 * 1000;
const expiryReached = (state, now) => !state || !Number.isFinite(state.lastActivity) || now < state.lastActivity || now - state.lastActivity >= IDLE_MS;
let authQueue = Promise.resolve();
const serialAuth = fn => { const job = authQueue.then(fn); authQueue = job.catch(() => {}); return job; };
const readAuth = async () => (await chrome.storage.local.get(AUTH_KEY))[AUTH_KEY] || null;
const writeAuth = state => chrome.storage.local.set({[AUTH_KEY]:state});
const localAuthReady = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
async function authFetch(path, body, token) {
  return fetch(AUTH_URL + path, {
    method:'POST', headers:{'Content-Type':'application/json',apikey:PUBLIC_KEY,...(token?{Authorization:'Bearer '+token}:{})},
    ...(body===undefined?{}:{body:JSON.stringify(body)}), signal:AbortSignal.timeout(15000)
  });
}
async function disconnect(state, revoke = true, reason = null) {
  if(reason === 'inactivity') await chrome.storage.local.set({extensionLogoutReason:'inactivity'});
  else await chrome.storage.local.remove('extensionLogoutReason');
  await chrome.storage.local.remove([AUTH_KEY,'sb_token']);
  if(revoke && state?.access_token) {
    // Revoke only this extension session, never other website/device sessions.
    try { await authFetch('/logout?scope=local',undefined,state.access_token); } catch {}
  }
}
function sessionFrom(data, activity) {
  const seconds = Number(data.expires_in);
  if(typeof data.access_token!=='string'||typeof data.refresh_token!=='string'||typeof data.user?.id!=='string'||!Number.isFinite(seconds)||seconds<=0)throw Error('Invalid authentication response');
  return {access_token:data.access_token,refresh_token:data.refresh_token,userId:data.user.id,expiresAt:Date.now()+seconds*1000,lastActivity:activity};
}
async function activeSession(touch=false, tokenRequired=false) {
  await localAuthReady;
  const state = await readAuth();
  if(expiryReached(state,Date.now())) { if(state)await disconnect(state,true,Number.isFinite(state.lastActivity)&&Date.now()-state.lastActivity>=IDLE_MS?'inactivity':null); return null; }
  if(touch){state.lastActivity=Date.now();await writeAuth(state);}
  if(!tokenRequired || state.expiresAt-Date.now()>REFRESH_MARGIN)return state;
  let response;
  try {response=await authFetch('/token?grant_type=refresh_token',{refresh_token:state.refresh_token});}
  catch {throw Error('Unable to renew your session. Check your connection and try again.');}
  if(!response.ok){
    if([400,401,403].includes(response.status)){await disconnect(state,false);return null;}
    throw Error('Session renewal is temporarily unavailable. Please try again.');
  }
  const data=await response.json();
  if(expiryReached(state,Date.now())){await disconnect(sessionFrom(data,state.lastActivity),true,'inactivity');return null;}
  const next=sessionFrom(data,state.lastActivity);
  if(next.userId!==state.userId){await disconnect(next);return null;}
  await writeAuth(next);return next;
}
const base64url = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
async function signIn(message) {
  await localAuthReady;
  let response;
  if(message.provider==='google'){
    const verifier=base64url(crypto.getRandomValues(new Uint8Array(32)));
    const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
    const callback=chrome.identity.getRedirectURL('auth-callback');
    const url=new URL(AUTH_URL+'/authorize');
    url.search=new URLSearchParams({provider:'google',redirect_to:callback,code_challenge:challenge,code_challenge_method:'s256',prompt:'select_account'}).toString();
    const returned=await chrome.identity.launchWebAuthFlow({url:url.href,interactive:true});
    const got=new URL(returned),expected=new URL(callback);
    if(got.origin!==expected.origin||got.pathname!==expected.pathname||got.searchParams.has('error')||!got.searchParams.get('code'))throw Error('Google sign-in did not complete. Try again.');
    response=await authFetch('/token?grant_type=pkce',{auth_code:got.searchParams.get('code'),code_verifier:verifier});
  }else if(message.provider==='password'){
    if(typeof message.email!=='string'||typeof message.password!=='string'||!message.email.trim()||!message.password)throw Error('Enter your email and password.');
    response=await authFetch('/token?grant_type=password',{email:message.email.trim(),password:message.password});
  }else throw Error('Unsupported login method');
  if(!response.ok)throw Error('Sign-in failed. Check your credentials or try again.');
  const next=sessionFrom(await response.json(),Date.now());
  const old=await readAuth();
  if(old)await disconnect(old);
  await chrome.storage.local.remove('extensionLogoutReason');
  await writeAuth(next);
}
const ownPage=(sender,page)=>sender.id===chrome.runtime.id && sender.url===chrome.runtime.getURL(page);
const websiteSender=sender=>{try{return sender.id===chrome.runtime.id && ['https://aidetector.cx','https://www.aidetector.cx'].includes(new URL(sender.url).origin);}catch{return false;}};
async function foregroundActivity(sender){
  if(sender.tab?.id===undefined)return ownPage(sender,'popup.html')||ownPage(sender,'login.html');
  try {const tab=await chrome.tabs.get(sender.tab.id);const win=await chrome.windows.get(tab.windowId);return tab.active&&win.focused;}catch{return false;}
}
function setupIdleAlarm(){chrome.alarms.create('extension-idle-check',{periodInMinutes:1});}
chrome.alarms.get('extension-idle-check').then(alarm=>{if(!alarm)setupIdleAlarm();}).catch(()=>{});
chrome.tabs.onActivated.addListener(({tabId})=>{serialAuth(async()=>{if(await foregroundActivity({tab:{id:tabId}}))await activeSession(true);}).catch(()=>{});});
chrome.windows.onFocusChanged.addListener(windowId=>{if(windowId!==chrome.windows.WINDOW_ID_NONE)serialAuth(async()=>{const win=await chrome.windows.get(windowId);if(win.focused&&win.type==='normal')await activeSession(true);}).catch(()=>{});});
chrome.runtime.onInstalled.addListener(()=>{setupIdleAlarm();serialAuth(async()=>{await localAuthReady;await chrome.storage.local.remove('sb_token');await activeSession();});});
chrome.runtime.onStartup.addListener(()=>{setupIdleAlarm();serialAuth(()=>activeSession());});
chrome.alarms.onAlarm.addListener(alarm=>{if(alarm.name==='extension-idle-check')serialAuth(()=>activeSession());});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  const action=message?.action;
  if(!['auth_activity','auth_get','auth_status','auth_login','auth_logout','auth_rejected','auth_website_logout'].includes(action))return;
  serialAuth(async()=>{
    if(action==='auth_activity'){if(await foregroundActivity(sender))await activeSession(true);return {ok:true};}
    if(action==='auth_website_logout'){
      const state=await readAuth();if(websiteSender(sender)&&state&&message.userId===state.userId)await disconnect(state);
      return {ok:true};
    }
    if(action==='auth_login'){
      if(!ownPage(sender,'login.html'))return {ok:false};
      await signIn(message);return {ok:true};
    }
    if(!ownPage(sender,'popup.html')&&!ownPage(sender,'login.html'))return {ok:false};
    if(action==='auth_logout'){await disconnect(await readAuth());return {ok:true};}
    if(action==='auth_rejected'){
      const state=await readAuth();if(state?.access_token===message.token)await disconnect(state,false);
      return {ok:true};
    }
    const state=await activeSession(action==='auth_get',action==='auth_get');
    const reason=state?null:(await chrome.storage.local.get('extensionLogoutReason')).extensionLogoutReason||null;
    return {ok:true,connected:!!state,reason,...(action==='auth_get'&&state?{token:state.access_token}:{})};
  }).then(sendResponse,err=>sendResponse({ok:false,error:err.message||'Authentication unavailable'}));
  return true;
});
