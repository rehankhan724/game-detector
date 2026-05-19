import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { motion } from "framer-motion";
import {
  CheckCircle,
  Crown,
  Zap,
  Shield,
  MessageCircle,
  Star,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Premium() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [paymentHistory, setPaymentHistory] = useState([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);

  useEffect(() => {
    fetchPaymentHistory();
  }, []);

  const fetchPaymentHistory = async () => {
    try {
      const response = await api.get("/payments/history");
      if (response.data.success) {
        setPaymentHistory(response.data.transactions);
      }
    } catch (error) {
      console.error("Failed to fetch payment history:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  };

  const isActive = (planName) => {
    if (isLoadingHistory) return false;

    const now = new Date();
    return paymentHistory.some((tx) => {
      if (!tx.expiry_date || !tx.is_payment) return false;
      const expiryDate = new Date(tx.expiry_date);
      return tx.plan_name === planName && expiryDate > now;
    });
  };

  const benefits = [
    {
      icon: <Shield size={20} className="text-yellow-400" />,
      text: "Ad-free experience across the platform",
    },
    {
      icon: <Zap size={20} className="text-yellow-400" />,
      text: "Unlimited Instant Game Checks",
    },
    {
      icon: <MessageCircle size={20} className="text-yellow-400" />,
      text: "Premium Chat Badge in all rooms",
    },
    {
      icon: <Crown size={20} className="text-yellow-400" />,
      text: "Priority Support & Early Access features",
    },
  ];

  const plans = [
    {
      name: "1 Month",
      price: 99,
      duration: "/ month",
      popular: false,
      value: false,
    },
    {
      name: "7 Months",
      price: 599,
      duration: "/ 7 months",
      popular: true,
      value: false,
    },
    {
      name: "1 Year",
      price: 999,
      duration: "/ year",
      popular: false,
      value: true,
    },
  ];


  const handleCancel = async () => {
    if (
      !window.confirm(
        "Are you sure you want to cancel your active subscription? You will lose Premium access immediately."
      )
    ) {
      return;
    }

    try {
      setIsCancelling(true);
      await api.post("/payments/cancel");
      setUser((prev) => (prev ? { ...prev, is_premium: false } : prev));
      await fetchPaymentHistory();
    } catch (error) {
      console.error("Failed to cancel subscription:", error);
      alert(
        error.response?.data?.error ||
          "Failed to cancel subscription. Please try again."
      );
    } finally {
      setIsCancelling(false);
    }
  };

  const handleSelectPlan = (plan) => {
    navigate("/demo-payment", {
      state: { plan: plan.name, amount: plan.price },
    });
  };

  return (
    <div className="min-h-screen text-white bg-gray-900 rounded-[2rem] overflow-hidden relative shadow-2xl border border-zinc-800/60">
      <Navbar />

      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] md:w-[600px] h-[300px] md:h-[600px] bg-gradient-to-r from-yellow-600/20 to-purple-600/20 blur-[100px] -z-10 rounded-full"></div>

      <div className="max-w-6xl px-4 py-20 mx-auto sm:px-6 lg:px-8 relative z-10 pt-32 text-center">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 mb-6 text-sm font-semibold text-yellow-400 border rounded-full bg-yellow-500/10 border-yellow-500/20">
            <Crown size={16} />
            <span>Game Detector Premium</span>
          </div>
          <h1 className="text-4xl md:text-6xl font-black mb-6 tracking-tight">
            Level Up Your Experience. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
              Select a Plan.
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-lg text-gray-400 mb-12">
            Unlock the ultimate gaming analysis toolkit. Faster checks, no ads,
            and exclusive community perks.
          </p>
        </motion.div>

        {user?.is_premium && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-2xl mx-auto mb-10 p-8 text-center border rounded-3xl bg-green-500/10 border-green-500/30 backdrop-blur-md"
          >
            <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-400" />
            <h3 className="text-2xl font-bold text-white mb-2">
              You are already Premium!
            </h3>
            <p className="text-lg text-green-300">
              Enjoy your unlimited perks and ad-free experience.
            </p>
          </motion.div>
        )}
        <div className="grid max-w-5xl grid-cols-1 gap-8 mx-auto md:grid-cols-3">
            {plans.map((plan, index) => {
              const active = isActive(plan.name);

              return (
                <motion.div
                  key={plan.name}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                  className={`relative flex flex-col p-8 bg-gray-900 border shadow-2xl rounded-3xl transition-transform duration-300 hover:-translate-y-2 ${
                    plan.popular || plan.value
                      ? "border-yellow-500/50 ring-1 ring-yellow-500/50 shadow-[0_0_25px_rgba(234,179,8,0.15)] scale-105 z-10"
                      : "border-gray-800"
                  }`}
                >
                  {(plan.popular || plan.value) && (
                    <div className="absolute inset-0 bg-gradient-to-b from-yellow-500/10 to-transparent rounded-3xl -z-10"></div>
                  )}

                  {plan.popular && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <span className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-gray-900 uppercase bg-yellow-400 rounded-full">
                        <Star size={12} className="fill-current" /> Most Popular
                      </span>
                    </div>
                  )}

                  {plan.value && (
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2">
                      <span className="flex items-center gap-1 px-3 py-1 text-xs font-bold text-white uppercase bg-purple-500 rounded-full">
                        <Zap size={12} className="fill-current" /> Best Value
                      </span>
                    </div>
                  )}

                  <h3 className="text-xl font-bold text-white mb-2">
                    {plan.name} Access
                  </h3>
                  <div className="flex items-baseline justify-center gap-1 mb-6">
                    <span className="text-4xl font-black text-white">
                      Ã¢â€šÂ¹{plan.price}
                    </span>
                    <span className="text-sm text-gray-400">
                      {plan.duration}
                    </span>
                  </div>

                  <div className="w-full h-px bg-gradient-to-r from-transparent via-gray-700 to-transparent mb-6"></div>

                  <ul className="flex flex-col flex-grow gap-4 text-left mb-8">
                    {benefits.map((benefit, idx) => (
                      <li key={idx} className="flex items-start gap-3">
                        <div className="mt-1 shrink-0">{benefit.icon}</div>
                        <span className="text-sm text-gray-300">
                          {benefit.text}
                        </span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={() => !active && handleSelectPlan(plan)}
                    disabled={active}
                    className={`w-full py-3 font-bold rounded-xl transition-all ${
                      active
                        ? "bg-gray-700 text-gray-400 cursor-not-allowed"
                        : plan.popular || plan.value
                          ? "bg-gradient-to-r from-yellow-500 to-yellow-600 text-gray-900 hover:shadow-lg hover:shadow-yellow-500/25 hover:from-yellow-400 hover:to-yellow-500"
                          : "bg-gray-800 text-white hover:bg-gray-700"
                    }`}
                  >
                    {active ? "Current Active Plan" : "Select Plan"}
                  </button>
                {active && (
                  <button
                    type="button"
                    onClick={handleCancel}
                    disabled={isCancelling}
                    className="mt-2 w-full text-red-500 border border-red-500 hover:bg-red-500/10 rounded py-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isCancelling ? "Cancelling..." : "Cancel Plan"}
                  </button>
                )}
                </motion.div>
              );
            })}
          </div>
      </div>
    </div>
  );
}
