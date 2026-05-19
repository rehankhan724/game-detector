import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import { AlertTriangle, X } from "lucide-react";
import Sidebar from "../components/Sidebar";
import api from "../services/api";
import { useAuth } from "../contexts/AuthContext";

export default function MainLayout() {
  const { user, isImpersonating, exitImpersonation } = useAuth();
  const [isBeingAccessed, setIsBeingAccessed] = useState(false);
  const [accessDetails, setAccessDetails] = useState(null);
  const [showBanner, setShowBanner] = useState(true);

  useEffect(() => {
    // Only check if user is logged in
    if (!user) return;

    const checkSuperadminAccess = async () => {
      try {
        const response = await api.get("/users/check-superadmin-access");
        if (response.data.success) {
          setIsBeingAccessed(response.data.isBeingAccessed);
          if (response.data.isBeingAccessed) {
            setAccessDetails(response.data.accessDetails);
          }
        }
      } catch (error) {
        console.error("Error checking superadmin access:", error);
      }
    };

    // Check on mount and then periodically every 30 seconds
    checkSuperadminAccess();
    const interval = setInterval(checkSuperadminAccess, 30000);

    return () => clearInterval(interval);
  }, [user]);

  // Reset banner visibility when access status changes
  useEffect(() => {
    setShowBanner(true);
  }, [isBeingAccessed]);

  return (
    <div className="min-h-screen bg-[#0f172a]">
      {/* Superadmin Impersonation Banner */}
      {isImpersonating && user && (
        <div className="fixed top-0 left-0 right-0 z-[10000] bg-red-600 text-white px-4 py-3 shadow-[0_0_15px_rgba(220,38,38,0.5)]">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 animate-pulse" />
              <p className="text-sm md:text-base font-medium">
                <span className="font-bold uppercase tracking-wider">⚠️ Impersonation Mode:</span> You are currently viewing the app as <span className="font-bold underline">{user.name}</span>. Any changes made will affect their account.
              </p>
            </div>
            <button
              onClick={exitImpersonation}
              className="px-4 py-2 bg-white text-red-600 font-bold rounded-lg shadow hover:bg-gray-100 transition-colors whitespace-nowrap text-sm flex-shrink-0"
            >
              Exit Impersonation
            </button>
          </div>
        </div>
      )}

      {/* Global Warning Banner - Sticky at the very top */}
      {isBeingAccessed && showBanner && !isImpersonating && (
        <div className="fixed top-0 left-0 right-0 z-[9999] bg-gradient-to-r from-amber-600/90 to-orange-600/90 text-white px-4 py-3 shadow-lg backdrop-blur-sm">
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 animate-pulse" />
              <p className="text-sm font-medium">
                <span className="font-bold">Security Notice:</span> Your account
                is currently unlocked and being accessed by a Superadmin
                {accessDetails?.superadminName && (
                  <span className="ml-1">({accessDetails.superadminName})</span>
                )}{" "}
                based on your permission.
              </p>
            </div>
            <button
              onClick={() => setShowBanner(false)}
              className="flex-shrink-0 p-1 hover:bg-white/20 rounded-lg transition-colors"
              aria-label="Dismiss banner"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-[20%] top-[-10%] h-[50%] w-[50%] rounded-full bg-blue-600/15 blur-[120px]" />
        <div className="absolute -right-[15%] bottom-[-15%] h-[45%] w-[45%] rounded-full bg-purple-600/15 blur-[120px]" />
      </div>

      <Sidebar />

      <main
        className={`relative z-10 min-h-screen ${isImpersonating ? "pt-[100px] md:pt-16" : isBeingAccessed && showBanner ? "pt-12" : "pt-16"} lg:ml-64 lg:pt-0`}
      >
        <div className="mx-auto max-w-7xl px-4 py-8 lg:px-8 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
