import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';


const loadScript = (src) => {
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = () => {
      resolve(true);
    };
    script.onerror = () => {
      resolve(false);
    };
    document.body.appendChild(script);
  });
};

const CheckoutButton = ({ amount = 99 }) => {
  const [isLoading, setIsLoading] = useState(false);
  const { user, setUser } = useAuth();

  useEffect(() => {
    loadScript('https://checkout.razorpay.com/v1/checkout.js');
  }, []);

  const handlePayment = async () => {
    setIsLoading(true);

    try {
      // 1. Create order
      const { data: orderData } = await axios.post(
        '/api/payments/create-order',
        { amount },
        { withCredentials: true }
      );

      if (!orderData.success) {
        toast.error('Failed to initialize payment');
        setIsLoading(false);
        return;
      }

      // 2. Open Razorpay modal
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID, // Use Vite env var prefix
        amount: orderData.order.amount,
        currency: orderData.order.currency,
        name: 'Game Detector Premium',
        description: 'Upgrade to Premium Membership',
        order_id: orderData.order.id,
        handler: async function (response) {
          try {
            // 3. Verify payment signature
            const verifyResponse = await axios.post(
              '/api/payments/verify',
              {
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              },
              { withCredentials: true }
            );

            if (verifyResponse.data.success) {
              toast.success('Payment successful! Welcome to Premium.');
              // Update user context instantly
              if (user && setUser) {
                setUser({ ...user, is_premium: true });
              }
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error('Payment verification failed. Please contact support.');
          }
        },
        prefill: {
          name: 'Gamer',
          email: 'gamer@example.com',
        },
        theme: {
          color: '#3B82F6', // Tailwind blue-500
        },
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.on('payment.failed', function (response) {
        toast.error('Payment failed: ' + response.error.description);
      });
      
      paymentObject.open();
    } catch (error) {
      console.error('Payment flow error:', error);
      toast.error(error.response?.data?.message || 'Error processing payment');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={isLoading}
      className={`
        relative inline-flex items-center justify-center px-8 py-3
        overflow-hidden font-bold text-white rounded-lg group
        bg-gradient-to-br from-purple-600 to-blue-500
        hover:from-purple-500 hover:to-blue-400
        focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2
        transition-all duration-300 shadow-[0_0_15px_rgba(139,92,246,0.5)]
        hover:shadow-[0_0_25px_rgba(139,92,246,0.7)]
        disabled:opacity-70 disabled:cursor-not-allowed
      `}
    >
      <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black"></span>
      <span className="relative flex items-center gap-2">
        {isLoading ? (
          <>
            <svg className="w-5 h-5 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            Processing...
          </>
        ) : (
          <>
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"></path>
            </svg>
            Upgrade to Premium ({amount} INR)
          </>
        )}
      </span>
    </button>
  );
};

export default CheckoutButton;
