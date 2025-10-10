import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';

// Helper to format amount from cents to EUR
const formatAmount = (amountInCents) => {
  if (amountInCents === null || amountInCents === undefined || isNaN(amountInCents)) {
    return 'N/D';
  }
  const amount = parseFloat(amountInCents) / 100;
  return new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' }).format(amount);
};

export default function PaymentResult() {
  const router = useRouter();
  // Nexi redirects here with query parameters. `paymentid` should be the `orderId`.
  // We rename `result` to `queryResult` to avoid confusion with the final status from the API.
  const { paymentid, result: queryResult } = router.query;

  const [paymentDetails, setPaymentDetails] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Fetch payment status only when the router is ready and we have a paymentid.
    if (router.isReady && paymentid) {
      const fetchPaymentStatus = async () => {
        setIsLoading(true);
        setError(null);
        try {
          // Call our new, secure API route to get the payment status.
          const res = await fetch(`/api/get-payment-status?orderId=${paymentid}`);
          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.message || 'Failed to fetch payment details.');
          }
          const data = await res.json();
          setPaymentDetails(data);
        } catch (err) {
          setError(err.message);
        } finally {
          setIsLoading(false);
        }
      };
      fetchPaymentStatus();
    } else if (router.isReady) {
      // If the router is ready but there's no paymentid, stop loading.
      setIsLoading(false);
    }
  }, [router.isReady, paymentid]);

  // Determine if the payment was successful based on the 'result' parameter.
  // We prioritize the server-fetched data, falling back to the URL parameter.
  // The final status can be one of several values indicating success.
  const finalStatus = paymentDetails?.orderStatus?.lastOperationType || queryResult;
  const isSuccess = ['AUTHORIZATION', 'AUTHORIZED', 'CAPTURE', 'CAPTURED', 'EXECUTED'].includes(finalStatus);

  const renderContent = () => {
    if (isLoading) {
      return <p>Caricamento dettagli del pagamento...</p>;
    }

    return (
      <>
        <h1>{isSuccess ? 'Pagamento Riuscito!' : 'Esito Pagamento'}</h1>
        <p>
          {isSuccess
            ? 'Grazie per il tuo pagamento.'
            : 'Il tuo pagamento è in elaborazione o non è andato a buon fine.'}
        </p>

        <div style={{ marginTop: '2rem', padding: '1rem', border: '1px solid #ccc', borderRadius: '8px', minWidth: '320px', background: '#f9f9f9', textAlign: 'left' }}>
          <h2 style={{ textAlign: 'center' }}>Dettagli Transazione</h2>
          {error && <p style={{ color: 'red' }}>Errore nel recupero dei dettagli: {error}</p>}
          <p style={{ wordBreak: 'break-all' }}>
            <strong>ID Pagamento:</strong> {paymentid || 'N/D'}
          </p>
         
          {paymentDetails ? (
            <>
              <p>
                <strong>Esito (da API):</strong> {paymentDetails.orderStatus?.lastOperationType || 'Non disponibile'}
              </p>
              <p>
                <strong>Importo Autorizzato:</strong> {formatAmount(paymentDetails.orderStatus?.authorizedAmount)}
              </p>
              <p>
                <strong>ID Transazione:</strong> {paymentDetails.operations?.[0]?.operationId || 'N/D'}
              </p>
              <p>
                <strong>Data Transazione:</strong> {paymentDetails.orderStatus?.lastOperationTime || 'N/D'}
              </p>
              <p>
                <strong>Circuito:</strong> {paymentDetails.operations?.[0]?.paymentCircuit || 'N/D'}
              </p>              
              <p>
                <strong>Strumento di pagamento:</strong> {paymentDetails.operations?.[0]?.paymentInstrumentInfo || 'N/D'}
              </p>
            </>
          ) : (
            !error && <p>Recupero dettagli aggiuntivi...</p>
          )}
        </div>
      </>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', textAlign: 'center', padding: '1rem' }}>
      {renderContent()}
      <div style={{ marginTop: '2rem' }}>
        <Link href="/">
          <a style={{ color: '#0070f3' }}>Effettua un altro pagamento</a>
        </Link>
      </div>
    </div>
  );
}