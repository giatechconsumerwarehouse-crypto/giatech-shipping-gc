import { supabase } from '../../lib/supabaseClient';
export default async function handler(req,res){
  const body = await new Promise(r=>{ let data=''; req.on('data',c=>data+=c); req.on('end',()=>r(data)); });
  const { subscription, shipmentId } = JSON.parse(body);
  await supabase.from('subscriptions').insert([{ shipment_id: shipmentId, subscription }]);
  res.status(200).json({ success:true });
}
