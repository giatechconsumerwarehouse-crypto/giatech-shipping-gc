import { useEffect, useState } from 'react';
export default function InstallPrompt(){
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [show, setShow] = useState(false);
  useEffect(()=>{
    const handler = (e) => { e.preventDefault(); setDeferredPrompt(e); setShow(true); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  },[]);
  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    setShow(false);
  };
  if(!show) return null;
  return (
    <div style={{position:'fixed', right:20, bottom:20}}>
      <button onClick={install} style={{background:'#2563eb', color:'#fff', padding:'10px 14px', borderRadius:12, border:'none'}}>📲 Install App</button>
    </div>
  );
}
