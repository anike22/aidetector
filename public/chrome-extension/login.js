const form=document.getElementById('login'),email=document.getElementById('email'),password=document.getElementById('password'),google=document.getElementById('google'),submit=document.getElementById('submit'),status=document.getElementById('status');
async function login(provider){
  submit.disabled=google.disabled=true;status.textContent='Signing in…';
  try{
    const message={action:'auth_login',provider};
    if(provider==='password'){message.email=email.value;message.password=password.value;}
    const result=await chrome.runtime.sendMessage(message);
    if(!result?.ok)throw Error(result?.error||'Sign-in failed');
    form.hidden=true;google.hidden=true;status.textContent='Connected. You can close this tab and open the extension.';
  }catch(error){status.textContent=error.message||'Unable to sign in.';}
  finally{password.value='';submit.disabled=google.disabled=false;}
}
form.addEventListener('submit',event=>{event.preventDefault();login('password');});
google.addEventListener('click',()=>login('google'));
