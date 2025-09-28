import webpush from 'web-push';
import { supabase } from '../../lib/supabaseClient';
webpush.setVapidDetails('mailto:admin@giatech.com', process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, process.env.VAPID_PRIVATE_KEY);
export default async function handler(req,res){
  const body = await new Promise(r=>{ let data=''; req.on('data',c=>data+=c); req.on('end',()=>r(data)); });
  const { shipmentId, message } = JSON.parse(body);
  const { data: subs } = await supabase.from('subscriptions').select('*').eq('shipment_id', shipmentId);
  for(const s of subs || []) {
    try {
      await webpush.sendNotification(s.subscription, JSON.stringify({ title: 'New message from Admin', body: message }));
    } catch(e){ console.error('push error', e); }
  }
  res.status(200).json({ success:true });
}
