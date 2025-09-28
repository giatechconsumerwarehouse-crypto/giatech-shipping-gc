import { useState } from 'react';
import { useRouter } from 'next/router';
export default function Home(){
  const [trackingId, setTrackingId] = useState('');
  const router = useRouter();
  return (
    <div style={{fontFamily:'sans-serif', padding:20}}>
      <h1>Giatech Shipping Tracker</h1>
      <p>Enter Tracking ID:</p>
      <input value={trackingId} onChange={(e)=>setTrackingId(e.target.value)} placeholder="GIA123456" />
      <button onClick={()=>router.push('/track/'+trackingId)}>Track</button>
      <p><a href="/admin">Admin Panel</a></p>
    </div>
  );
}
