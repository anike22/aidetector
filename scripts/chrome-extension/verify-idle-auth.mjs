import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync,existsSync} from 'node:fs';
const source=readFileSync('public/chrome-extension/auth-session.js','utf8');
let now=1796550000000,state={},opened=[];
const event=()=>({addListener(){}});
const chrome={storage:{local:{setAccessLevel:async()=>{},get:async key=>({[key]:state[key]}),set:async val=>Object.assign(state,val),remove:async keys=>{for(const k of [].concat(keys))delete state[k];}}},runtime:{onInstalled:event(),onStartup:event(),onMessage:event(),id:'id',getURL:p=>'chrome-extension://id/'+p},alarms:{get:async()=>({}),create(){},onAlarm:event()},tabs:{onActivated:event(),create:async obj=>{opened.push(obj.url);return {id:7};}},windows:{onFocusChanged:event(),WINDOW_ID_NONE:-1}};
const ctx=vm.createContext({chrome,Date:{now:()=>now},atob,URL,console});
vm.runInContext(source+'\nthis.test={activeSession,expiryReached,disconnect,startWebsiteLogin,syncWebsiteSession};',ctx);
const {activeSession,expiryReached,disconnect,startWebsiteLogin,syncWebsiteSession}=ctx.test;
const jwt=(id,exp=Math.floor(now/1000)+3600)=>'header.'+Buffer.from(JSON.stringify({sub:'u1',session_id:id,iat:Math.floor(now/1000),exp,iss:'https://opivtrfgurwndilnbfmm.supabase.co/auth/v1'})).toString('base64url')+'.signature';
const sender=(path='/login',tabId=7)=>({id:'id',url:'https://aidetector.cx'+path,tab:{id:tabId},frameId:0});
const put=(lastActivity,expiresAt=now+7200000)=>{state.extensionAuth={websiteSession:true,userId:'u1',sessionId:'old-session',access_token:jwt('old-session'),issuedAt:Math.floor(now/1000),lastActivity,expiresAt};};
// Initial connection from a website tab already signed in: no click, new JWT, or /login visit required.
await startWebsiteLogin();assert.equal(opened[0],'https://aidetector.cx/dashboard');
assert.equal(await syncWebsiteSession({token:jwt('existing-session')},sender('/dashboard',99)),true);
assert.equal((await activeSession(false,true)).sessionId,'existing-session');
await disconnect(state.extensionAuth);
assert.equal(expiryReached({lastActivity:now-3599999},now),false);
assert.equal(expiryReached({lastActivity:now-3600000},now),true);
put(now-3599999);assert(await activeSession(true));assert.equal(state.extensionAuth.lastActivity,now);
now+=3599999;assert(await activeSession(true));assert.equal(state.extensionAuth.lastActivity,now);
now+=3600000;assert.equal(await activeSession(true,true),null);assert.equal(state.extensionAuth,undefined);assert.equal(state.extensionLogoutReason,'inactivity');
assert.equal(await syncWebsiteSession({token:jwt('old-session')},sender('/dashboard')),false);
assert.equal(state.extensionAuth,undefined);
await startWebsiteLogin();assert.equal(opened[1],'https://aidetector.cx/login?returnTo=%2Fdashboard');
assert.equal(await syncWebsiteSession({token:jwt('old-session')},sender('/login')),false);
assert.equal(await syncWebsiteSession({token:jwt('old-session',Math.floor(now/1000)+7200)},sender('/dashboard')),false);
// A genuinely new Supabase session after login is accepted on the callback/dashboard
// even if no login-page message was observed or the redirect changes tabs.
assert.equal(await syncWebsiteSession({token:jwt('fresh-session')},sender('/dashboard',8)),true);
assert.equal(state.extensionAuth.sessionId,'fresh-session');assert.equal(state.extensionLogoutReason,undefined);
const previousActivity=state.extensionAuth.lastActivity;now+=1000;
assert(await syncWebsiteSession({token:jwt('fresh-session',Math.floor(now/1000)+7200)},sender('/dashboard',8)));
assert.equal(state.extensionAuth.lastActivity,previousActivity);
state.extensionAuth.expiresAt=now-1;assert.equal(await activeSession(false,true),null);assert(state.extensionAuth);
await disconnect(state.extensionAuth);assert(!state.extensionAuth);assert.equal(state.extensionLogoutReason,undefined);
assert.equal(await syncWebsiteSession({token:jwt('fresh-session')},sender('/dashboard')),false);
assert(!readFileSync('public/chrome-extension/sync.js','utf8').includes('data.refresh_token'));
assert(!readFileSync('public/chrome-extension/background.js','utf8').includes('sync_token'));
assert(!existsSync('public/chrome-extension/login.html')&&!existsSync('public/chrome-extension/login.js'));
const manifest=JSON.parse(readFileSync('public/chrome-extension/manifest.json','utf8'));assert.equal(manifest.version,'1.0.17');assert(!manifest.permissions.includes('identity'));
const popupHTML=readFileSync('public/chrome-extension/popup.html','utf8');
assert(popupHTML.includes('Welcome to AIDetector.cx')&&popupHTML.includes('Sign In to Continue')&&popupHTML.includes('Sign in to access AI detection and humanization tools.'));
assert(!popupHTML.includes('60 minutes'));assert.match(popupHTML,/id="sessionNotice"[^>]*hidden/);
assert(readFileSync('public/chrome-extension/popup.js','utf8').includes("reason==='inactivity'?'Your session has expired due to inactivity."));
console.log('Website login, session handoff, 60-minute idle lock, same-session refresh and logout checks passed.');

assert(!/https?:\/\/www\.aidetector\.cx/i.test(source));assert(!/https?:\/\/www\.aidetector\.cx/i.test(JSON.stringify(manifest)));
