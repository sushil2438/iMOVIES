import React, { useState } from 'react';
import { FiLock, FiCheckCircle, FiXCircle, FiShield } from 'react-icons/fi';
import { paymentService } from '../services/paymentService.js';
import { getErrorMessage } from '../services/api.js';
import AlertMessage from './AlertMessage.jsx';

const loadRazorpayScript = () =>
  new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });

const PaymentModal = ({ booking, user, onSuccess, onFailure }) => {
  const [orderData, setOrderData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStartPayment = async () => {
    setError('');
    setLoading(true);
    try {
      const order = await paymentService.createOrder(booking._id);

      if (order.mode === 'razorpay') {
        const loaded = await loadRazorpayScript();
        if (!loaded) {
          throw new Error('Failed to load Razorpay SDK. Check your internet connection.');
        }

        const rzp = new window.Razorpay({
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: 'iMovies',
          description: `Tickets for ${booking.movie?.title}`,
          order_id: order.orderId,
          prefill: {
            name: user?.fullName || '',
            email: user?.email || '',
            contact: user?.phone || '',
          },
          theme: { color: '#e50914' },
          handler: async (response) => {
            try {
              const verified = await paymentService.verifyPayment({
                bookingId: booking._id,
                orderId: response.razorpay_order_id,
                paymentId: response.razorpay_payment_id,
                signature: response.razorpay_signature,
              });
              onSuccess(verified.booking);
            } catch (err) {
              const msg = getErrorMessage(err);
              setError(msg);
              onFailure?.(msg);
            }
          },
        });

        rzp.on('payment.failed', (resp) => {
          setError(resp.error?.description || 'Razorpay payment failed.');
        });

        rzp.open();
        setLoading(false);
        return;
      }

      setOrderData(order);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSimulatedComplete = async (outcome) => {
    if (!orderData) return;
    setError('');
    setLoading(true);
    try {
      const res = await paymentService.verifyPayment({
        bookingId: booking._id,
        orderId: orderData.orderId,
        simulateOutcome: outcome,
      });
      onSuccess(res.booking);
    } catch (err) {
      const msg = getErrorMessage(err);
      setError(msg);
      if (outcome === 'fail') {
        onFailure?.(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="im-surface p-4">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h5 className="text-white fw-bold mb-0 d-flex align-items-center gap-2">
          <FiLock className="text-danger" /> Secure Checkout
        </h5>
        <span className="badge bg-dark border border-secondary text-secondary">
          <FiShield className="me-1" /> Encrypted
        </span>
      </div>

      {error && <AlertMessage type="danger" message={error} onClose={() => setError('')} />}

      {!orderData ? (
        <div>
          <p className="text-secondary small mb-3">
            Proceed to pay <strong>&#8377;{booking.totalAmount}</strong> for{' '}
            <strong>{booking.seatDetails?.length}</strong> ticket(s). Your seats are temporarily
            locked while you complete payment.
          </p>
          <button
            type="button"
            className="btn btn-imovies w-100 py-2"
            disabled={loading}
            onClick={handleStartPayment}
          >
            {loading ? 'Initializing Payment...' : `Pay ₹${booking.totalAmount} Now`}
          </button>
        </div>
      ) : (
        <div className="im-elevated p-3">
          <div className="badge bg-warning text-dark mb-2">Simulated Payment Mode</div>
          <p className="small text-secondary mb-2">{orderData.notice}</p>
          <div className="small text-white mb-3">
            <div>
              <strong>Order ID:</strong> <code>{orderData.orderId}</code>
            </div>
            <div>
              <strong>Amount:</strong> &#8377;{orderData.amount}
            </div>
          </div>

          <div className="d-grid gap-2">
            <button
              type="button"
              className="btn btn-success d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
              onClick={() => handleSimulatedComplete('success')}
            >
              <FiCheckCircle />
              {loading ? 'Verifying...' : 'Confirm Simulated Payment'}
            </button>
            <button
              type="button"
              className="btn btn-outline-danger d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
              onClick={() => handleSimulatedComplete('fail')}
            >
              <FiXCircle /> Simulate Payment Failure (Release Seats)
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentModal;
