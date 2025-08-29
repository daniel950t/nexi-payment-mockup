import crypto from 'crypto';

/**
 * This is a secret key that you should configure with Nexi and store securely in your environment variables.
 * It's used to verify the authenticity of incoming notifications to prevent spoofing.
 */
const nexiWebhookSecret = process.env.NEXI_WEBHOOK_SECRET;

/**
 * To get the raw body, we need to disable Next.js's default body parser for this route.
 * This is crucial for signature verification, which requires the raw, unparsed request body.
 */
export const config = {
  api: {
    bodyParser: false,
  },
};

// Helper function to buffer the request stream and get the raw body
function getRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', (err) => reject(err));
  });
}

/**
 * Verifies the HMAC signature of the incoming webhook request.
 * @param {Buffer} rawBody - The raw request body.
 * @param {string} signature - The signature from the request header.
 * @returns {boolean} - True if the signature is valid, false otherwise.
 */
function verifySignature(rawBody, signature) {
  if (!signature || !rawBody || !nexiWebhookSecret) {
    return false;
  }

  const expectedSignature = crypto
    .createHmac('sha256', nexiWebhookSecret)
    .update(rawBody)
    .digest('hex');

  // Use timingSafeEqual to prevent timing attacks
  try {
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
  } catch (error) {
    console.error('Error during signature comparison:', error.message);
    return false;
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ message: 'Method Not Allowed' });
  }

  try {
    const rawBody = await getRawBody(req);
    // IMPORTANT: Nexi's documentation must specify which header contains the signature.
    // 'mac' is a common one for their APIs. Check your specific integration docs.
    const signature = req.headers['mac'];

    if (!verifySignature(rawBody, signature)) {
      console.error('Invalid Nexi webhook signature received.');
      return res.status(400).json({ message: 'Invalid signature' });
    }

    // Signature is valid, we can now safely process the notification.
    const notification = JSON.parse(rawBody.toString());

    // NOTE: The structure of the notification payload depends on Nexi's API.
    // Consult the Nexi documentation for the exact payload structure.
    const { orderId, result, eventType } = notification;

    console.log(`Received verified notification for order ${orderId}. Event: ${eventType}, Result: ${result}`);

    // Here, you would implement your business logic, like updating the order status in your database.
    if (result === 'AUTHORIZED' || result === 'CAPTURED') {
      console.log(`Payment for order ${orderId} was successful.`);
    } else {
      console.log(`Payment for order ${orderId} has status: ${result}.`);
    }

    res.status(200).json({ received: true });
  } catch (error) {
    console.error('Error processing Nexi notification:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}