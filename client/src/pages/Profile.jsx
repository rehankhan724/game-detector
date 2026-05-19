import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  User,
  Shield,
  Lock,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Eye,
  Clock,
  Mail,
  Loader2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import api from "../services/api";

export default function Profile() {
  const { user, updateUserProfile } = useAuth();
  const [dataRequests, setDataRequests] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  // Form input states
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(null);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (user) {
      setName(user.name || "");
      setEmail(user.email || "");
    }
  }, [user]);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!name.trim() || !email.trim()) {
      setFormError("Name and email are required.");
      return;
    }

    try {
      setIsSubmitting(true);
      const result = await updateUserProfile(name.trim(), email.trim());
      if (result.success) {
        setFormSuccess(result.message || "Profile updated successfully!");
        setTimeout(() => setFormSuccess(null), 4000);
      }
    } catch (err) {
      console.error("Error saving profile details:", err);
      setFormError(err.response?.data?.error || err.message || "Failed to update profile.");
      setTimeout(() => setFormError(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchPendingDataRequests();
    }
  }, [user]);

  const fetchPendingDataRequests = async () => {
    try {
      setLoading(true);
      const response = await api.get("/users/data-requests/pending");
      if (response.data.success) {
        setDataRequests(response.data.requests);
      }
    } catch (err) {
      console.error("Error fetching data requests:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleRespondToRequest = async (requestId, status) => {
    try {
      const response = await api.put(
        `/users/data-requests/${requestId}/respond`,
        { status },
      );
      if (response.data.success) {
        setSuccess(`Data access request ${status}`);
        fetchPendingDataRequests();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error responding to request:", err);
      setError(err.response?.data?.error || "Failed to respond");
      setTimeout(() => setError(null), 3000);
    }
  };

  const getRequesterRoleBadge = (role) => {
    switch (role) {
      case "superadmin":
        return "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30";
      case "admin":
        return "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border-red-500/30";
      case "manager":
        return "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-4xl"
    >
      <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl">
        Profile
      </h1>
      <p className="mt-2 text-gray-400">Your account details</p>

      {/* Alerts */}
      {error && (
        <div className="mt-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400">
          <XCircle className="w-5 h-5" />
          {error}
        </div>
      )}
      {success && (
        <div className="mt-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center gap-3 text-green-400">
          <CheckCircle className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* Account Details & Edit Form */}
      <div className="glass-card mt-8 rounded-3xl p-8">
        <div className="flex items-center gap-4 mb-8">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600/40 to-purple-600/40 border border-white/10">
            <User className="w-8 h-8 text-cyan-300" />
          </div>
          <div>
            <h2 className="font-orbitron text-xl font-bold text-white">
              Account Profile
            </h2>
            <p className="text-sm text-gray-400">Update your account name and email address</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {user?.role && (
              <span
                className={`px-4 py-2 rounded-full text-xs font-medium border ${getRequesterRoleBadge(
                  user.role,
                )}`}
              >
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </span>
            )}
            {user?.active_plan_name && (
              <span
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-all duration-300 ${
                  user.active_plan_name === 'Free'
                    ? 'bg-zinc-800 text-zinc-400 border-zinc-700/60'
                    : 'bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border-yellow-500/30 font-orbitron shadow-[0_0_12px_rgba(234,179,8,0.15)] font-bold'
                }`}
              >
                {user.active_plan_name === 'Free' ? 'Free Tier' : user.active_plan_name}
              </span>
            )}
          </div>
        </div>

        <form onSubmit={handleSaveChanges} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <label htmlFor="profile-name" className="text-xs uppercase tracking-wider text-gray-400 font-medium ml-1 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-cyan-400" /> Display Name
              </label>
              <input
                type="text"
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 border border-white/10 bg-white/5"
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="profile-email" className="text-xs uppercase tracking-wider text-gray-400 font-medium ml-1 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-cyan-400" /> Email Address
              </label>
              <input
                type="email"
                id="profile-email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="glass-input w-full px-4 py-3 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 border border-white/10 bg-white/5"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-white/10">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Account Status
              </p>
              <p className="mt-1 text-sm">
                {user?.active_plan_name && user.active_plan_name !== 'Free' ? (
                  <span className="text-yellow-400 font-semibold flex items-center gap-1 font-orbitron">
                    👑 {user.active_plan_name} Member
                  </span>
                ) : (
                  <span className="text-zinc-400">Free Account</span>
                )}
              </p>
            </div>

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-semibold shadow-lg shadow-cyan-600/25 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>

        {/* Form feedback banners below form */}
        {(formError || formSuccess) && (
          <div className="mt-6 pt-4 border-t border-white/10">
            {formError && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex items-center gap-3 text-red-400 text-sm">
                <XCircle className="w-5 h-5 flex-shrink-0" />
                <span>{formError}</span>
              </div>
            )}
            {formSuccess && (
              <div className="p-4 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center gap-3 text-green-400 text-sm">
                <CheckCircle className="w-5 h-5 flex-shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Privacy & Security Section */}
      <div className="glass-card mt-8 rounded-3xl p-8">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-cyan-400" />
          <h2 className="font-orbitron text-xl font-bold text-white">
            Privacy & Security
          </h2>
        </div>

        <p className="text-gray-400 text-sm mb-6">
          Manage who can access your personal data. Superadmins may request
          access to view your account information for administrative purposes.
          You have full control to accept or reject these requests.
        </p>

        {/* Pending Data Access Requests */}
        <div>
          <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
            <Eye className="w-4 h-4" />
            Pending Data Access Requests
          </h3>

          {loading ? (
            <div className="text-gray-500 text-sm">Loading requests...</div>
          ) : dataRequests.length === 0 ? (
            <div className="p-6 bg-white/5 rounded-xl border border-white/10">
              <div className="flex items-center gap-3 text-gray-400">
                <CheckCircle className="w-5 h-5 text-green-400" />
                <span className="text-sm">
                  No pending data access requests. Your data is private.
                </span>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {dataRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-6 bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl border border-yellow-500/30"
                >
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-yellow-500/20 border border-yellow-500/30">
                      <AlertTriangle className="w-6 h-6 text-yellow-400" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-white">
                          {request.requester_name}
                        </h4>
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium border ${getRequesterRoleBadge(
                            request.requester_role,
                          )}`}
                        >
                          {request.requester_role?.charAt(0).toUpperCase() +
                            request.requester_role?.slice(1)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400 mt-1">
                        {request.requester_email}
                      </p>
                      <p className="text-sm text-yellow-400 mt-3 font-medium">
                        A {request.requester_role} has requested access to view
                        your personal data.
                      </p>
                      <p className="text-xs text-gray-500 mt-2">
                        Requested on{" "}
                        {new Date(request.created_at).toLocaleString()}
                      </p>

                      <div className="flex gap-3 mt-4">
                        <button
                          onClick={() =>
                            handleRespondToRequest(request.id, "accepted")
                          }
                          className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-xl hover:bg-green-700 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" />
                          Accept
                        </button>
                        <button
                          onClick={() =>
                            handleRespondToRequest(request.id, "rejected")
                          }
                          className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-colors"
                        >
                          <XCircle className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Security Settings */}
        <div className="mt-8 pt-8 border-t border-white/10">
          <h3 className="text-sm uppercase tracking-wider text-gray-500 mb-4 flex items-center gap-2">
            <Lock className="w-4 h-4" />
            Security Settings
          </h3>

          <div className="space-y-4">
            <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-white font-medium">
                  Two-Factor Authentication
                </p>
                <p className="text-sm text-gray-500">
                  Add an extra layer of security to your account
                </p>
              </div>
              <button className="px-4 py-2 bg-cyan-600/20 text-cyan-400 rounded-xl text-sm font-medium border border-cyan-500/30 hover:bg-cyan-600/30 transition-colors">
                Enable
              </button>
            </div>

            <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Session Management</p>
                <p className="text-sm text-gray-500">
                  View and manage your active sessions
                </p>
              </div>
              <button className="px-4 py-2 bg-cyan-600/20 text-cyan-400 rounded-xl text-sm font-medium border border-cyan-500/30 hover:bg-cyan-600/30 transition-colors">
                Manage
              </button>
            </div>

            <div className="p-4 bg-white/5 rounded-xl flex items-center justify-between">
              <div>
                <p className="text-white font-medium">Data Export</p>
                <p className="text-sm text-gray-500">
                  Download a copy of your personal data
                </p>
              </div>
              <button className="px-4 py-2 bg-cyan-600/20 text-cyan-400 rounded-xl text-sm font-medium border border-cyan-500/30 hover:bg-cyan-600/30 transition-colors">
                Export
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
