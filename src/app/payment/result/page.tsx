'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function PaymentResultPage() {
  const searchParams = useSearchParams();
  const [paymentStatus, setPaymentStatus] = useState<'loading' | 'success' | 'failed' | 'pending'>('loading');
  const [orderDetails, setOrderDetails] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const orderNumber = searchParams.get('order');

  useEffect(() => {
    const updatePaymentStatus = async () => {
      const orderNumber = searchParams.get('order');
      const statusId = searchParams.get('status_id');
      const billCode = searchParams.get('billcode');
      const transactionId = searchParams.get('transaction_id');
      
      console.log('Payment result params:', { orderNumber, statusId, billCode, transactionId });

      if (orderNumber && statusId) {
        try {
          // Update payment status via API
          const response = await fetch('/api/payment/update-status', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              orderNumber,
              statusId,
              billCode,
              transactionId
            }),
          });

          const result = await response.json();
          console.log('Status update result:', result);

          // Set UI status
          if (statusId === '1') {
            setPaymentStatus('success');
          } else if (statusId === '2') {
            setPaymentStatus('pending');
          } else {
            setPaymentStatus('failed');
          }

          // Fetch updated order details
          const orderResponse = await fetch(`/api/orders/${orderNumber}`);
          const orderResult = await orderResponse.json();
          
          if (orderResult.data) {
            setOrderDetails(orderResult.data);
          }

        } catch (error) {
          console.error('Error updating payment status:', error);
          setPaymentStatus('failed');
        }
      }
    };

    updatePaymentStatus();
  }, [searchParams]);

  const checkPaymentStatus = async (orderNumber: string) => {
    try {
      const response = await fetch(`/api/orders/${orderNumber}`);
      const result = await response.json();
      
      if (result.data) {
        setOrderDetails(result.data);
      }
    } catch (error) {
      console.error('Error fetching order details:', error);
    }
  };

  const getStatusIcon = () => {
    switch (paymentStatus) {
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'failed':
        return <XCircle className="w-16 h-16 text-red-500" />;
      case 'pending':
        return <Clock className="w-16 h-16 text-yellow-500" />;
      default:
        return <div className="w-16 h-16 animate-spin rounded-full border-4 border-blue-500 border-t-transparent" />;
    }
  };

  const getStatusMessage = () => {
    switch (paymentStatus) {
      case 'success':
        return {
          title: 'Payment Successful!',
          message: 'Your order has been confirmed and will be processed shortly.',
          color: 'text-green-600'
        };
      case 'failed':
        return {
          title: 'Payment Failed',
          message: 'Your payment could not be processed. Please try again.',
          color: 'text-red-600'
        };
      case 'pending':
        return {
          title: 'Payment Pending',
          message: 'Your payment is being processed. Please wait for confirmation.',
          color: 'text-yellow-600'
        };
      default:
        return {
          title: 'Processing...',
          message: 'Please wait while we verify your payment.',
          color: 'text-blue-600'
        };
    }
  };

  const statusInfo = getStatusMessage();

  const handleRetry = async () => {
    if (!orderNumber) return;
    setLoading(true);

    try {
      const res = await fetch('/api/orders/retry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderNumber }),
      });

      const result = await res.json();

      if (res.ok && result.paymentUrl) {
        window.location.href = result.paymentUrl;
      } else {
        toast.error(result.message || 'Failed to retry payment');
      }
    } catch (err) {
      toast.error('Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8 text-center">
        <div className="flex justify-center mb-6">
          {getStatusIcon()}
        </div>
        
        <h1 className={`text-2xl font-bold mb-4 ${statusInfo.color}`}>
          {statusInfo.title}
        </h1>
        
        <p className="text-gray-600 mb-6">
          {statusInfo.message}
        </p>

        {orderDetails && (
          <div className="bg-gray-50 rounded-lg p-4 mb-6 text-left">
            <h3 className="font-semibold mb-2">Order Details:</h3>
            <p className="text-sm text-gray-600">Order Number: {orderDetails.orderNumber}</p>
            <p className="text-sm text-gray-600">Amount: RM {parseFloat(orderDetails.totalAmount).toFixed(2)}</p>
            <p className="text-sm text-gray-600">Status: {orderDetails.status}</p>
          </div>
        )}

        <div className="space-y-3">
          {paymentStatus === 'success' && (
            <button
              onClick={() => window.location.href = '/check-order'}
              className="w-full bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors"
            >
              View My Orders
            </button>
          )}
          
          {paymentStatus === 'failed' && (
            <button
              onClick={handleRetry}
              disabled={loading}
              className={`w-full py-3 px-6 rounded-lg font-medium ${
                loading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              } text-white`}
            >
              {loading ? 'Retrying...' : 'Retry Payment'}
            </button>
          )}
          
          <button
            onClick={() => window.location.href = '/'}
            className="w-full bg-gray-600 text-white py-2 px-4 rounded-lg hover:bg-gray-700 transition-colors"
          >
            Back to Home
          </button>
        </div>
      </div>
    </div>
  );
}
