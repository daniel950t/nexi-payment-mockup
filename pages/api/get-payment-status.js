import { getPaymentStatus } from '../../server/nexi-api';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  // The orderId is passed as a query parameter from the frontend.
  const { orderId } = req.query;

  if (!orderId) {
    return res.status(400).json({ message: 'Order ID is required' });
  }

  try {
    const paymentStatus = await getPaymentStatus(orderId);
    res.status(200).json(paymentStatus);
  } catch (error) {
    console.error(`Error fetching status for order ${orderId}:`, error);
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
}