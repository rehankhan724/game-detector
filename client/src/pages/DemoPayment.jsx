import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { CreditCard, CheckCircle, Loader2, ArrowLeft } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

export default function DemoPayment() {
  const location = useLocation();
  const navigate = useNavigate();
  const { checkAuth } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const [nameOnCard, setNameOnCard] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  // Get plan details from router state
  const planName = location.state?.plan || "Unknown Plan";
  const amount = location.state?.amount || 0;

  useEffect(() => {
    // If accessed directly without selecting a plan, redirect back
    if (!amount) {
      navigate("/premium");
    }
  }, [amount, navigate]);

  const handleProcessPayment = async (e) => {
    e.preventDefault();

    if (!nameOnCard || !cardNumber || !expiry || !cvv) {
      return alert("Please enter all fake card details first!");
    }

    setIsLoading(true);

    try {
      console.log("🎯 Sending demo payment request:", {
        plan_name: planName,
        amount: amount,
        payment_mode: "Demo Card",
      });

      // Simulate network processing for 2 seconds
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const response = await api.post("/payments/demo", {
        plan_name: planName,
        amount: amount,
        payment_mode: "Demo Card",
      });

      console.log("✅ Demo payment response:", response.data);

      if (response.data.success) {
        console.log("🎉 Payment successful! Updating auth context...");

        // Update global auth state immediately
        await checkAuth();

        console.log("✅ Auth context updated. Showing success UI...");

        // Set success state for UI feedback
        setIsSuccess(true);

        // Wait 1.5s then redirect
        setTimeout(() => {
          console.log("🔄 Redirecting to history page...");
          navigate("/history");
        }, 1500);
      } else {
        alert(response.data.error || "Payment processing failed");
        setIsLoading(false);
      }
    } catch (error) {
      console.error("❌ Demo payment failed:", error);
      const errorMsg =
        error.response?.data?.error || "Payment failed. Please try again.";
      alert(errorMsg);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-white bg-gray-900 rounded-[2rem] overflow-hidden relative shadow-2xl border border-zinc-800/60">
      <Navbar />

      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-gradient-to-r from-blue-600/20 to-purple-600/20 blur-[100px] -z-10 rounded-full"></div>

      <div className="max-w-2xl px-4 py-20 mx-auto sm:px-6 lg:px-8 relative z-10 pt-32">
        <button
          onClick={() => navigate("/premium")}
          className="flex items-center gap-2 mb-8 text-gray-400 transition-colors hover:text-white"
        >
          <ArrowLeft size={20} /> Back to Plans
        </button>

        <div className="p-8 bg-gray-800/50 backdrop-blur-md border rounded-3xl border-gray-700/50 shadow-xl">
          <div className="flex items-center justify-between mb-8 pb-8 border-b border-gray-700">
            <div>
              <h1 className="text-3xl font-black text-white mb-2">Checkout</h1>
              <p className="text-gray-400">Simulated Demo Payment</p>
            </div>
            <div className="p-4 bg-blue-500/10 rounded-2xl border border-blue-500/20">
              <CreditCard className="w-8 h-8 text-blue-400" />
            </div>
          </div>

          {/* Order Summary */}
          <div className="p-6 mb-8 bg-gray-900/50 rounded-2xl border border-gray-700/50">
            <h3 className="text-lg font-bold mb-4">Order Summary</h3>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Plan</span>
              <span className="font-semibold">{planName} Premium</span>
            </div>
            <div className="flex justify-between items-center text-xl font-bold mt-4 pt-4 border-t border-gray-700">
              <span>Total</span>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                ₹{amount}
              </span>
            </div>
          </div>

          {/* Payment Form */}
          {isSuccess ? (
            <div className="p-8 text-center bg-green-500/10 border border-green-500/20 rounded-2xl flex flex-col items-center">
              <CheckCircle className="w-16 h-16 text-green-400 mb-4" />
              <h3 className="text-2xl font-bold text-green-400 mb-2">
                Payment Successful!
              </h3>
              <p className="text-green-300">
                You are now Premium. Redirecting to your dashboard...
              </p>
            </div>
          ) : (
            <form onSubmit={handleProcessPayment} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Name on Card
                </label>
                <input
                  type="text"
                  value={nameOnCard}
                  onChange={(e) => setNameOnCard(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Card Number
                </label>
                <input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  placeholder="e.g. 4242 4242 4242 4242"
                  className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors font-mono tracking-wider"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Expiry Date
                  </label>
                  <input
                    type="text"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="MM/YY"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors font-mono"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    CVV
                  </label>
                  <input
                    type="text"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    className="w-full px-4 py-3 bg-gray-900/50 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-blue-500 transition-colors font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-4 font-bold rounded-xl transition-all bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Processing Payment...
                  </>
                ) : (
                  `Process Demo Payment - ₹${amount}`
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
