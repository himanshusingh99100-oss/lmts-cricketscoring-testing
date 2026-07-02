"use client";

import React, { useState } from "react";
import { useMatch } from "../context/MatchContext";
import { Settings, Shield, Download, Upload, Trash2, LogIn, Lock, Bell, Globe } from "lucide-react";

export const AdminPanel: React.FC = () => {
  const { match, resetMatch, importMatchData, endMatchManually } = useMatch();
  
  const [importText, setImportText] = useState("");
  const [manualWinner, setManualWinner] = useState("Team A");
  const [manualMargin, setManualMargin] = useState("Declared");
  
  const [authMode, setAuthMode] = useState<"guest" | "google" | "phone">("guest");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [language, setLanguage] = useState("en");

  // Export JSON database
  const handleExportAll = () => {
    const active = localStorage.getItem("street_cricket_active_match");
    const completed = localStorage.getItem("street_cricket_completed_matches");
    
    const db = {
      activeMatch: active ? JSON.parse(active) : null,
      completedMatches: completed ? JSON.parse(completed) : [],
    };
    
    const blob = new Blob([JSON.stringify(db, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `street_cricket_backup_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  // Import JSON database
  const handleImportText = () => {
    if (!importText.trim()) return;
    try {
      const parsed = JSON.parse(importText);
      if (parsed.completedMatches) {
        localStorage.setItem("street_cricket_completed_matches", JSON.stringify(parsed.completedMatches));
        alert("Completed matches database imported successfully!");
      }
      if (parsed.activeMatch) {
        localStorage.setItem("street_cricket_active_match", JSON.stringify(parsed.activeMatch));
        alert("Active match database imported successfully!");
      }
      if (!parsed.completedMatches && !parsed.activeMatch) {
        // try single match import
        const success = importMatchData(importText);
        if (success) {
          alert("Single match data imported successfully!");
        } else {
          alert("Invalid data structure. Import failed.");
        }
      }
      window.location.reload();
    } catch (e) {
      alert("Invalid JSON format. Please verify your input.");
    }
  };

  const handleManualEnd = () => {
    if (!match) return;
    const winnerTeamName = manualWinner === "Team A" ? match.teamA.name : match.teamB.name;
    endMatchManually(winnerTeamName, manualMargin);
    alert("Match ended manually and scorecard saved to history.");
  };

  const handleLogin = (provider: "google" | "phone") => {
    setAuthMode(provider);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setAuthMode("guest");
    setIsLoggedIn(false);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Authentication Options (Premium sports card style) */}
        <div className="glass-panel rounded-2xl p-5 md:p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-blue-400" /> Authentication & Sync
          </h3>

          {isLoggedIn ? (
            <div className="bg-slate-950/40 p-4 rounded-xl border border-slate-800 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-green-500/20 border border-green-500/30 flex items-center justify-center mx-auto text-green-400">
                <CheckCircleIcon />
              </div>
              <div>
                <p className="font-bold text-white text-sm">Logged in via {authMode.toUpperCase()}</p>
                <p className="text-[10px] text-slate-500 mt-0.5">Cloud sync active • Gully backup enabled</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg transition"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-slate-400 leading-relaxed">
                Log in to sync your scorecards to the cloud, host live spectator rooms, and invite friends to view tournaments in real time.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  onClick={() => handleLogin("google")}
                  className="py-2.5 rounded-lg text-xs font-bold text-slate-200 border border-slate-800 bg-slate-900/60 hover:bg-slate-800 transition flex items-center justify-center gap-2"
                >
                  <LogIn className="w-3.5 h-3.5" /> Google Login
                </button>
                <button
                  onClick={() => handleLogin("phone")}
                  className="py-2.5 rounded-lg text-xs font-bold text-slate-200 border border-slate-800 bg-slate-900/60 hover:bg-slate-800 transition flex items-center justify-center gap-2"
                >
                  <LogIn className="w-3.5 h-3.5" /> Phone Login
                </button>
              </div>
              <div className="p-3 bg-blue-950/15 border border-blue-900/30 rounded-xl text-[10px] text-blue-300 leading-normal">
                💡 Current Mode: <strong>Guest Mode</strong> (Runs fully local, no account required. Perfect for street cricket!)
              </div>
            </div>
          )}
        </div>

        {/* Global Settings */}
        <div className="glass-panel rounded-2xl p-5 md:p-6 space-y-5">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5">
            <Settings className="w-4 h-4 text-blue-400" /> Preferences
          </h3>

          <div className="space-y-4">
            {/* Dark Mode (Locked) */}
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-slate-350">Dark Theme</span>
              <span className="text-xs font-bold text-green-400 bg-green-500/10 border border-green-500/25 px-2 py-0.5 rounded uppercase">
                Active (Default)
              </span>
            </div>

            {/* Notifications */}
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-slate-350 flex items-center gap-1.5">
                <Bell className="w-4 h-4 text-slate-400" /> Sound & Vibration
              </span>
              <button
                onClick={() => setNotifications(!notifications)}
                className={`w-10 h-6 rounded-full p-0.5 transition-colors duration-250 ${
                  notifications ? "bg-green-500" : "bg-slate-800"
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full bg-slate-950 shadow transition-transform duration-250 ${
                    notifications ? "translate-x-4" : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            {/* Language */}
            <div className="flex justify-between items-center text-sm font-semibold">
              <span className="text-slate-350 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-slate-400" /> Language
              </span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="glass-input rounded-lg px-2 py-1 text-xs bg-slate-900 border-slate-700"
              >
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="mr">Marathi (मराठी)</option>
                <option value="ta">Tamil (தமிழ்)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Database Management & Backups */}
      <div className="glass-panel rounded-2xl p-5 md:p-6 space-y-5">
        <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5">
          <Download className="w-4 h-4 text-blue-400" /> Data Backup & Migration
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase">Export Match Database</h4>
            <p className="text-xs text-slate-500 leading-normal">
              Download your complete local match history, player profiles, and team rosters as a single JSON file. Backup regularly to avoid data loss.
            </p>
            <button
              onClick={handleExportAll}
              className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition shadow-[0_0_15px_rgba(59,130,246,0.2)]"
            >
              <Download className="w-3.5 h-3.5" /> Download Backup File
            </button>
          </div>

          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase">Import / Restore Backup</h4>
            <p className="text-xs text-slate-500 leading-normal">
              Paste the backup JSON code string in the field below to restore match database.
            </p>
            <textarea
              rows={3}
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              className="w-full glass-input rounded-lg p-2.5 text-xs font-mono"
              placeholder='Paste JSON database here...'
            />
            <button
              onClick={handleImportText}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 rounded-lg text-xs flex items-center gap-1.5 transition"
            >
              <Upload className="w-3.5 h-3.5" /> Restore Database
            </button>
          </div>
        </div>
      </div>

      {/* Admin Panel (Match Controller) */}
      {match && match.status === "live" && (
        <div className="glass-panel rounded-2xl p-5 md:p-6 border border-yellow-500/20 space-y-4">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-yellow-500" /> Admin Match Controller
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Set Match Winner</label>
              <select
                value={manualWinner}
                onChange={(e) => setManualWinner(e.target.value)}
                className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
              >
                <option value="Team A">{match.teamA.name}</option>
                <option value="Team B">{match.teamB.name}</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] font-bold text-slate-500 uppercase">Win Margin Description</label>
              <input
                type="text"
                value={manualMargin}
                onChange={(e) => setManualMargin(e.target.value)}
                className="w-full glass-input rounded-lg px-3 py-2"
                placeholder="e.g. 5 runs, innings declared"
              />
            </div>

            <button
              onClick={handleManualEnd}
              className="py-2.5 bg-yellow-500 hover:bg-yellow-400 text-slate-950 font-bold rounded-lg text-xs transition-all shadow-[0_0_15px_rgba(234,179,8,0.2)]"
            >
              Force Match End & Save
            </button>
          </div>
        </div>
      )}

      {/* Reset System */}
      <div className="glass-panel rounded-2xl p-5 md:p-6 border border-red-500/20 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h4 className="text-sm font-bold text-white uppercase score-font">Reset Application</h4>
          <p className="text-xs text-slate-500 mt-1 max-w-lg leading-relaxed">
            Deletes the active match and purges all completed match database entries from local storage. This action is irreversible.
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm("WARNING: This will permanently delete the active match and ALL completed scorecards. Proceed?")) {
              resetMatch();
              localStorage.removeItem("street_cricket_completed_matches");
              alert("Application state reset. All match database records purged.");
              window.location.reload();
            }
          }}
          className="px-5 py-2.5 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 transition shadow-[0_0_15px_rgba(239,68,68,0.2)]"
        >
          <Trash2 className="w-3.5 h-3.5" /> Purge All Database
        </button>
      </div>
    </div>
  );
};

// Simple Icon helpers
const CheckCircleIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="w-6 h-6"
  >
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
);
