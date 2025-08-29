import crypto from 'crypto';
import { createPayment } from '../../server/nexi-api';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  const { amount } = req.body;

  if (!amount || isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ message: 'Invalid amount' });
  }

  // Amount should be in cents for Nexi API
  const amountInCents = Math.round(parseFloat(amount) * 100);
  // In a real application, this should be a unique ID from your system (e.g., from your database).
  const orderId = `tcare-${crypto.randomBytes(8).toString('hex')}`;
  
  try {
    const paymentData = await createPayment(orderId, amountInCents);
    res.status(200).json({ redirectUrl: paymentData.hostedPage });
  } catch (error) {
    console.error('Error creating payment:', error);
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
}



