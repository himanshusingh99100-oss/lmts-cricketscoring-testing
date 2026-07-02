"use client";

import React, { useState } from "react";
import { MatchProvider, useMatch, formatOvers } from "../context/MatchContext";
import { MatchSetup } from "../components/MatchSetup";
import { Scoreboard } from "../components/Scoreboard";
import { ScoringControls } from "../components/ScoringControls";
import { ScorecardView } from "../components/ScorecardView";
import { Commentary } from "../components/Commentary";
import { SVGCharts } from "../components/SVGCharts";
import { HistoryAndStats } from "../components/HistoryAndStats";
import { AdminPanel } from "../components/AdminPanel";
import {
  Trophy,
  History,
  Settings,
  HelpCircle,
  Play,
  Share2,
  CheckCircle,
  Menu,
  X,
  Plus,
  BookOpen,
  Award
} from "lucide-react";

export default function Home() {
  return (
    <MatchProvider>
      <MainAppLayout />
    </MatchProvider>
  );
}

function MainAppLayout() {
  const { match, completedMatches, resetMatch } = useMatch();
  const [activeTab, setActiveTab] = useState<"live" | "scorecard" | "stats" | "commentary" | "history" | "admin">("live");
  const [showSetup, setShowSetup] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // FAQ list
  const faqs = [
    {
      q: "Does it support gully cricket rules?",
      a: "Yes! It supports custom overs, last man stands (automatic batsman substitution), and extra-ball penalty runs (wides and no-balls can be scored with run penalties or extras)."
    },
    {
      q: "Can I use it offline in the park?",
      a: "Absolutely. The application runs entirely inside your browser's local storage. You do not need internet to keep score, undo balls, or view graphs."
    },
    {
      q: "How do I correct scoring errors?",
      a: "We have an instant 'Undo' button. Tapping it rolls back the state of the score, batsman balls, bowler figures, and commentary by exactly one ball, allowing you to redo it."
    },
    {
      q: "Can I print the scorecard or save it?",
      a: "Yes. From the History tab, you can export match records as a shareable JSON backup key or click 'PDF' to generate a print-ready scoreboard sheet."
    }
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0F19]">
      {/* Navigation Header */}
      <header className="glass-panel border-b border-slate-800/80 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-500 to-blue-500 p-0.5 flex items-center justify-center shadow-lg shadow-green-500/10">
              <div className="w-full h-full rounded-[10px] bg-slate-950 flex items-center justify-center">
                <span className="font-extrabold text-lg text-green-400 score-font">SC</span>
              </div>
            </div>
            <div>
              <span className="font-black text-base text-white tracking-wider score-font">GULLY SCORES</span>
              <p className="text-[9px] text-slate-500 font-bold uppercase tracking-widest leading-none">Street Cricket Scorer</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex gap-1">
            {match && match.status === "live" && (
              <>
                <button
                  onClick={() => setActiveTab("live")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "live" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Live Scorer
                </button>
                <button
                  onClick={() => setActiveTab("scorecard")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "scorecard" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Scorecard
                </button>
                <button
                  onClick={() => setActiveTab("stats")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "stats" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Stats & Charts
                </button>
                <button
                  onClick={() => setActiveTab("commentary")}
                  className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                    activeTab === "commentary" ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Commentary
                </button>
              </>
            )}
            <button
              onClick={() => {
                setActiveTab("history");
                setShowSetup(false);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "history" && !showSetup ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Match Records
            </button>
            <button
              onClick={() => {
                setActiveTab("admin");
                setShowSetup(false);
              }}
              className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === "admin" && !showSetup ? "bg-green-500/10 text-green-400 border border-green-500/20" : "text-slate-400 hover:text-slate-200"
              }`}
            >
              Settings
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-slate-400 hover:text-white"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-950/95 border-b border-slate-800 p-4 space-y-2 z-40">
          {match && match.status === "live" && (
            <>
              <button
                onClick={() => {
                  setActiveTab("live");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
              >
                Live Scorer
              </button>
              <button
                onClick={() => {
                  setActiveTab("scorecard");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
              >
                Scorecard
              </button>
              <button
                onClick={() => {
                  setActiveTab("stats");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
              >
                Stats & Charts
              </button>
              <button
                onClick={() => {
                  setActiveTab("commentary");
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
              >
                Commentary
              </button>
            </>
          )}
          <button
            onClick={() => {
              setActiveTab("history");
              setShowSetup(false);
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
          >
            Match Records
          </button>
          <button
            onClick={() => {
              setActiveTab("admin");
              setShowSetup(false);
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2.5 px-4 rounded-lg text-sm font-bold text-slate-300 hover:bg-slate-900"
          >
            Settings
          </button>
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* SETUP WIZARD VIEW */}
        {showSetup ? (
          <div className="space-y-4">
            <button
              onClick={() => setShowSetup(false)}
              className="text-xs font-semibold text-slate-400 hover:text-white flex items-center gap-1 mb-4"
            >
              ← Cancel and Return Home
            </button>
            <MatchSetup />
          </div>
        ) : match && match.status === "live" ? (
          /* ACTIVE MATCH VIEWS */
          <div className="space-y-6">
            
            {/* SCOREBOARD IS ALWAYS PINNED AT THE TOP FOR VISIBILITY */}
            <Scoreboard />

            {/* TAB CONTENTS (BELOW PINNED SCOREBOARD) */}
            {activeTab === "live" && <ScoringControls />}
            {activeTab === "scorecard" && <ScorecardView />}
            {activeTab === "stats" && <SVGCharts />}
            {activeTab === "commentary" && <Commentary />}
            {activeTab === "history" && <HistoryAndStats />}
            {activeTab === "admin" && <AdminPanel />}
          </div>
        ) : (
          /* HOME LANDING PAGE */
          <div className="space-y-16 py-8">
            
            {/* Hero Section */}
            <div className="text-center max-w-3xl mx-auto space-y-6 relative">
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-green-500/5 rounded-full blur-3xl -z-10" />
              <div className="absolute top-10 left-10 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl -z-10" />

              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 border border-green-500/30 text-green-400 font-extrabold text-[10px] uppercase tracking-wider">
                <Trophy className="w-3.5 h-3.5" /> 100% Free Gully Scoring App
              </div>

              <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-white leading-tight score-font">
                Never Lose Your <br />
                <span className="bg-clip-text text-transparent bg-gradient-to-r from-green-400 via-emerald-500 to-blue-500">
                  Cricket Score
                </span>{" "}
                Again.
              </h1>

              <p className="text-slate-400 text-sm sm:text-lg max-w-2xl mx-auto leading-relaxed">
                The fastest and easiest real-time cricket scoring engine designed specifically for street, society, turf, and local tournament matches. Replace your manual scorebook today.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4">
                <button
                  onClick={() => setShowSetup(true)}
                  className="w-full sm:w-auto px-8 py-4 bg-green-500 hover:bg-green-400 text-slate-950 font-bold rounded-xl flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(34,197,94,0.3)] transition"
                >
                  <Play className="w-4 h-4 fill-current" /> Start New Match
                </button>
                <button
                  onClick={() => alert("Join Live spectator feature is mocked. Invite friends from active match configurations!")}
                  className="w-full sm:w-auto px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition"
                >
                  <Share2 className="w-4 h-4" /> Join Existing Match
                </button>
              </div>
            </div>

            {/* Active match quick entry card */}
            {match && (
              <div className="max-w-xl mx-auto glass-panel p-5 rounded-2xl border border-yellow-500/20 shadow-[0_0_20px_rgba(234,179,8,0.05)]">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-xs font-bold text-yellow-400 flex items-center gap-1">
                    ⚠️ Active Match Found
                  </span>
                  <span className="text-[10px] text-slate-500 font-bold">{match.dateCreated}</span>
                </div>
                <p className="text-sm font-semibold text-slate-200">
                  You have an active match record of <strong>{match.config.name}</strong> currently in progress.
                </p>
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => {
                      setActiveTab("live");
                      setShowSetup(false);
                    }}
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs"
                  >
                    Resume Match Live
                  </button>
                  <button
                    onClick={() => {
                      if (confirm("This will discard the active match data. Proceed?")) {
                        resetMatch();
                      }
                    }}
                    className="py-2 px-3 border border-slate-800 hover:border-red-900/40 bg-slate-950/20 text-red-400 hover:text-white rounded-lg text-xs"
                  >
                    Discard
                  </button>
                </div>
              </div>
            )}

            {/* Features list */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 border border-blue-500/20 font-bold">
                  ⚡
                </div>
                <h3 className="font-extrabold text-white text-base score-font">Real-Time Commentary</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Automatic descriptions are generated ball-by-ball. Displays boundaries, wickets, and play updates instantly.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center text-green-400 border border-green-500/20 font-bold">
                  📊
                </div>
                <h3 className="font-extrabold text-white text-base score-font">Interactive Statistics</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  View cumulative worm charts, over-by-over Manhattan graphs, and partnerships trends calculated dynamically.
                </p>
              </div>

              <div className="glass-panel p-6 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-xl bg-yellow-500/10 flex items-center justify-center text-yellow-400 border border-yellow-500/20 font-bold">
                  📡
                </div>
                <h3 className="font-extrabold text-white text-base score-font">Offline Autocaching</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Scores auto-save in localStorage. Run completely offline on local playgrounds without internet connection.
                </p>
              </div>
            </div>

            {/* Recent Completed Matches from Database */}
            {completedMatches.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-white score-font flex items-center gap-1.5">
                  <History className="w-5 h-5 text-blue-400" /> Recent Matches Played
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {completedMatches.slice(0, 3).map((m) => (
                    <div key={m.id} className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3">
                      <div>
                        <p className="font-bold text-white text-xs score-font truncate">{m.config.name}</p>
                        <p className="text-[9px] text-slate-500 font-semibold">{m.dateCreated} • {m.config.location}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="p-2 bg-slate-950/20 border border-slate-900 rounded text-center">
                          <p className="text-slate-400 font-medium truncate">{m.teamA.name}</p>
                          <p className="text-base font-bold text-white mt-1 score-font">{m.innings1.runs}/{m.innings1.wickets}</p>
                        </div>
                        <div className="p-2 bg-slate-950/20 border border-slate-900 rounded text-center">
                          <p className="text-slate-400 font-medium truncate">{m.teamB.name}</p>
                          {m.innings2 ? (
                            <p className="text-base font-bold text-white mt-1 score-font">{m.innings2.runs}/{m.innings2.wickets}</p>
                          ) : (
                            <p className="text-[10px] text-slate-500 italic mt-2">DNB</p>
                          )}
                        </div>
                      </div>
                      <div className="bg-green-500/10 border border-green-500/20 text-[10px] text-center py-1 rounded text-green-400 font-bold">
                        🏆 {m.winner} Won
                      </div>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => setActiveTab("history")}
                  className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1"
                >
                  View All Completed Matches ({completedMatches.length}) →
                </button>
              </div>
            )}

            {/* FAQs Accordion */}
            <div className="max-w-3xl mx-auto space-y-6">
              <h2 className="text-xl font-bold text-white text-center score-font flex items-center justify-center gap-1.5">
                <HelpCircle className="w-5 h-5 text-blue-400" /> Frequently Asked Questions
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {faqs.map((faq, idx) => (
                  <div key={idx} className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-2">
                    <h4 className="font-extrabold text-white text-sm score-font flex items-center gap-1.5">
                      <span className="text-green-400">Q.</span> {faq.q}
                    </h4>
                    <p className="text-xs text-slate-400 leading-relaxed pl-5">{faq.a}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Testimonials */}
            <div className="max-w-4xl mx-auto space-y-6">
              <h2 className="text-xl font-bold text-white text-center score-font flex items-center justify-center gap-1.5">
                <Award className="w-5 h-5 text-yellow-400" /> What Gully Players Say
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-2.5">
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    "We used to argue about runs after every over. With this app, we track strike, balls, and extras without any manual pen-paper disputes. The undo feature is a lifesaver!"
                  </p>
                  <p className="text-[10px] text-slate-350 font-bold uppercase tracking-wider text-right">
                    — Amit P., Mumbai Cricket Club
                  </p>
                </div>
                <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-2.5">
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    "The Manhattan graph makes us feel like we're watching IPL. Custom SVG charts load instantly, and we can save reports to PDF to post on our society's WhatsApp group!"
                  </p>
                  <p className="text-[10px] text-slate-350 font-bold uppercase tracking-wider text-right">
                    — Suresh R., Delhi Turf League
                  </p>
                </div>
                <div className="glass-panel p-5 rounded-xl border border-slate-850 space-y-2.5">
                  <p className="text-xs text-slate-400 leading-relaxed italic">
                    "Excellent offline support. Played inside local park with poor signal, but the match state saved perfectly in localStorage, and we exported the backup files easily."
                  </p>
                  <p className="text-[10px] text-slate-350 font-bold uppercase tracking-wider text-right">
                    — Rohit S., Bengaluru Gully Stars
                  </p>
                </div>
              </div>
            </div>

          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="glass-panel border-t border-slate-800/80 mt-16 py-8">
        <div className="max-w-7xl mx-auto px-4 text-center space-y-4">
          <p className="text-xs text-slate-500 font-semibold tracking-wider uppercase">
            STREET CRICKET SCORER (GULLY SCORES) © 2026
          </p>
          <p className="text-[10px] text-slate-650 max-w-md mx-auto leading-relaxed">
            Designed for local cricket enthusiasts. Supporting street cricket, tape ball, tennis turf tournaments, and society matches worldwide.
          </p>
        </div>
      </footer>
    </div>
  );
}
