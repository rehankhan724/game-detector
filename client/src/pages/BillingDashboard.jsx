import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import { toast } from "react-hot-toast";
import Navbar from "../components/Navbar";

const BillingDashboard = () => {
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [myPlan, setMyPlan] = useState(null);
  const [planLoading, setPlanLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
    fetchCurrentPlan();
  }, []);

  const fetchCurrentPlan = async () => {
    try {
      setPlanLoading(true);
      const response = await api.get("/users/my-plan");
      if (response.data.success) {
        setMyPlan(response.data.myPlan);
      }
    } catch (error) {
      console.error("Failed to fetch current plan:", error);
    } finally {
      setPlanLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      console.log("📋 Fetching transactions from /payments/history...");
      const response = await api.get("/payments/history");

      console.log("✅ Response received:", response.data);

      if (response.data.success) {
        console.log("📊 Transactions:", response.data.transactions);
        setTransactions(response.data.transactions);
      } else {
        console.warn(
          "⚠️ Payment history returned success false:",
          response.data,
        );
        toast.error("Failed to load payment history");
      }
    } catch (error) {
      console.error("❌ Failed to fetch transactions", error);
      toast.error("Failed to load payment history");
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusBadge = (isPayment) => {
    if (isPayment) {
      return (
        <span className="px-3 py-1 text-xs font-medium text-green-400 rounded-full bg-green-500/20 border border-green-500/20">
          Successful
        </span>
      );
    } else {
      return (
        <span className="px-3 py-1 text-xs font-medium text-red-400 rounded-full bg-red-500/20 border border-red-500/20">
          Failed
        </span>
      );
    }
  };

  return (
    <div className="min-h-screen text-white bg-gray-900">
      <Navbar />
      <div className="max-w-6xl px-4 py-12 mx-auto sm:px-6 lg:px-8 pt-24">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-blue-500">
            Billing Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            Track your premium membership payments and transaction history.
          </p>
        </div>

        {/* Current Plan Overview Card */}
        <div className="mb-8">
          {planLoading ? (
            <div className="animate-pulse bg-gray-800/50 border border-gray-700 h-28 rounded-xl"></div>
          ) : myPlan ? (
            <div className="p-6 bg-gradient-to-br from-gray-800/80 to-gray-900/60 border border-gray-700 rounded-xl relative overflow-hidden shadow-2xl backdrop-blur-md">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-[40px] rounded-full pointer-events-none"></div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Current Subscription Plan
                  </p>
                  
                  <div className="flex items-center gap-3 mt-1.5">
                    <h2 className="text-2xl font-bold text-white font-orbitron">
                      {myPlan.plan_name}
                    </h2>
                    {myPlan.is_active ? (
                      <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full">
                        Active
                      </span>
                    ) : (
                      <span className="px-2.5 py-0.5 text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30 rounded-full">
                        Free Tier
                      </span>
                    )}
                  </div>

                  {myPlan.is_active && myPlan.expiry_date && (
                    <p className="text-xs text-gray-400 mt-2">
                      Valid until:{" "}
                      <span className="text-white font-semibold">
                        {new Date(myPlan.expiry_date).toLocaleDateString(undefined, {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </span>
                    </p>
                  )}
                </div>

                <div>
                  {!myPlan.is_active || myPlan.plan_name === "Free Tier" ? (
                    <Link
                      to="/premium"
                      className="inline-flex items-center justify-center px-6 py-3 text-sm font-semibold text-gray-900 bg-gradient-to-r from-yellow-400 to-yellow-500 hover:from-yellow-300 hover:to-yellow-400 rounded-xl transition-all duration-300 shadow-[0_0_15px_rgba(234,179,8,0.2)] hover:shadow-[0_0_20px_rgba(234,179,8,0.35)]"
                    >
                      Upgrade Now
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-sm text-purple-400 font-semibold bg-purple-500/10 border border-purple-500/20 px-4 py-2 rounded-xl">
                      ⚡ Premium Member
                    </span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="overflow-hidden bg-gray-800 border border-gray-700 rounded-xl shadow-2xl">
          <div className="p-6">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <svg
                  className="w-8 h-8 text-purple-500 animate-spin"
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  ></circle>
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              </div>
            ) : transactions.length === 0 ? (
              <div className="py-12 text-center">
                <svg
                  className="w-12 h-12 mx-auto text-gray-500 mb-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                  ></path>
                </svg>
                <h3 className="text-lg font-medium text-gray-300">
                  No transactions found
                </h3>
                <p className="mt-1 text-gray-500">
                  You haven't made any premium payments yet.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Date
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Plan Name
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Amount
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Payment Mode
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Status
                      </th>
                      <th className="px-6 py-4 text-sm font-semibold text-gray-300">
                        Expires On
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-gray-700/30"
                      >
                        <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">
                          {new Date(tx.created_date).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            },
                          )}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-300 whitespace-nowrap">
                          {tx.plan_name} Premium
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-white whitespace-nowrap">
                          ₹{tx.amount}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">
                          {tx.payment_mode}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(tx.is_payment)}
                        </td>
                        <td className="px-6 py-4 text-sm text-gray-400 whitespace-nowrap">
                          {tx.expiry_date ? (
                            <>
                              {new Date(tx.expiry_date).toLocaleDateString(
                                "en-US",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                },
                              )}
                              {new Date(tx.expiry_date) <= new Date() && (
                                <span className="ml-2 text-red-400 text-xs font-medium">
                                  (Expired)
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="text-gray-600">N/A</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BillingDashboard;
