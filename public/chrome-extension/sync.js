// Original website token discovery, limited to the production website.
// Never copy the refresh token or read credentials from other origins.
(() => {
  if(!['aidetector.cx','www.aidetector.cx'].includes(location.hostname)||location.protocol!=='https:')return;
  function websiteSession(){
    try {
      const keys=[];
      const preferred='sb-opivtrfgurwndilnbfmm-auth-token';
      if(localStorage.getItem(preferred))keys.push(preferred);
      for(let i=0;i<localStorage.length;i++){
        const key=localStorage.key(i);
        if(key&&key.includes('auth-token')&&!keys.includes(key))keys.push(key);
      }
      for(const key of keys){
        try{
          const data=JSON.parse(localStorage.getItem(key));
          if(typeof data?.access_token==='string'&&data.access_token)return {token:data.access_token,userId:data.user?.id||null};
        }catch{}
      }
    }catch{}
    return {token:null,userId:null};
  }
  let previousUser=websiteSession().userId;
  function syncToken(){
    const session=websiteSession();
    if(previousUser&&previousUser!==session.userId)chrome.runtime.sendMessage({action:'auth_website_logout',userId:previousUser}).catch(()=>{});
    previousUser=session.userId;
    if(session.token)chrome.runtime.sendMessage({action:'sync_token',token:session.token,userId:session.userId}).catch(()=>{});
  }
  window.addEventListener('storage',event=>{if(event.key===null||event.key.includes('auth-token'))syncToken();});
  syncToken();
  setInterval(syncToken,5000);
})();
