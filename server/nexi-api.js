import crypto from "crypto";

const nexiApiUrl = `${process.env.NEXI_API_URL}`;
const nexiApiKey = process.env.NEXI_API_KEY;

export async function createPayment(orderId, amountInCents) {
  const payload = {
    order: {
      orderId: orderId,
      amount: amountInCents,
      currency: "EUR",
    },
    paymentSession: {
      amount: amountInCents,
      language: "ita",
      // In production, use your actual domain. For local dev, you might need a tunnel like ngrok.
      resultUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment-result?paymentid=${orderId}`,
      cancelUrl: `${process.env.NEXT_PUBLIC_APP_URL}/payment-cancel?paymentid=${orderId}`,
      // This is the server-to-server notification URL.
      notificationUrl: `${process.env.NEXT_PUBLIC_APP_URL}/api/nexi-notification`,
    },
  };

  try {
    const nexiResponse = await fetch(`${nexiApiUrl}/api/phoenix-0.0/psp/api/v1/orders/hpp`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": nexiApiKey,
        "Correlation-Id": crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
    });
    console.log("Nexi response:", nexiResponse);
    const data = await nexiResponse.json();

    if (!nexiResponse.ok) {
      console.error("Nexi API error:", data);
      throw new Error(
        data.errors?.[0]?.description ||
          `Nexi API responded with status ${nexiResponse.status}`
      );
    }

     return data;
  } catch (error) {
    console.error("Error creating payment:", error);
    throw new Error(error.message || "Internal Server Error");
  }
}


export async function getPaymentStatus(orderId) {
  try {
    console.log(`Fetching payment status for order ${orderId}...`);
    const _orderId = orderId.split(',')[0];
    const nexiResponse = await fetch(`${nexiApiUrl}/api/phoenix-0.0/psp/api/v1/orders/${_orderId}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        "X-Api-Key": nexiApiKey,
        "Correlation-Id": crypto.randomUUID(),
      },
    });
    
    const data = await nexiResponse.json();
    console.log("Nexi response json:", data);
    if (!nexiResponse.ok) {
      console.error("Nexi API error:", data);
      throw new Error(
        data.errors?.[0]?.description ||
          `Nexi API responded with status ${nexiResponse.status}`
      );
    }

    return data;
  } catch (error) {
    console.error("Error fetching payment status:", error);
    throw new Error(error.message || "Internal Server Error");
  }
}