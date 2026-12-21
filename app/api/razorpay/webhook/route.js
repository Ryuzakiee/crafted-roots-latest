import { createAdminClient } from '@/lib/supabase/admin';
import { getRazorpayCredentials } from '@/lib/razorpay';
import { pushOrderToShiprocket } from '@/lib/shiprocket';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(req) {
  try {
    const rawBody = await req.text();
    const signature = req.headers.get('x-razorpay-signature');

    const { keySecret } = await getRazorpayCredentials();

    if (keySecret && signature) {
      const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(rawBody)
        .digest('hex');

      if (expectedSignature !== signature) {
        console.error('Razorpay Webhook: Signature verification failed.');
        return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    if (event === 'payment.captured' || event === 'order.paid') {
      const payment = payload.payload?.payment?.entity;
      const orderId = payment?.order_id;
      const receipt = payment?.notes?.receipt || payment?.description;

      if (orderId) {
        const supabase = createAdminClient();
        const { data: updatedOrder } = await supabase
          .from('orders')
          .update({
            payment_status: 'paid',
            status: 'processing',
            razorpay_payment_id: payment.id,
          })
          .eq('razorpay_order_id', orderId)
          .select('*')
          .maybeSingle();

        if (updatedOrder) {
          // Push automatically to Shiprocket
          pushOrderToShiprocket(updatedOrder).catch((e) =>
            console.warn('Webhook Shiprocket auto push:', e)
          );
        }
      }
    }

    return NextResponse.json({ status: 'ok' });
  } catch (err) {
    console.error('Razorpay Webhook error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
