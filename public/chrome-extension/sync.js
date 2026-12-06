// Website logout only: never copy or refresh website credentials.
const sessionKey='sb-opivtrfgurwndilnbfmm-auth-token';
function websiteUser(){try{return JSON.parse(localStorage.getItem(sessionKey)||'null')?.user?.id||null;}catch{return null;}}
let previousUser=websiteUser();
function checkLogout(){
  const current=websiteUser();
  if(previousUser && previousUser!==current)chrome.runtime.sendMessage({action:'auth_website_logout',userId:previousUser}).catch(()=>{});
  previousUser=current;
}
window.addEventListener('storage',event=>{if(event.key===sessionKey||event.key===null)checkLogout();});
setInterval(checkLogout,5000);
