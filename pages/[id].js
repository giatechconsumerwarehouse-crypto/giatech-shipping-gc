import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { supabase } from '../../lib/supabaseClient';
import InstallPrompt from '../../components/InstallPrompt';
export default function Track(){
  const router = useRouter();
  const { id } = router.query;
  const [shipment,setShipment]=useState(null);
  const [messages,setMessages]=useState([]);
  const [newMsg,setNewMsg]=useState('');
  const [subscribed,setSubscribed]=useState(false);

  useEffect(()=>{
    if(id) load();
    async function load(){
      const { data } = await supabase.from('shipments').select('*').eq('tracking_id',id).single();
      if (data) setShipment(data);
      const { data:msgs } = await supabase.from('messages').select('*').eq('shipment_id', data? data.id : '').order('created_at',{ascending:true});
      setMessages(msgs||[]);
      // realtime listener
      const channel = supabase.channel('messages').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `shipment_id=eq.${data? data.id : ''}` }, (payload)=> {
        setMessages(prev=>[...prev, payload.new]);
      }).subscribe();
      return ()=> supabase.removeChannel(channel);
    }
  },[id]);

  async function sendMessage(){
    if(!newMsg || !shipment) return;
    await supabase.from('messages').insert([{shipment_id:shipment.id, sender:'client', content:newMsg}]);
    setNewMsg('');
  }

  // subscribe to push (simple)
  async function subscribePush(){
    if(!('serviceWorker' in navigator)) return alert('No service worker');
    const reg = await navigator.serviceWorker.register('/sw.js');
    const sub = await reg.pushManager.subscribe({ userVisibleOnly:true, applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY });
    await fetch('/api/save-subscription',{method:'POST',body:JSON.stringify({subscription:sub, shipmentId: shipment.id})});
    setSubscribed(true);
    alert('Subscribed to notifications');
  }

  return (
    <div style={{fontFamily:'sans-serif', padding:20}}>
      <h1>Tracking: {id}</h1>
      {shipment ? (
        <>
          <div style={{border:'1px solid #ddd', padding:10}}>
            <div><strong>Status:</strong> {shipment.status}</div>
            <div><strong>Location:</strong> {shipment.location}</div>
            <div><strong>Expected:</strong> {shipment.expected}</div>
            <div style={{marginTop:8}}>
              <div style={{height:200, background:'#eef', display:'flex', alignItems:'center', justifyContent:'center'}}>Map placeholder (lat: {shipment.latitude||'n/a'}, lng: {shipment.longitude||'n/a'})</div>
            </div>
          </div>
          <h3>Chat with Admin</h3>
          <div style={{maxHeight:200, overflow:'auto', background:'#f6f6f6', padding:10}}>
            {messages.map(m=>(
              <div key={m.id} style={{marginBottom:6, padding:6, background:m.sender==='admin'?'#d0e8ff':'#e6ffe6'}}>{m.content}</div>
            ))}
          </div>
          <div style={{marginTop:8, display:'flex', gap:8}}>
            <input value={newMsg} onChange={e=>setNewMsg(e.target.value)} placeholder="Type a reply" style={{flex:1}} />
            <button onClick={sendMessage}>Send</button>
          </div>
          <div style={{marginTop:10}}>
            <button onClick={subscribePush} disabled={subscribed}>{subscribed ? 'Subscribed' : 'Enable Notifications'}</button>
          </div>
        </>
      ) : <div>Loading or invalid tracking ID</div>}
      <InstallPrompt />
    </div>
  );
}
