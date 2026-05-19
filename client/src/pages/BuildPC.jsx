import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Cpu, Server, Box, Save, RefreshCw, Check, Clock, ShieldAlert } from "lucide-react";
import api from "../services/api";
import Scene from "../components/PCBuilder/Scene";

export default function BuildPC() {
  const [buildState, setBuildState] = useState({
    hasCPU: false,
    hasRAM: false,
    hasGPU: false,
  });

  const [history, setHistory] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    fetchBuildHistory();
  }, []);

  const fetchBuildHistory = async () => {
    try {
      setLoadingHistory(true);
      const res = await api.get("/builds/history");
      if (res.data.success) {
        setHistory(res.data.builds);
      }
    } catch (err) {
      console.error("Error loading build history:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  const handleToggle = (component) => {
    setBuildState((prev) => ({
      ...prev,
      [component]: !prev[component],
    }));
  };

  const handleSaveBuild = async () => {
    try {
      setSaving(true);
      setSuccessMsg("");
      setErrorMsg("");

      const res = await api.post("/builds", {
        cpu: buildState.hasCPU ? "Intel Core i9-14900K (6.0 GHz)" : null,
        ram: buildState.hasRAM ? "32GB G.Skill Trident Z RGB DDR5" : null,
        gpu: buildState.hasGPU ? "NVIDIA GeForce RTX 4090 24GB" : null,
      });

      if (res.data.success) {
        setSuccessMsg("PC Build saved to your database successfully!");
        fetchBuildHistory();
        setTimeout(() => setSuccessMsg(""), 4000);
      }
    } catch (err) {
      console.error("Error saving PC build:", err);
      setErrorMsg(err.response?.data?.error || "Failed to save build. Make sure you are logged in.");
      setTimeout(() => setErrorMsg(""), 4000);
    } finally {
      setSaving(false);
    }
  };

  const handleLoadBuild = (savedBuild) => {
    setBuildState({
      hasCPU: !!savedBuild.cpu,
      hasRAM: !!savedBuild.ram,
      hasGPU: !!savedBuild.gpu,
    });
    setSuccessMsg("Restored saved build to the 3D motherboard!");
    setTimeout(() => setSuccessMsg(""), 3000);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="max-w-7xl mx-auto p-4 md:p-6 text-white min-h-[90vh]"
    >
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-orbitron tracking-wider bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-500 bg-clip-text text-transparent uppercase">
            3D Spatial PC Builder
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Build and inspect your dream high-end PC inside an interactive 3D WebGL simulator.
          </p>
        </div>

        {/* Global Save Action */}
        <button
          onClick={handleSaveBuild}
          disabled={saving}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white font-semibold rounded-2xl shadow-xl transition-all duration-300 transform hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          ) : (
            <Save className="w-5 h-5" />
          )}
          <span>Save Configuration</span>
        </button>
      </div>

      {/* Dynamic Status Notifications */}
      {successMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-sm flex items-center gap-2.5 animate-pulse">
          <Check className="w-5 h-5 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-sm flex items-center gap-2.5">
          <ShieldAlert className="w-5 h-5 flex-shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-10 gap-8 mb-8">
        
        {/* Left 3D Simulator Workspace (70%) */}
        <div className="lg:col-span-7 flex flex-col gap-4">
          <div className="w-full aspect-[4/3] min-h-[450px] lg:h-[620px] rounded-3xl overflow-hidden relative shadow-2xl shadow-cyan-950/20">
            <Scene buildState={buildState} />
          </div>
          
          {/* Component status overview */}
          <div className="glass-card rounded-2xl p-5 border border-white/5 bg-slate-900/40 flex flex-wrap gap-4 items-center justify-around">
            <div className="flex items-center gap-2.5">
              <div className={`w-3.5 h-3.5 rounded-full ${buildState.hasCPU ? "bg-emerald-500" : "bg-zinc-700"} transition-colors`} />
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">Processor Slot</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className={`w-3.5 h-3.5 rounded-full ${buildState.hasRAM ? "bg-purple-500 animate-ping" : "bg-zinc-700"} transition-colors`} />
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">RGB Memory</span>
            </div>
            <div className="flex items-center gap-2.5">
              <div className={`w-3.5 h-3.5 rounded-full ${buildState.hasGPU ? "bg-cyan-500 animate-pulse" : "bg-zinc-700"} transition-colors`} />
              <span className="text-xs font-semibold uppercase tracking-wider text-gray-400">PCIe Graphics</span>
            </div>
          </div>
        </div>

        {/* Right Assembly Control Panel (30%) */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          <div className="glass-card rounded-3xl p-6 border border-white/5 bg-slate-900/30 backdrop-blur-md">
            <h2 className="text-lg font-bold font-orbitron tracking-wider text-cyan-400 mb-6 uppercase border-b border-white/5 pb-3">
              Parts Assembly
            </h2>

            <div className="flex flex-col gap-4">
              {/* Intel Core i9 Toggle Button */}
              <div
                onClick={() => handleToggle("hasCPU")}
                className={`group p-4 rounded-2xl border cursor-pointer select-none transition-all duration-300 flex items-center justify-between ${
                  buildState.hasCPU
                    ? "bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500/30 hover:border-emerald-500/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${buildState.hasCPU ? "bg-emerald-500/20 text-emerald-400" : "bg-white/5 text-gray-400"}`}>
                    <Cpu className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Intel Core i9</h3>
                    <p className="text-[10px] text-gray-400 mt-0.5">14900K | 24-Cores</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                  buildState.hasCPU ? "bg-emerald-500 border-emerald-500 text-white" : "border-white/20 text-transparent"
                }`}>
                  <Check className="w-4 h-4" />
                </div>
              </div>

              {/* G.Skill RAM Toggle Button */}
              <div
                onClick={() => handleToggle("hasRAM")}
                className={`group p-4 rounded-2xl border cursor-pointer select-none transition-all duration-300 flex items-center justify-between ${
                  buildState.hasRAM
                    ? "bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 hover:border-purple-500/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${buildState.hasRAM ? "bg-purple-500/20 text-purple-400" : "bg-white/5 text-gray-400"}`}>
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Trident Z RGB</h3>
                    <p className="text-[10px] text-gray-400 mt-0.5">32GB DDR5 | 6000MHz</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                  buildState.hasRAM ? "bg-purple-500 border-purple-500 text-white" : "border-white/20 text-transparent"
                }`}>
                  <Check className="w-4 h-4" />
                </div>
              </div>

              {/* NVIDIA RTX 4090 Toggle Button */}
              <div
                onClick={() => handleToggle("hasGPU")}
                className={`group p-4 rounded-2xl border cursor-pointer select-none transition-all duration-300 flex items-center justify-between ${
                  buildState.hasGPU
                    ? "bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 hover:border-cyan-500/50"
                    : "bg-white/5 border-white/10 hover:border-white/20"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-xl ${buildState.hasGPU ? "bg-cyan-500/20 text-cyan-400" : "bg-white/5 text-gray-400"}`}>
                    <Box className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">GeForce RTX 4090</h3>
                    <p className="text-[10px] text-gray-400 mt-0.5">24GB GDDR6X | Beast GPU</p>
                  </div>
                </div>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center border transition-all ${
                  buildState.hasGPU ? "bg-cyan-500 border-cyan-500 text-white" : "border-white/20 text-transparent"
                }`}>
                  <Check className="w-4 h-4" />
                </div>
              </div>
            </div>
          </div>

          {/* Configuration Summary specs */}
          {(buildState.hasCPU || buildState.hasRAM || buildState.hasGPU) ? (
            <div className="glass-card rounded-3xl p-6 border border-white/5 bg-slate-900/30">
              <h3 className="text-sm font-bold font-orbitron text-gray-300 mb-4 tracking-wider uppercase">
                System Summary
              </h3>
              <div className="space-y-3 text-xs text-gray-400">
                {buildState.hasCPU && (
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-emerald-400">CPU:</span>
                    <span>Intel Core i9 14900K</span>
                  </div>
                )}
                {buildState.hasRAM && (
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-purple-400">RAM:</span>
                    <span>32GB Trident Z RGB</span>
                  </div>
                )}
                {buildState.hasGPU && (
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-cyan-400">GPU:</span>
                    <span>GeForce RTX 4090</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="glass-card rounded-3xl p-6 border border-white/5 bg-slate-900/10 text-center py-8 text-zinc-500 text-xs">
              Motherboard is empty. Click parts above to install components inside the slot sockets.
            </div>
          )}
        </div>
      </div>

      {/* Bottom Save Configurations History Section */}
      <div className="glass-card rounded-3xl p-6 border border-white/5 bg-slate-900/20">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-white/5">
          <h2 className="text-lg font-bold font-orbitron tracking-wider text-cyan-400 uppercase flex items-center gap-2">
            <Clock className="w-5 h-5 text-purple-400" />
            <span>Saved Configurations</span>
          </h2>
          <button
            onClick={fetchBuildHistory}
            className="p-2 hover:bg-white/5 text-gray-400 hover:text-white rounded-xl transition-colors"
            title="Refresh History"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {loadingHistory ? (
          <div className="flex flex-col items-center justify-center py-10 gap-3">
            <div className="w-6 h-6 border-2 border-cyan-400/20 border-t-cyan-400 rounded-full animate-spin" />
            <span className="text-zinc-500 text-xs font-medium">Loading saved builds...</span>
          </div>
        ) : history.length === 0 ? (
          <div className="text-center py-12 text-zinc-500 text-xs">
            No saved builds found. Assemble some components and click "Save Configuration" to record your build setup!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {history.map((build, index) => (
              <div
                key={build.id || index}
                className="glass-card rounded-2xl p-5 border border-white/5 bg-slate-950/40 flex flex-col justify-between gap-4 hover:border-white/10 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-[10px] font-semibold font-orbitron uppercase text-cyan-400 tracking-wider">
                      BUILD #{history.length - index}
                    </span>
                    <span className="text-[10px] text-zinc-500">
                      {new Date(build.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span className="text-zinc-500">Processor:</span>
                      <span className={build.cpu ? "text-emerald-400" : "text-zinc-700"}>
                        {build.cpu ? "Core i9 Installed" : "None"}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span className="text-zinc-500">Memory:</span>
                      <span className={build.ram ? "text-purple-400" : "text-zinc-700"}>
                        {build.ram ? "32GB RGB DDR5" : "None"}
                      </span>
                    </div>
                    <div className="flex justify-between border-b border-white/5 pb-1">
                      <span className="text-zinc-500">Graphics:</span>
                      <span className={build.gpu ? "text-cyan-400" : "text-zinc-700"}>
                        {build.gpu ? "RTX 4090 24GB" : "None"}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => handleLoadBuild(build)}
                  className="w-full py-2 bg-white/5 hover:bg-cyan-500/20 border border-white/5 hover:border-cyan-500/30 text-xs text-gray-300 hover:text-cyan-400 rounded-xl transition-all duration-300 font-semibold uppercase tracking-wider"
                >
                  Load into 3D Space
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
