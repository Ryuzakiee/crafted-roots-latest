import Razorpay from 'razorpay';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const key_id = process.env.RAZORPAY_KEY_ID;
    const key_secret = process.env.RAZORPAY_KEY_SECRET;

    if (!key_id || !key_secret) {
      return NextResponse.json(
        { error: 'Razorpay API credentials are not configured on server.' },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { amount, currency = 'INR', receipt, notes } = body;

    // Minimum amount validation: 100 paise (₹1.00)
    const amountInPaise = Number(amount);
    if (!amountInPaise || amountInPaise < 100) {
      return NextResponse.json(
        { error: 'Invalid order amount. Minimum amount is 100 paise (₹1.00).' },
        { status: 400 }
      );
    }

    const instance = new Razorpay({
      key_id,
      key_secret,
    });

    const options = {
      amount: Math.round(amountInPaise),
      currency: currency || 'INR',
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: notes || { store: 'Crafted Roots' },
    };

    const order = await instance.orders.create(options);

    return NextResponse.json({
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      key_id,
    });
  } catch (error) {
    console.error('Razorpay create-order error:', error);
    const statusCode = error.statusCode || 500;
    return NextResponse.json(
      { error: error.error?.description || error.message || 'Failed to create Razorpay order.' },
      { status: statusCode }
    );
  }
}
