// Existing website authentication; extension holds only its access token.
const AUTH_KEY = 'extensionAuth';
const IDLE_MS = 60 * 60 * 1000;
const LOGIN_URL = 'https://aidetector.cx/login?returnTo=%2Fdashboard';
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const expiryReached = (state, now) => !state || !Number.isFinite(state.lastActivity) || now < state.lastActivity || now - state.lastActivity >= IDLE_MS;
let authQueue = Promise.resolve();
const serialAuth = fn => { const job = authQueue.then(fn); authQueue = job.catch(() => {}); return job; };
const readAuth = async () => (await chrome.storage.local.get(AUTH_KEY))[AUTH_KEY] || null;
const writeAuth = state => chrome.storage.local.set({[AUTH_KEY]:state});
const localAuthReady = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
function websiteClaims(token) {
  try {
    if(typeof token!=='string'||token.length>16000) return null;
    const part=token.split('.')[1];
    if(!part)return null;
    const decoded=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));
    if(typeof decoded.sub!=='string'||typeof decoded.session_id!=='string'||!Number.isFinite(decoded.exp)||!Number.isFinite(decoded.iat)||decoded.exp*1000<=Date.now())return null;
    if(decoded.iss!=='https://opivtrfgurwndilnbfmm.supabase.co/auth/v1')return null;
    return decoded;
  }catch{return null;}
}
async function disconnect(state, _revoke = false, reason = null) {
  // The website owns its session; never revoke it from the extension.
  if(reason==='inactivity')await chrome.storage.local.set({extensionLogoutReason:'inactivity'});
  else await chrome.storage.local.remove('extensionLogoutReason');
  if(state?.sessionId)await chrome.storage.local.set({extensionBlockedSession:state.sessionId});
  await chrome.storage.local.remove([AUTH_KEY,'sb_token','extensionConnectPending']);
}
async function activeSession(touch=false, tokenRequired=false) {
  await localAuthReady;
  const state = await readAuth();
  if(state && !state.websiteSession){await disconnect(state);return null;}
  if(expiryReached(state,Date.now())) {
    if(state)await disconnect(state,false,Number.isFinite(state.lastActivity)&&Date.now()-state.lastActivity>=IDLE_MS?'inactivity':null);
    return null;
  }
  if(touch){state.lastActivity=Date.now();await writeAuth(state);}
  // Website client owns token refresh. Never share or rotate its refresh token here.
  if(tokenRequired && state.expiresAt<=Date.now())return null;
  return state;
}
async function startWebsiteLogin(){
  await localAuthReady;
  const tab=await chrome.tabs.create({url:LOGIN_URL});
  await chrome.storage.local.set({extensionConnectPending:{tabId:tab.id,startedAt:Date.now(),seenLogin:false,baseline:null}});
}
async function syncWebsiteSession(message,sender){
  await localAuthReady;
  if(!websiteSender(sender)||sender.tab?.id===undefined||sender.frameId!==0)return false;
  const now=Date.now();
  const claims=websiteClaims(message.token);
  const current=await activeSession();
  // Passive sync only refreshes an already connected website session.
  // It can neither reset inactivity nor connect an expired/disconnected session.
  if(current&&claims&&current.sessionId===claims.session_id&&current.userId===claims.sub){
    if(claims.exp*1000>current.expiresAt || (claims.exp*1000===current.expiresAt&&claims.iat>=current.issuedAt)){
      await writeAuth({...current,access_token:message.token,expiresAt:claims.exp*1000,issuedAt:claims.iat});
    }
    return true;
  }
  const stored=await chrome.storage.local.get('extensionConnectPending');
  const pending=stored.extensionConnectPending;
  if(!pending||pending.tabId!==sender.tab.id||now-pending.startedAt>LOGIN_WINDOW_MS)return false;
  const path=new URL(sender.url).pathname;
  // Record the existing session (if any) before the user signs in on the actual website.
  if(!pending.seenLogin){
    if(path!=='/login')return false;
    pending.seenLogin=true;
    pending.baseline=claims?.session_id||null;
    await chrome.storage.local.set({extensionConnectPending:pending});
    return false;
  }
  if(!claims||claims.session_id===pending.baseline||claims.iat*1000<pending.startedAt-5000)return false;
  const blocked=(await chrome.storage.local.get('extensionBlockedSession')).extensionBlockedSession;
  if(claims.session_id===blocked)return false;
  await chrome.storage.local.remove(['extensionLogoutReason','extensionBlockedSession','extensionConnectPending']);
  await writeAuth({websiteSession:true,access_token:message.token,userId:claims.sub,sessionId:claims.session_id,issuedAt:claims.iat,expiresAt:claims.exp*1000,lastActivity:now});
  return true;
}
const ownPage=(sender,page)=>sender.id===chrome.runtime.id && sender.url===chrome.runtime.getURL(page);
const websiteSender=sender=>{try{return sender.id===chrome.runtime.id && ['https://aidetector.cx','https://www.aidetector.cx'].includes(new URL(sender.url).origin);}catch{return false;}};
async function foregroundActivity(sender){
  if(sender.tab?.id===undefined)return ownPage(sender,'popup.html');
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
  if(!['auth_activity','auth_get','auth_status','auth_connect','auth_website_sync','auth_logout','auth_rejected','auth_website_logout'].includes(action))return;
  serialAuth(async()=>{
    if(action==='auth_activity'){if(await foregroundActivity(sender))await activeSession(true);return {ok:true};}
    if(action==='auth_website_logout'){
      const state=await readAuth();if(websiteSender(sender)&&state&&message.userId===state.userId)await disconnect(state);
      return {ok:true};
    }
    if(action==='auth_website_sync'){return {ok:await syncWebsiteSession(message,sender)};}
    if(!ownPage(sender,'popup.html'))return {ok:false};
    if(action==='auth_connect'){await startWebsiteLogin();return {ok:true};}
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
