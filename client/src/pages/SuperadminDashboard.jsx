import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  Shield,
  Eye,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search,
  Edit,
  Trash2,
  Save,
  X,
  CreditCard,
  Zap,
} from "lucide-react";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export default function SuperadminDashboard() {
  const { user, impersonate } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showManageModal, setShowManageModal] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchLoading, setSearchLoading] = useState(false);
  // Manage User Data Modal state
  const [manageForm, setManageForm] = useState({ name: "", email: "", role: "user" });
  const [manageLoading, setManageLoading] = useState(false);
  const [overrideLoading, setOverrideLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const response = await api.get("/superadmin/users");
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (err) {
      console.error("Error fetching users:", err);
      setError("Failed to fetch users");
    } finally {
      setLoading(false);
    }
  };

  const handleSearchAndRequestAccess = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) {
      setError("Please enter an email or username to search");
      return;
    }

    try {
      setSearchLoading(true);
      setError(null);
      setSuccess(null);

      const response = await api.post(
        "/superadmin/users/search-request-access",
        {
          searchTerm: searchTerm.trim(),
        },
      );

      if (response.data.success) {
        setSuccess(
          `Data access request sent to ${response.data.targetUser.name} (${response.data.targetUser.email})`,
        );
        setSearchTerm("");
        fetchUsers(); // Refresh the users list to show updated status
      }
    } catch (err) {
      console.error("Error searching and requesting access:", err);
      setError(
        err.response?.data?.error || "Failed to search user or send request",
      );
    } finally {
      setSearchLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      const response = await api.put("/superadmin/users/role", {
        userId,
        newRole,
      });
      if (response.data.success) {
        setSuccess(`User role updated to ${newRole}`);
        fetchUsers();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error updating role:", err);
      setError(err.response?.data?.error || "Failed to update role");
      setTimeout(() => setError(null), 3000);
      fetchUsers(); // Revert the change
    }
  };

  const handleRequestAccess = async (targetUserId) => {
    try {
      const response = await api.post(
        `/superadmin/users/${targetUserId}/request-access`,
      );
      if (response.data.success) {
        setSuccess("Data access request sent");
        fetchUsers();
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error requesting access:", err);
      setError(err.response?.data?.error || "Failed to request access");
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleOpenViewModal = async (targetUser) => {
    setSelectedUser(targetUser);
    setUserData(targetUser);
    setShowModal(true);

    if (targetUser.dataAccessStatus === "accepted") {
      try {
        const response = await api.get(
          `/superadmin/users/${targetUser.id}/accepted-data`,
        );
        if (response.data.success) {
          setUserData(response.data.userData);
        }
      } catch (err) {
        console.error("Error loading deep view details:", err);
      }
    }
  };

  const handleOpenUpdateModal = (targetUser) => {
    setSelectedUser(targetUser);
    setManageForm({
      name: targetUser.name || "",
      email: targetUser.email || "",
      role: targetUser.role || "user",
    });
    setShowManageModal(true);
  };

  const handleDirectDelete = async (targetUser) => {
    if (!targetUser) return;

    if (
      !window.confirm(
        `Are you sure you want to delete this user?\n\nName: ${targetUser.name}\nEmail: ${targetUser.email}\n\nThis action cannot be undone and will hard-delete the user's data.`
      )
    ) {
      return;
    }

    try {
      setError(null);
      setSuccess(null);
      const response = await api.delete(`/superadmin/users/${targetUser.id}`);

      if (response.data.success) {
        setSuccess("User deleted successfully");
        setUsers(users.filter((u) => u.id !== targetUser.id));
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error deleting user:", err);
      setError(err.response?.data?.error || "Failed to delete user");
      setTimeout(() => setError(null), 3000);
    }
  };

  const handleImpersonateUser = async (userId) => {
    try {
      const response = await api.get(`/superadmin/users/${userId}/impersonate`);
      if (response.data.success) {
        impersonate(response.data.token, response.data.user);
        navigate("/");
      }
    } catch (err) {
      console.error("Error impersonating user:", err);
      setError(err.response?.data?.error || "Failed to impersonate user");
      setTimeout(() => setError(null), 3000);
    }
  };

  // Handle updating user data (name/email/role)
  const handleUpdateUserData = async () => {
    if (!selectedUser) return;

    try {
      setManageLoading(true);
      setError(null);
      setSuccess(null);

      const response = await api.put(
        `/superadmin/users/${selectedUser.id}/details`,
        {
          name: manageForm.name,
          email: manageForm.email,
          role: manageForm.role,
        },
      );

      if (response.data.success) {
        setSuccess("User details updated successfully");
        setShowManageModal(false);
        fetchUsers(); // Refresh the users list
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error updating user details:", err);
      setError(err.response?.data?.error || "Failed to update user details");
      setTimeout(() => setError(null), 3000);
    } finally {
      setManageLoading(false);
    }
  };

  // Handle deleting a user
  const handleDeleteUser = async () => {
    if (!selectedUser) return;
    await handleDirectDelete(selectedUser);
    setShowManageModal(false);
  };

  const handleOverridePremium = async (userId, targetStatus) => {
    try {
      setOverrideLoading(true);
      setError(null);
      setSuccess(null);

      const response = await api.put(`/superadmin/users/${userId}/details`, {
        is_premium: targetStatus,
      });

      if (response.data.success) {
        setSuccess(`Premium status successfully ${targetStatus ? "granted" : "revoked"}`);
        
        // Instantly update local list state
        setUsers((prevUsers) =>
          prevUsers.map((u) => (u.id === userId ? { ...u, is_premium: targetStatus } : u))
        );

        // Fetch fresh deep details to refresh the open modal
        const detailsResponse = await api.get(`/superadmin/users/${userId}/accepted-data`);
        if (detailsResponse.data.success) {
          setUserData(detailsResponse.data.userData);
        }
        
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (err) {
      console.error("Error overriding subscription:", err);
      setError(err.response?.data?.error || "Failed to update subscription status");
      setTimeout(() => setError(null), 4000);
    } finally {
      setOverrideLoading(false);
    }
  };

  const getAccessButton = (userData) => {
    switch (userData.dataAccessStatus) {
      case "none":
        return (
          <button
            onClick={() => handleRequestAccess(userData.id)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg shadow-cyan-500/25"
          >
            <Shield className="w-4 h-4" />
            <span>Request Access</span>
          </button>
        );
      case "pending":
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-yellow-500/20 text-yellow-400 rounded-xl border border-yellow-500/30">
            <Clock className="w-4 h-4 animate-pulse" />
            <span>Pending</span>
          </div>
        );
      case "accepted":
        return (
          <div className="flex gap-2">
            <button
              onClick={() => handleViewPersonalData(userData.id)}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-green-600 to-emerald-600 text-white rounded-xl hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-lg shadow-green-500/25"
            >
              <Eye className="w-4 h-4" />
              <span>Manage</span>
            </button>
            <button
              onClick={() => handleImpersonateUser(userData.id)}
              className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-lg shadow-purple-500/25"
            >
              <Users className="w-4 h-4" />
              <span>Impersonate</span>
            </button>
          </div>
        );
      case "rejected":
        return (
          <div className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-xl border border-red-500/30">
            <XCircle className="w-4 h-4" />
            <span>Rejected</span>
          </div>
        );
      default:
        return null;
    }
  };

  const getRoleBadgeColor = (role) => {
    switch (role) {
      case "superadmin":
        return "bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border-purple-500/30";
      case "admin":
        return "bg-gradient-to-r from-red-500/20 to-orange-500/20 text-red-400 border-red-500/30";
      case "manager":
        return "bg-gradient-to-r from-blue-500/20 to-cyan-500/20 text-blue-400 border-blue-500/30";
      case "hr":
        return "bg-gradient-to-r from-green-500/20 to-emerald-500/20 text-green-400 border-green-500/30";
      case "team_leader":
        return "bg-gradient-to-r from-amber-500/20 to-yellow-500/20 text-amber-400 border-amber-500/30";
      case "best_employee":
        return "bg-gradient-to-r from-rose-500/20 to-pink-500/20 text-rose-400 border-rose-500/30";
      case "tester":
        return "bg-gradient-to-r from-teal-500/20 to-cyan-500/20 text-teal-400 border-teal-500/30";
      case "qa":
        return "bg-gradient-to-r from-indigo-500/20 to-violet-500/20 text-indigo-400 border-indigo-500/30";
      default:
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="max-w-7xl mx-auto"
    >
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-orbitron text-3xl font-black text-white md:text-4xl flex items-center gap-3">
          <Shield className="w-10 h-10 text-cyan-400" />
          Superadmin Dashboard
        </h1>
        <p className="mt-2 text-gray-400">
          Manage user roles and data access permissions
        </p>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-6 p-4 bg-red-500/20 border border-red-500/30 rounded-xl flex items-center gap-3 text-red-400">
          <AlertCircle className="w-5 h-5" />
          {error}
        </div>
      )}
      {success && (
        <div className="mb-6 p-4 bg-green-500/20 border border-green-500/30 rounded-xl flex items-center gap-3 text-green-400">
          <CheckCircle className="w-5 h-5" />
          {success}
        </div>
      )}

      {/* Search Bar Section - Request Data Access */}
      <div className="glass-card rounded-3xl p-6 mb-8">
        <h2 className="font-orbitron text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Search className="w-5 h-5 text-cyan-400" />
          Request Data Access
        </h2>
        <p className="text-sm text-gray-400 mb-4">
          Search for a user by exact email or username to request access to
          their data. The user must accept your request before you can view
          their information.
        </p>
        <form onSubmit={handleSearchAndRequestAccess} className="flex gap-3">
          <div className="flex-1">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Enter exact email or username..."
              className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
              disabled={searchLoading}
            />
          </div>
          <button
            type="submit"
            disabled={searchLoading || !searchTerm.trim()}
            className="px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-medium hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {searchLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                <span>Searching...</span>
              </>
            ) : (
              <>
                <Shield className="w-4 h-4" />
                <span>Request Access</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Total Users
              </p>
              <p className="font-orbitron text-2xl font-bold text-white mt-1">
                {users.length}
              </p>
            </div>
            <Users className="w-8 h-8 text-cyan-400" />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Superadmins
              </p>
              <p className="font-orbitron text-2xl font-bold text-purple-400 mt-1">
                {users.filter((u) => u.role === "superadmin").length}
              </p>
            </div>
            <Shield className="w-8 h-8 text-purple-400" />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Admins
              </p>
              <p className="font-orbitron text-2xl font-bold text-red-400 mt-1">
                {users.filter((u) => u.role === "admin").length}
              </p>
            </div>
            <Shield className="w-8 h-8 text-red-400" />
          </div>
        </div>
        <div className="glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-wider text-gray-500">
                Managers
              </p>
              <p className="font-orbitron text-2xl font-bold text-blue-400 mt-1">
                {users.filter((u) => u.role === "manager").length}
              </p>
            </div>
            <Shield className="w-8 h-8 text-blue-400" />
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="glass-card rounded-3xl overflow-hidden">
        <div className="p-6 border-b border-white/10">
          <h2 className="font-orbitron text-xl font-bold text-white">
            User Management
          </h2>
        </div>

        {loading ? (
          <div className="p-8 text-center text-gray-400">Loading users...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white/5">
                <tr>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    User
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Email
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Role
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Active Plan
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Joined
                  </th>
                  <th className="px-6 py-4 text-left text-xs uppercase tracking-wider text-gray-400 font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((userData) => (
                  <tr
                    key={userData.id}
                    className="hover:bg-white/5 transition-colors duration-200"
                  >
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-white font-bold">
                          {userData.name.charAt(0).toUpperCase()}
                        </div>
                        <span className="text-white font-medium">
                          {userData.name}
                        </span>
                        {userData.id === user.id && (
                          <span className="text-xs text-cyan-400 bg-cyan-500/20 px-2 py-1 rounded-full">
                            You
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400">
                      {userData.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <select
                        value={userData.role || "user"}
                        onChange={(e) =>
                          handleRoleChange(userData.id, e.target.value)
                        }
                        disabled={userData.id === user.id || user?.role !== "superadmin"}
                        className={`px-3 py-1 rounded-full text-sm font-medium border ${getRoleBadgeColor(
                          userData.role,
                        )} ${
                          userData.id === user.id || user?.role !== "superadmin"
                            ? "opacity-50 cursor-not-allowed"
                            : "cursor-pointer hover:opacity-80"
                        }`}
                      >
                        <option value="user">User</option>
                        <option value="manager">Manager</option>
                        <option value="hr">HR</option>
                        <option value="team_leader">Team Leader</option>
                        <option value="best_employee">Best Employee</option>
                        <option value="tester">Tester</option>
                        <option value="qa">QA</option>
                        <option value="admin">Admin</option>
                        <option value="superadmin">Superadmin</option>
                      </select>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {userData.active_plan === 'Free Tier' ? (
                        <span className="px-3 py-1 bg-zinc-800 text-zinc-400 border border-zinc-700/60 rounded-full text-xs font-semibold">
                          Free Tier
                        </span>
                      ) : userData.active_plan && userData.active_plan.includes('Manual Override') ? (
                        <span className="px-3 py-1 bg-gradient-to-r from-purple-500/20 to-pink-500/20 text-purple-400 border border-purple-500/30 rounded-full text-xs font-semibold font-orbitron shadow-[0_0_12px_rgba(168,85,247,0.15)]">
                          {userData.active_plan}
                        </span>
                      ) : (
                        <span className="px-3 py-1 bg-gradient-to-r from-yellow-500/20 to-amber-500/20 text-yellow-400 border border-yellow-500/30 rounded-full text-xs font-semibold font-orbitron shadow-[0_0_12px_rgba(234,179,8,0.15)] font-bold">
                          {userData.active_plan}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-gray-400 text-sm">
                      {new Date(userData.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex gap-2 items-center">
                        {/* View Button */}
                        <button
                          onClick={() => handleOpenViewModal(userData)}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-cyan-600/20 to-blue-600/20 hover:from-cyan-600/35 hover:to-blue-600/35 text-cyan-400 border border-cyan-500/30 rounded-xl transition-all duration-300 font-medium text-xs shadow-lg shadow-cyan-500/5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                        
                        {/* Update Button (Allowed only if currentUser is superadmin) */}
                        <button
                          onClick={() => handleOpenUpdateModal(userData)}
                          disabled={user?.role !== 'superadmin'}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-amber-600/20 to-orange-600/20 hover:from-amber-600/35 hover:to-orange-600/35 text-amber-400 border border-amber-500/30 rounded-xl transition-all duration-300 font-medium text-xs shadow-lg shadow-amber-500/5 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Edit className="w-3.5 h-3.5" />
                          <span>Update</span>
                        </button>
                        
                        {/* Delete Button (Allowed only if currentUser is superadmin and not themselves) */}
                        <button
                          onClick={() => handleDirectDelete(userData)}
                          disabled={user?.role !== 'superadmin' || userData.id === user.id}
                          className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-red-600/20 to-rose-600/20 hover:from-red-600/35 hover:to-rose-600/35 text-red-400 border border-red-500/30 rounded-xl transition-all duration-300 font-medium text-xs shadow-lg shadow-red-500/5 disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>

                        {/* Impersonate Button (Only if access granted and they are superadmin) */}
                        {user?.role === 'superadmin' && userData.dataAccessStatus === 'accepted' && (
                          <button
                            onClick={() => handleImpersonateUser(userData.id)}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-purple-600/20 to-indigo-600/20 hover:from-purple-600/35 hover:to-indigo-600/35 text-purple-400 border border-purple-500/30 rounded-xl transition-all duration-300 font-medium text-xs shadow-lg shadow-purple-500/5 animate-pulse"
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Impersonate</span>
                          </button>
                        )}

                        {/* Fallback Zero-Trust button if they need to request access for impersonation */}
                        {user?.role === 'superadmin' && userData.dataAccessStatus === 'none' && (
                          <button
                            onClick={() => handleRequestAccess(userData.id)}
                            className="flex items-center gap-1 px-2.5 py-1.5 bg-gradient-to-r from-gray-600/20 to-slate-600/20 hover:from-gray-600/35 hover:to-slate-600/35 text-gray-400 border border-white/10 rounded-xl transition-all duration-300 font-medium text-xs"
                            title="Request Impersonation Access"
                          >
                            <Shield className="w-3.5 h-3.5" />
                            <span>Unlock Impersonation</span>
                          </button>
                        )}
                        {user?.role === 'superadmin' && userData.dataAccessStatus === 'pending' && (
                          <span className="text-[10px] text-yellow-400 bg-yellow-500/10 border border-yellow-500/20 px-2 py-1.5 rounded-xl flex items-center gap-1 animate-pulse">
                            <Clock className="w-3.5 h-3.5" /> Pending Consent
                          </span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Data Modal - View Only */}
      {showModal && userData && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-orbitron text-2xl font-bold text-white">
                User Data
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Name
                  </p>
                  <p className="text-white font-medium mt-1">{userData.name}</p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Email
                  </p>
                  <p className="text-white font-medium mt-1">
                    {userData.email}
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Role
                  </p>
                  <p className="text-white font-medium mt-1 capitalize">
                    {userData.role}
                  </p>
                </div>
                <div className="p-4 bg-white/5 rounded-xl">
                  <p className="text-xs uppercase tracking-wider text-gray-500">
                    Premium
                  </p>
                  <p className="text-white font-medium mt-1">
                    {userData.is_premium ? "Yes" : "No"}
                  </p>
                </div>
              </div>
 
              {/* Billing & Subscription Overview (Only shown if detailed userData with active_plan exists) */}
              {userData.active_plan && (
                <div className="p-6 bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-2xl">
                  <h3 className="font-orbitron text-sm uppercase tracking-wider text-gray-400 mb-4 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-cyan-400" />
                    Billing & Subscription Overview
                  </h3>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3">
                        <p className="font-orbitron text-xl font-bold text-white">
                          {userData.active_plan.plan_name}
                        </p>
                        {userData.is_premium ? (
                          <span className="px-2.5 py-0.5 text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full flex items-center gap-1">
                            <CheckCircle className="w-3 h-3" /> Active Plan
                          </span>
                        ) : (
                          <span className="px-2.5 py-0.5 text-xs font-semibold bg-gray-500/20 text-gray-400 border border-gray-500/30 rounded-full">
                            Free Plan
                          </span>
                        )}
                      </div>
                      
                      {userData.active_plan.expiry_date ? (
                        <p className="text-xs text-gray-400 mt-2">
                          Renews/Expires on:{" "}
                          <span className="text-white font-medium">
                            {new Date(userData.active_plan.expiry_date).toLocaleDateString(undefined, {
                              year: "numeric",
                              month: "long",
                              day: "numeric",
                            })}
                          </span>
                        </p>
                      ) : userData.is_premium ? (
                        <p className="text-xs text-gray-400 mt-2">
                          Status: <span className="text-cyan-400 font-medium">Indefinite (Admin Granted)</span>
                        </p>
                      ) : null}
                    </div>

                    {/* Manual override action button */}
                    <div>
                      {userData.is_premium ? (
                        <button
                          onClick={() => handleOverridePremium(userData.id, false)}
                          disabled={overrideLoading}
                          className="px-4 py-2 text-xs font-semibold bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 rounded-xl transition-all duration-300 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-red-500/5"
                        >
                          {overrideLoading ? (
                            <div className="w-3.5 h-3.5 border-2 border-red-400/30 border-t-red-400 rounded-full animate-spin" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5" />
                          )}
                          Revoke Premium
                        </button>
                      ) : (
                        <button
                          onClick={() => handleOverridePremium(userData.id, true)}
                          disabled={overrideLoading}
                          className="px-4 py-2 text-xs font-semibold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-400 border border-cyan-500/30 rounded-xl transition-all duration-300 flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-cyan-500/5"
                        >
                          {overrideLoading ? (
                            <div className="w-3.5 h-3.5 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                          ) : (
                            <Zap className="w-3.5 h-3.5" />
                          )}
                          Grant Premium Manually
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-orbitron text-lg font-bold text-white mb-4">
                  Game Check History ({userData.gameChecks?.length || 0} checks)
                </h3>
                {userData.gameChecks && userData.gameChecks.length > 0 ? (
                  <div className="space-y-3">
                    {userData.gameChecks.slice(0, 10).map((check) => (
                      <div key={check.id} className="p-4 bg-white/5 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-white font-medium">
                            {check.game_name}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              check.result === "PASS"
                                ? "bg-green-500/20 text-green-400"
                                : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {check.result}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mt-2">
                          {new Date(check.created_at).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No game checks found</p>
                )}
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* Manage User Data Modal - Edit/Delete */}
      {showManageModal && selectedUser && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card rounded-3xl p-8 max-w-lg w-full"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-orbitron text-2xl font-bold text-white flex items-center gap-2">
                <Edit className="w-6 h-6 text-cyan-400" />
                Manage User Data
              </h2>
              <button
                onClick={() => setShowManageModal(false)}
                className="text-gray-400 hover:text-white transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* User Info Display */}
            <div className="mb-6 p-4 bg-white/5 rounded-xl">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-cyan-500 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                  {selectedUser.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-white font-medium">{selectedUser.name}</p>
                  <p className="text-gray-400 text-sm">{selectedUser.email}</p>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium border ${getRoleBadgeColor(selectedUser.role)}`}
                >
                  {selectedUser.role}
                </span>
                {selectedUser.is_premium && (
                  <span className="px-3 py-1 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 rounded-full text-xs font-medium border border-yellow-500/30">
                    Premium
                  </span>
                )}
              </div>
            </div>

            {/* Edit Form */}
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-sm text-gray-400 mb-2">Name</label>
                <input
                  type="text"
                  value={manageForm.name}
                  onChange={(e) =>
                    setManageForm({ ...manageForm, name: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                  placeholder="Enter new name"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Email
                </label>
                <input
                  type="email"
                  value={manageForm.email}
                  onChange={(e) =>
                    setManageForm({ ...manageForm, email: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all"
                  placeholder="Enter new email"
                />
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-2">
                  Role
                </label>
                <select
                  value={manageForm.role}
                  onChange={(e) =>
                    setManageForm({ ...manageForm, role: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-[#1e293b] border border-white/10 rounded-xl text-white focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all cursor-pointer"
                >
                  <option value="user">User</option>
                  <option value="manager">Manager</option>
                  <option value="hr">HR</option>
                  <option value="team_leader">Team Leader</option>
                  <option value="best_employee">Best Employee</option>
                  <option value="tester">Tester</option>
                  <option value="qa">QA</option>
                  <option value="admin">Admin</option>
                  <option value="superadmin">Superadmin</option>
                </select>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleUpdateUserData}
                disabled={manageLoading}
                className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl font-medium hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {manageLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Update User</span>
                  </>
                )}
              </button>
              <button
                onClick={handleDeleteUser}
                disabled={manageLoading || selectedUser.id === user.id}
                className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 text-white rounded-xl font-medium hover:from-red-700 hover:to-red-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete</span>
              </button>
            </div>

            <p className="text-xs text-gray-500 mt-4 text-center flex items-center justify-center gap-1.5">
              <span>ℹ️</span>
              <span>Direct User Profile Management (Superadmin Mode)</span>
            </p>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
}
