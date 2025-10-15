import type { VercelRequest, VercelResponse } from '@vercel/node';
import Stripe from 'stripe';

// Input validation helper
function validatePaymentIntentRequest(body: any): { isValid: boolean; error?: string; data?: { amountInCents: number; paymentMethodId: string } } {
  if (!body || typeof body !== 'object') {
    return { isValid: false, error: 'Request body must be an object' };
  }

  const { amountInCents, paymentMethodId } = body;

  // Validate amountInCents
  if (typeof amountInCents !== 'number') {
    return { isValid: false, error: 'amountInCents must be a number' };
  }
  if (amountInCents <= 0) {
    return { isValid: false, error: 'amountInCents must be greater than 0' };
  }
  if (amountInCents > 99999999) { // $999,999.99 max
    return { isValid: false, error: 'amountInCents exceeds maximum allowed amount' };
  }

  // Validate paymentMethodId
  if (typeof paymentMethodId !== 'string') {
    return { isValid: false, error: 'paymentMethodId must be a string' };
  }
  if (!paymentMethodId.trim()) {
    return { isValid: false, error: 'paymentMethodId cannot be empty' };
  }
  if (!paymentMethodId.startsWith('pm_')) {
    return { isValid: false, error: 'paymentMethodId must start with "pm_"' };
  }

  return { isValid: true, data: { amountInCents, paymentMethodId } };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Validate input
    const validation = validatePaymentIntentRequest(req.body);
    if (!validation.isValid) {
      return res.status(400).json({ error: validation.error });
    }

    const { amountInCents, paymentMethodId } = validation.data!;

    const secret = process.env.STRIPE_SECRET_KEY;
    if (!secret) {
      return res.status(500).json({ error: 'Missing STRIPE_SECRET_KEY on server' });
    }

    const stripe = new Stripe(secret, { apiVersion: '2024-06-20' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'usd',
      payment_method: paymentMethodId,
      confirm: true,
      // Enable automatic handling of next actions (3DS) when applicable
      automatic_payment_methods: { enabled: true },
    });

    return res.status(200).json({ clientSecret: paymentIntent.client_secret, status: paymentIntent.status });
  } catch (err: any) {
    return res.status(500).json({ error: err?.message || 'Unknown error' });
  }
}


