import { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
export default function Admin(){
  const [trackingId,setTrackingId]=useState('');
  const [status,setStatus]=useState('');
  const [location,setLocation]=useState('');
  const [expected,setExpected]=useState('');
  const [lat,setLat]=useState('');
  const [lng,setLng]=useState('');
  const [messages,setMessages]=useState([]);
  const [shipments,setShipments]=useState([]);
  const [msgText,setMsgText]=useState('');
  useEffect(()=>{ fetchShipments(); fetchMessages(); },[]);
  async function fetchShipments(){
    const {data} = await supabase.from('shipments').select('*').order('created_at',{ascending:false});
    setShipments(data||[]);
  }
  async function fetchMessages(){
    const {data} = await supabase.from('messages').select('*').order('created_at',{ascending:true});
    setMessages(data||[]);
  }
  async function addShipment(e){
    e.preventDefault();
    await supabase.from('shipments').insert([{tracking_id:trackingId,status,location,expected,latitude:lat,longitude:lng,tracking_enabled:true}]);
    setTrackingId(''); setStatus(''); setLocation(''); setExpected(''); setLat(''); setLng('');
    fetchShipments();
  }
  async function sendMessage(shipmentId,text){
    await supabase.from('messages').insert([{shipment_id:shipmentId,sender:'admin',content:text}]);
    // trigger push for subscribers
    await fetch('/api/send-push',{method:'POST',body:JSON.stringify({shipmentId, message:text})});
    fetchMessages();
  }
  return (
    <div style={{fontFamily:'sans-serif', padding:20}}>
      <h1>Admin Panel</h1>
      <form onSubmit={addShipment} style={{marginBottom:20}}>
        <h3>Add Shipment</h3>
        <input placeholder="Tracking ID" value={trackingId} onChange={e=>setTrackingId(e.target.value)} /><br/>
        <input placeholder="Status" value={status} onChange={e=>setStatus(e.target.value)} /><br/>
        <input placeholder="Location" value={location} onChange={e=>setLocation(e.target.value)} /><br/>
        <input placeholder="Expected (YYYY-MM-DD)" value={expected} onChange={e=>setExpected(e.target.value)} /><br/>
        <input placeholder="Latitude" value={lat} onChange={e=>setLat(e.target.value)} /><br/>
        <input placeholder="Longitude" value={lng} onChange={e=>setLng(e.target.value)} /><br/>
        <button type="submit">Add Shipment</button>
      </form>
      <h3>Shipments</h3>
      <div>
        {shipments.map(s=>(
          <div key={s.id} style={{border:'1px solid #ddd', padding:10, marginBottom:8}}>
            <div><strong>{s.tracking_id}</strong> — {s.status} — {s.location}</div>
            <div>Tracking: {s.tracking_enabled ? 'Enabled' : 'Disabled'}</div>
            <div style={{marginTop:8}}>
              <input placeholder="Type message to client" onKeyDown={async (e)=>{ if(e.key==='Enter'){ await sendMessage(s.id,e.target.value); e.target.value=''; } }} />
            </div>
          </div>
        ))}
      </div>
      <h3>All Messages</h3>
      <div style={{maxHeight:200, overflow:'auto', background:'#f6f6f6', padding:10}}>
        {messages.map(m=>(
          <div key={m.id} style={{marginBottom:6, padding:6, background:m.sender==='admin'?'#d0e8ff':'#e6ffe6'}}>{m.content}</div>
        ))}
      </div>
    </div>
  );
}
