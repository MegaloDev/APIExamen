import { verifyWebhookSignature } from '../utils/webhookSignature.js';
import { Enrollment } from '../models/index.js';
import { fail } from '../utils/response.js';
export async function paymentWebhook(req,res) {
  const signature = req.get('X-Webhook-Signature') || '';
  if (!verifyWebhookSignature(req.body, signature, process.env.WEBHOOK_SECRET || '')) return fail(res,401,'Signature webhook absente ou invalide');
  let event;
  try { event=JSON.parse(req.body.toString('utf8')); } catch { return fail(res,422,'JSON webhook invalide'); }
  if (event.event === 'payment.succeeded') {
    if (!event.enrollment_id) return fail(res,422,'enrollment_id obligatoire');
    const enrollment=await Enrollment.findByIdAndUpdate(event.enrollment_id,{payment_status:'paid',status:'active'},{new:true});
    if (!enrollment) return fail(res,404,'Inscription introuvable');
  }
  return res.status(200).json({success:true,received:true});
}
