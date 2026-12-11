// Keep the original website token handoff; inactivity is a separate local lock.
const AUTH_KEY = 'extensionAuth';
const IDLE_MS = 60 * 60 * 1000;
const DASHBOARD_URL = 'https://aidetector.cx/dashboard';
const expiryReached = (state, now) => !state || !Number.isFinite(state.lastActivity) || now < state.lastActivity || now - state.lastActivity >= IDLE_MS;
let authQueue = Promise.resolve();
const serialAuth = fn => { const job = authQueue.then(fn); authQueue = job.catch(() => {}); return job; };
const readAuth = async () => (await chrome.storage.local.get(AUTH_KEY))[AUTH_KEY] || null;
const writeAuth = state => chrome.storage.local.set({[AUTH_KEY]:state});
const localAuthReady = chrome.storage.local.setAccessLevel({accessLevel:'TRUSTED_CONTEXTS'});
function tokenMetadata(token) {
  // The backend validates the bearer token. Local claims are only used for expiry
  // and account continuity; do not reject working site sessions by storage key,
  // issuer, or optional session_id claim.
  try {
    const part=token.split('.')[1];
    const decoded=JSON.parse(atob(part.replace(/-/g,'+').replace(/_/g,'/')));
    return {userId:typeof decoded.sub==='string'?decoded.sub:null,sessionId:typeof decoded.session_id==='string'?decoded.session_id:null,expiresAt:Number.isFinite(decoded.exp)?decoded.exp*1000:null};
  }catch{return {userId:null,sessionId:null,expiresAt:null};}
}
async function disconnect(state, _revoke = false, reason = null) {
  if(reason==='inactivity')await chrome.storage.local.set({extensionLogoutReason:'inactivity'});
  else await chrome.storage.local.remove('extensionLogoutReason');
  // Never sign the user out of the website or allow background sync to unlock.
  await chrome.storage.local.set({extensionNeedsReconnect:true});
  await chrome.storage.local.remove([AUTH_KEY,'sb_token','extensionConnectPending','extensionConnectRequested']);
}
async function activeSession(touch=false, tokenRequired=false) {
  await localAuthReady;
  const state=await readAuth();
  if(state && !state.websiteSession){await disconnect(state);return null;}
  if(expiryReached(state,Date.now())){
    if(state)await disconnect(state,false,Number.isFinite(state.lastActivity)&&Date.now()-state.lastActivity>=IDLE_MS?'inactivity':null);
    return null;
  }
  if(touch){state.lastActivity=Date.now();await writeAuth(state);}
  if(tokenRequired&&Number.isFinite(state.expiresAt)&&state.expiresAt<=Date.now())return null;
  return state;
}
async function startWebsiteLogin(){
  await localAuthReady;
  // Exactly the original website route. If signed in it opens the dashboard;
  // otherwise the website itself handles login. The explicit click allows reconnection.
  await chrome.storage.local.set({extensionConnectRequested:Date.now()});
  await chrome.tabs.create({url:DASHBOARD_URL});
}
async function syncWebsiteSession(message,sender){
  await localAuthReady;
  if(!websiteSender(sender)||sender.tab?.id===undefined||(sender.frameId!==undefined&&sender.frameId!==0))return false;
  if(typeof message.token!=='string'||!message.token.trim()||message.token.length>16000)return false;
  const now=Date.now(),meta=tokenMetadata(message.token);
  if(Number.isFinite(meta.expiresAt)&&meta.expiresAt<=now)return false;
  const current=await activeSession();
  const locked=(await chrome.storage.local.get('extensionNeedsReconnect')).extensionNeedsReconnect;
  const reason=(await chrome.storage.local.get('extensionLogoutReason')).extensionLogoutReason;
  const oldBlock=(await chrome.storage.local.get('extensionBlockedSession')).extensionBlockedSession;
  const requested=(await chrome.storage.local.get('extensionConnectRequested')).extensionConnectRequested;
  const explicit=Number.isFinite(requested)&&now>=requested&&now-requested<15*60*1000;
  if((locked||reason==='inactivity'||oldBlock)&&!explicit)return false;
  if(current&&!explicit){
    if(current.userId&&meta.userId&&current.userId!==meta.userId)return false;
    if(Number.isFinite(current.expiresAt)&&Number.isFinite(meta.expiresAt)&&meta.expiresAt<current.expiresAt)return false;
  }
  const next={websiteSession:true,access_token:message.token,userId:meta.userId||message.userId||null,sessionId:meta.sessionId,expiresAt:meta.expiresAt,lastActivity:current&&!explicit?current.lastActivity:now};
  await chrome.storage.local.remove(['extensionLogoutReason','extensionBlockedSession','extensionConnectPending','extensionNeedsReconnect','extensionConnectRequested']);
  await writeAuth(next);
  return true;
}
const ownPage=(sender,page)=>sender.id===chrome.runtime.id && sender.url===chrome.runtime.getURL(page);
const websiteSender=sender=>{try{return sender.id===chrome.runtime.id && ['aidetector.cx','www.aidetector.cx'].includes(new URL(sender.url).hostname) && new URL(sender.url).protocol==='https:';}catch{return false;}};
async function foregroundActivity(sender){
  if(sender.tab?.id===undefined)return ownPage(sender,'popup.html');
  try {const tab=await chrome.tabs.get(sender.tab.id);const win=await chrome.windows.get(tab.windowId);return tab.active&&win.focused;}catch{return false;}
}
function setupIdleAlarm(){chrome.alarms.create('extension-idle-check',{periodInMinutes:1});}
chrome.alarms.get('extension-idle-check').then(alarm=>{if(!alarm)setupIdleAlarm();}).catch(()=>{});
chrome.tabs.onActivated.addListener(({tabId})=>{serialAuth(async()=>{if(await foregroundActivity({tab:{id:tabId}}))await activeSession(true);}).catch(()=>{});});
chrome.windows.onFocusChanged.addListener(windowId=>{if(windowId!==chrome.windows.WINDOW_ID_NONE)serialAuth(async()=>{const win=await chrome.windows.get(windowId);if(win.focused&&win.type==='normal')await activeSession(true);}).catch(()=>{});});
chrome.runtime.onInstalled.addListener(()=>{setupIdleAlarm();serialAuth(async()=>{await localAuthReady;await activeSession();});});
chrome.runtime.onStartup.addListener(()=>{setupIdleAlarm();serialAuth(()=>activeSession());});
chrome.alarms.onAlarm.addListener(alarm=>{if(alarm.name==='extension-idle-check')serialAuth(()=>activeSession());});
chrome.runtime.onMessage.addListener((message,sender,sendResponse)=>{
  const action=message?.action;
  if(!['auth_activity','auth_get','auth_status','auth_connect','sync_token','auth_logout','auth_rejected','auth_website_logout'].includes(action))return;
  serialAuth(async()=>{
    if(action==='auth_activity'){if(await foregroundActivity(sender))await activeSession(true);return {ok:true};}
    if(action==='auth_website_logout'){
      const state=await readAuth();if(websiteSender(sender)&&state&&message.userId&&message.userId===state.userId)await disconnect(state);
      return {ok:true};
    }
    if(action==='sync_token'){return {ok:await syncWebsiteSession(message,sender)};}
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
