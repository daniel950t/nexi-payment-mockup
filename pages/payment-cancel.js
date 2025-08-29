import Link from 'next/link';
import { useRouter } from 'next/router';

export default function PaymentCancel() {
  const router = useRouter();
  const { paymentid } = router.query;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', height: '100vh', fontFamily: 'sans-serif', textAlign: 'center', padding: '1rem' }}>
      <h1>Pagamento Annullato</h1>
      <p>Il tuo pagamento è stato annullato. Non ti è stato addebitato alcun importo.</p>
      {paymentid && <p style={{ marginTop: '1rem' }}><strong>ID Pagamento:</strong> {paymentid}</p>}
      <div style={{ marginTop: '2rem' }}>
        <Link href="/">
          <a style={{ color: '#0070f3' }}>Riprova</a>
        </Link>
      </div>
    </div>
  );
}