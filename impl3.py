from pathlib import Path
Path("client/src/components/chat/UserList.jsx").write_text(r'''import React, { useState, useEffect, useCallback } from "react";
import { useChat } from "../../contexts/ChatContext";
import { useAuth } from "../../contexts/AuthContext";
import api from "../../services/api";
import PremiumBadge from "../PremiumBadge";
import "./UserList.css";

const UserList = () => {
  const { socket, setCurrentChat, currentChat } = useChat();
  const { user: currentUser } = useAuth();

  const [activeTab, setActiveTab] = useState("friends");
  const [friends, setFriends] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");

  const fetchFriends = useCallback(async () => {
    const res = await api.get("/users/friends");
    setFriends(res.data.friends || []);
  }, []);

  const fetchPending = useCallback(async () => {
    const res = await api.get("/users/friends/pending");
    setPendingRequests(res.data.requests || []);
  }, []);

  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      await Promise.all([fetchFriends(), fetchPending()]);
    } catch (err) {
      console.error(err);
      setError("Failed to load friends data.");
    } finally {
      setLoading(false);
    }
  }, [fetchFriends, fetchPending]);

  useEffect(() => {
    if (currentUser) loadData();
  }, [currentUser, loadData]);

  useEffect(() => {
    if (!socket) return;
    const handleGetOnlineUsers = (users) => setOnlineUsers(users);
    socket.on("getOnlineUsers", handleGetOnlineUsers);
    return () => socket.off("getOnlineUsers", handleGetOnlineUsers);
  }, [socket]);

  const handleAccept = async (friendshipId) => {
    await api.put(`/users/friends/accept/${friendshipId}`);
    await loadData();
  };

  const handleDecline = async (friendshipId) => {
    await api.put(`/users/friends/decline/${friendshipId}`);
    await loadData();
  };

  const filteredFriends = friends.filter((user) => {
    if (!searchTerm) return true;
    const q = searchTerm.toLowerCase();
    return (user.name || "").toLowerCase().includes(q) || (user.email || "").toLowerCase().includes(q);
  });

  if (loading) {
    return (
      <motion.div className="user-list flex items-center justify-center p-8">
        <motion.div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mr-3" />
        <span className="text-gray-400">Loading...</span>
      </motion.div>
    );
  }

  return (
    <motion.div className="user-list bg-zinc-900 h-full flex flex-col">
      <motion.div className="border-b border-zinc-800 p-4 space-y-3">
        <motion.div className="flex items-center justify-between">
          <motion.div>
            <h2 className="text-lg font-semibold text-white">Chat</h2>
            {currentUser && <p className="text-xs text-zinc-400 mt-1">You: {currentUser.name}</p>}
          </motion.div>
          <PremiumBadge isPremium={currentUser?.is_premium} size="xs" />
        </motion.div>
        <motion.div className="flex gap-2">
          <button type="button" onClick={() => setActiveTab("friends")} className={`flex-1 py-2 rounded-lg text-sm font-medium ${activeTab === "friends" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>Friends</button>
          <button type="button" onClick={() => setActiveTab("requests")} className={`flex-1 py-2 rounded-lg text-sm font-medium relative ${activeTab === "requests" ? "bg-blue-600 text-white" : "bg-zinc-800 text-zinc-400"}`}>
            Requests
            {pendingRequests.length > 0 && <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5">{pendingRequests.length}</span>}
          </button>
        </motion.div>
        {activeTab === "friends" && (
          <input type="text" placeholder="Search friends..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full px-4 py-2 bg-zinc-800 border border-zinc-700 rounded-lg text-white placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-blue-500" />
        )}
      </motion.div>

      {error && <p className="text-red-400 text-sm p-4">{error}</p>}

      <motion.div className="flex-1 overflow-y-auto">
        {activeTab === "requests" ? (
          pendingRequests.length === 0 ? (
            <p className="text-zinc-400 text-center py-8">No pending friend requests</p>
          ) : (
            pendingRequests.map((req) => (
              <motion.div key={req.friendship_id} className="p-4 border-b border-zinc-800">
                <p className="text-white font-medium">{req.name}</p>
                <p className="text-xs text-zinc-400 mb-3">{req.email}</p>
                <motion.div className="flex gap-2">
                  <button type="button" onClick={() => handleAccept(req.friendship_id)} className="flex-1 py-2 bg-green-600 hover:bg-green-500 rounded-lg text-sm text-white">Accept</button>
                  <button type="button" onClick={() => handleDecline(req.friendship_id)} className="flex-1 py-2 border border-red-500 text-red-400 hover:bg-red-500/10 rounded-lg text-sm">Decline</button>
                </motion.div>
              </motion.div>
            ))
          )
        ) : filteredFriends.length === 0 ? (
          <p className="text-zinc-400 text-center py-8">No friends yet. Search users to send a request.</p>
        ) : (
          filteredFriends.map((user) => {
            const isOnline = onlineUsers.includes(user.id);
            const isSelected = currentChat?.id === user.id;
            return (
              <motion.div key={user.id} onClick={() => setCurrentChat(user)} className={`flex items-center gap-3 p-4 cursor-pointer hover:bg-zinc-800 ${isSelected ? "bg-zinc-800 border-l-4 border-blue-500" : ""}`}>
                <motion.div className="relative">
                  <motion.div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">{user.name?.charAt(0).toUpperCase()}</motion.div>
                  <span className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-zinc-900 rounded-full ${isOnline ? "bg-green-500" : "bg-zinc-500"}`} />
                </motion.div>
                <motion.div className="flex-1 min-w-0">
                  <p className="font-medium text-white truncate">{user.name}</p>
                  <p className="text-xs text-zinc-400 truncate">{user.email}</p>
                </motion.div>
              </motion.div>
            );
          })
        )}
      </motion.div>
    </motion.div>
  );
};

export default UserList;
'''.replace('motion.div', 'motion.div').replace('<motion.div', '<div').replace('</motion.div>', '</motion.div>'), encoding='utf-8')
print('userlist')
