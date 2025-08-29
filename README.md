# Nexi Payment Integration Mockup

This is a sample Next.js application demonstrating how to integrate with Nexi's XPay Hosted Payment Page (HPP) API. It covers the complete payment flow, including creating a payment, handling user redirection, and processing server-to-server notifications (webhooks) for reliable status updates.

## Features

-   **Payment Creation**: An API endpoint to initiate a payment with Nexi.
-   **Hosted Payment Page Redirection**: Redirects the user to Nexi's secure payment page.
-   **Client-Side Result Handling**: Simple pages to show the user whether their payment was successful or canceled.
-   **Server-to-Server Notifications (Webhooks)**: A secure endpoint to receive asynchronous payment status updates directly from Nexi's servers.
-   **HMAC Signature Verification**: Ensures that incoming webhooks are authentic and have not been tampered with.

## Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v16 or later recommended)
-   [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
-   A Nexi XPay Sandbox account to get your API credentials.

### Installation & Configuration

1.  **Clone the repository:**
    ```bash
    git clone <your-repository-url>
    cd theras-payment-mockup
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    yarn install
    ```

3.  **Set up environment variables:**
    Create a file named `.env.local` in the root of the project and add the following variables. You can get these values from your Nexi XPay developer dashboard.

    ```properties
    # Your public API key from the Nexi XPay dashboard
    NEXI_API_KEY=your_nexi_api_key_here

    # A secret key used to sign and verify webhook notifications.
    # You must configure this same secret in your Nexi dashboard.
    NEXI_WEBHOOK_SECRET=your_nexi_webhook_secret_here

    # The base URL of your application. For local development, this will be http://localhost:3000.
    # For webhook testing, you will need a public URL (see below).
    NEXT_PUBLIC_APP_URL=http://localhost:3000
    ```

### Running the Application

1.  **Start the development server:**
    ```bash
    npm run dev
    # or
    yarn dev
    ```

2.  Open your browser and navigate to `http://localhost:3000`. You should see the payment form.

## Webhook Testing with ngrok

To receive server-to-server notifications from Nexi on your local machine, your local server needs to be accessible from the public internet. ngrok is a great tool for this.

1.  **Install and run ngrok:**
    ```bash
    ngrok http 3000
    ```

2.  **Update your environment variable:**
    `ngrok` will give you a public URL (e.g., `https://<random-string>.ngrok.io`). Update the `NEXT_PUBLIC_APP_URL` in your `.env.local` file with this URL.

    ```properties
    NEXT_PUBLIC_APP_URL=https://<random-string>.ngrok.io
    ```

3.  **Restart your Next.js server.**

Now, when you create a payment, Nexi will be able to send notifications to your local `/api/nexi-notification` endpoint.

## API Endpoints

-   `POST /api/create-payment`
    -   Accepts an `amount` in the request body.
    -   Communicates with the Nexi API to create a payment session.
    -   Returns a `redirectUrl` to Nexi's Hosted Payment Page.

-   `POST /api/nexi-notification`
    -   Receives webhook notifications from Nexi.
    -   Verifies the request's authenticity using an HMAC signature and the `NEXI_WEBHOOK_SECRET`.
    -   Logs the payment status. In a real application, you would update your database here.

## Project Structure

```
./
├── pages/
│   ├── api/
│   │   ├── create-payment.js
│   │   └── nexi-notification.js
│   ├── index.js
│   ├── payment-cancel.js
│   └── payment-result.js
├── .env.local
└── package.json
```

## Test Credit Card data
https://developer.nexi.it/it/area-test/carte-di-pagamento

<!--
[PROMPT_SUGGESTION]How can I add a database to store payment transaction details?[/PROMPT_SUGGESTION]
[PROMPT_SUGGESTION]Refactor the frontend pages to improve styling and user experience.[/PROMPT_SUGGESTION]
