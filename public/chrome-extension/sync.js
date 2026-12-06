// Synchronize the current website access token, never the refresh token.
const sessionKey='sb-opivtrfgurwndilnbfmm-auth-token';
function websiteSession(){
  try {
    const data=JSON.parse(localStorage.getItem(sessionKey)||'null');
    return {token:typeof data?.access_token==='string'?data.access_token:null,userId:data?.user?.id||null};
  }catch{return {token:null,userId:null};}
}
let previousUser=websiteSession().userId;
function syncWebsite(){
  const session=websiteSession();
  if(previousUser&&previousUser!==session.userId)chrome.runtime.sendMessage({action:'auth_website_logout',userId:previousUser}).catch(()=>{});
  previousUser=session.userId;
  chrome.runtime.sendMessage({action:'auth_website_sync',token:session.token}).catch(()=>{});
}
window.addEventListener('storage',event=>{if(event.key===sessionKey||event.key===null)syncWebsite();});
syncWebsite();
setInterval(syncWebsite,5000);
