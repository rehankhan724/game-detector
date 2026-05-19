import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Shield, ShieldAlert, Check, X, AlertCircle } from "lucide-react";
import api from "../services/api";

export default function Settings() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get("/users/data-requests/pending");
      if (response.data.success) {
        setRequests(response.data.requests);
      }
    } catch (err) {
      console.error("Error fetching data requests:", err);
      setError("Failed to load your privacy settings.");
    } finally {
      setLoading(false);
    }
  };

  const handleRequest = async (requestId, status) => {
    try {
      setError(null);
      setSuccess(null);
      const response = await api.put(`/users/data-requests/${requestId}/handle`, {
        status,
      });

      if (response.data.success) {
        setSuccess(`Request successfully ${status}.`);
        setRequests(requests.filter((r) => r.id !== requestId));
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error handling data request:", err);
      setError(err.response?.data?.error || "Failed to update request status.");
      setTimeout(() => setError(null), 3000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-4xl mx-auto"
    >
      <div className="mb-8">
        <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl flex items-center gap-3">
          <Shield className="w-10 h-10 text-cyan-400" />
          Privacy Settings
        </h1>
        <p className="mt-2 text-gray-400">
          Manage your account security and data access permissions.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center gap-3 text-green-400">
          <Check className="w-5 h-5" />
          {success}
        </div>
      )}

      <div className="glass-card rounded-3xl p-6 md:p-8">
        <h2 className="font-orbitron text-xl font-bold text-white mb-6 border-b border-white/10 pb-4">
          Data Access Requests
        </h2>

        {loading ? (
          <div className="py-8 text-center text-gray-400 flex flex-col items-center justify-center">
            <div className="w-8 h-8 border-2 border-cyan-500/30 border-t-cyan-500 rounded-full animate-spin mb-4" />
            Loading privacy settings...
          </div>
        ) : requests.length === 0 ? (
          <div className="py-12 text-center text-gray-500">
            <Shield className="w-12 h-12 mx-auto mb-3 opacity-20" />
            <p>You have no pending data access requests.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                key={request.id}
                className="p-5 bg-gradient-to-r from-red-500/10 to-orange-500/5 border border-red-500/20 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex gap-4 items-start">
                  <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0">
                    <ShieldAlert className="w-6 h-6 text-red-400" />
                  </div>
                  <div>
                    <h3 className="text-white font-bold text-lg mb-1">
                      Support Access Request
                    </h3>
                    <p className="text-gray-300 text-sm leading-relaxed">
                      Superadmin <span className="font-semibold text-white">{request.requester_name}</span> ({request.requester_email}) is requesting access to your account for support purposes.
                      If accepted, they will be able to view and manage your data.
                    </p>
                    <p className="text-xs text-gray-500 mt-2">
                      Requested on {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-row md:flex-col gap-2 flex-shrink-0 mt-4 md:mt-0">
                  <button
                    onClick={() => handleRequest(request.id, "accepted")}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all font-medium"
                  >
                    <Check className="w-4 h-4" />
                    Accept
                  </button>
                  <button
                    onClick={() => handleRequest(request.id, "rejected")}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-2 bg-white/5 text-gray-300 hover:text-white hover:bg-white/10 rounded-xl transition-all font-medium border border-white/10"
                  >
                    <X className="w-4 h-4" />
                    Decline
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
