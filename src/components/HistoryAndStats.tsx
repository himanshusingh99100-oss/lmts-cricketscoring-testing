"use client";

import React, { useState, useMemo } from "react";
import { useMatch, formatOvers, MatchState } from "../context/MatchContext";
import { Search, Filter, Trash2, Share2, Printer, Trophy, Award, BarChart3, Users, User, ArrowLeftRight } from "lucide-react";

export const HistoryAndStats: React.FC = () => {
  const { completedMatches, deleteCompletedMatch } = useMatch();
  
  const [subTab, setSubTab] = useState<"history" | "leaderboard" | "profiles">("history");
  
  // Search & Filter state for History
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState<"newest" | "oldest">("newest");

  // Search state for Player Profile
  const [profileSearchQuery, setProfileSearchQuery] = useState("");
  const [selectedPlayer, setSelectedPlayer] = useState<string | null>(null);

  // 1. Filtered Matches
  const filteredMatches = useMemo(() => {
    let result = [...completedMatches];
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (m) =>
          m.config.name.toLowerCase().includes(q) ||
          m.teamA.name.toLowerCase().includes(q) ||
          m.teamB.name.toLowerCase().includes(q) ||
          m.config.location.toLowerCase().includes(q)
      );
    }
    if (sortOrder === "newest") {
      result.sort((a, b) => b.id.localeCompare(a.id));
    } else {
      result.sort((a, b) => a.id.localeCompare(b.id));
    }
    return result;
  }, [completedMatches, searchQuery, sortOrder]);

  // 2. Aggregate Player Stats for Leaderboard & Profiles
  const playerStats = useMemo(() => {
    const stats: Record<
      string,
      {
        name: string;
        matches: number;
        runs: number;
        balls: number;
        fours: number;
        sixes: number;
        highestScore: number;
        wickets: number;
        bowlingBalls: number;
        bowlingRuns: number;
        wins: number;
        team: string;
      }
    > = {};

    completedMatches.forEach((m) => {
      const winnerName = m.winner;
      
      // Helper to process a team's innings
      const processInnings = (inn: any, teamName: string, isWinner: boolean) => {
        if (!inn) return;
        
        // Batting stats
        inn.batsmen.forEach((b: any) => {
          if (!stats[b.name]) {
            stats[b.name] = {
              name: b.name,
              matches: 0,
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              highestScore: 0,
              wickets: 0,
              bowlingBalls: 0,
              bowlingRuns: 0,
              wins: 0,
              team: teamName,
            };
          }
          stats[b.name].matches += 1;
          stats[b.name].runs += b.runs;
          stats[b.name].balls += b.balls;
          stats[b.name].fours += b.fours;
          stats[b.name].sixes += b.sixes;
          if (b.runs > stats[b.name].highestScore) {
            stats[b.name].highestScore = b.runs;
          }
          if (isWinner) {
            stats[b.name].wins += 1;
          }
        });

        // Bowling stats
        inn.bowlers.forEach((b: any) => {
          if (!stats[b.name]) {
            stats[b.name] = {
              name: b.name,
              matches: 0,
              runs: 0,
              balls: 0,
              fours: 0,
              sixes: 0,
              highestScore: 0,
              wickets: 0,
              bowlingBalls: 0,
              bowlingRuns: 0,
              wins: 0,
              team: teamName === m.teamA.name ? m.teamB.name : m.teamA.name, // opposing team
            };
          }
          // ensure matches aren't double counted if they batted too
          const hasBattedInThisMatch = inn.batsmen.some((x: any) => x.name === b.name);
          if (!hasBattedInThisMatch) {
            stats[b.name].matches += 1;
          }
          stats[b.name].wickets += b.wickets;
          stats[b.name].bowlingBalls += b.balls;
          stats[b.name].bowlingRuns += b.runs;
          if (isWinner) {
            // winner is bowling team
            stats[b.name].wins += 1;
          }
        });
      };

      const teamAIsWinner = winnerName === m.teamA.name;
      const teamBIsWinner = winnerName === m.teamB.name;

      const teamAInnings = m.config.tossDecision === "bat" && m.config.tossWinner === "Team A" || m.config.tossDecision === "bowl" && m.config.tossWinner === "Team B" ? m.innings1 : m.innings2;
      const teamBInnings = m.config.tossDecision === "bat" && m.config.tossWinner === "Team A" || m.config.tossDecision === "bowl" && m.config.tossWinner === "Team B" ? m.innings2 : m.innings1;

      processInnings(teamAInnings, m.teamA.name, teamAIsWinner);
      processInnings(teamBInnings, m.teamB.name, teamBIsWinner);
    });

    return Object.values(stats);
  }, [completedMatches]);

  // Leaderboard lists
  const leaderboards = useMemo(() => {
    return {
      mostRuns: [...playerStats].sort((a, b) => b.runs - a.runs).slice(0, 5),
      mostWickets: [...playerStats].sort((a, b) => b.wickets - a.wickets).slice(0, 5),
      highestSR: [...playerStats]
        .filter((p) => p.balls >= 10)
        .sort((a, b) => (b.runs / b.balls) - (a.runs / a.balls))
        .slice(0, 5),
      bestEconomy: [...playerStats]
        .filter((p) => p.bowlingBalls >= 6)
        .sort((a, b) => (a.bowlingRuns / a.bowlingBalls) - (b.bowlingRuns / b.bowlingBalls))
        .slice(0, 5),
    };
  }, [playerStats]);

  // Handle printing match details
  const handlePrint = (m: MatchState) => {
    const printContent = `
      STREET CRICKET SCORER - MATCH REPORT
      ------------------------------------
      Match Name: ${m.config.name}
      Location: ${m.config.location}
      Date: ${m.config.date}
      Toss: ${m.tossMsg}
      Winner: ${m.winner} by ${m.winMargin}
      
      Scorecard Innings 1:
      Runs: ${m.innings1.runs}/${m.innings1.wickets} in ${formatOvers(m.innings1.balls)} overs
      
      Scorecard Innings 2:
      Runs: ${m.innings2 ? `${m.innings2.runs}/${m.innings2.wickets} in ${formatOvers(m.innings2.balls)} overs` : "N/A"}
    `;
    const win = window.open("", "_blank");
    if (win) {
      win.document.write(`<pre>${printContent}</pre>`);
      win.document.close();
      win.print();
    }
  };

  // Handle share (copy serialized JSON code)
  const handleShare = (m: MatchState) => {
    navigator.clipboard.writeText(JSON.stringify(m, null, 2));
    alert("Match data JSON copied to clipboard! You can share this with your friends or load it back in settings.");
  };

  return (
    <div className="w-full space-y-6">
      {/* Sub Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setSubTab("history")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all ${
            subTab === "history"
              ? "border-green-500 text-green-400"
              : "border-transparent text-slate-450 hover:text-slate-200"
          }`}
        >
          Match History ({completedMatches.length})
        </button>
        <button
          onClick={() => setSubTab("leaderboard")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all ${
            subTab === "leaderboard"
              ? "border-green-500 text-green-400"
              : "border-transparent text-slate-450 hover:text-slate-200"
          }`}
        >
          Leaderboard
        </button>
        <button
          onClick={() => setSubTab("profiles")}
          className={`py-3 px-6 font-bold text-sm border-b-2 transition-all ${
            subTab === "profiles"
              ? "border-green-500 text-green-400"
              : "border-transparent text-slate-450 hover:text-slate-200"
          }`}
        >
          Player Profiles
        </button>
      </div>

      {/* 1. MATCH HISTORY VIEW */}
      {subTab === "history" && (
        <div className="space-y-4">
          {/* Filters Bar */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-950/20 p-4 rounded-xl border border-slate-800">
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search matches by team, location or name..."
                className="w-full glass-input rounded-lg pl-10 pr-4 py-3 text-sm"
              />
            </div>

            <div className="flex gap-3 w-full md:w-auto">
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value as any)}
                className="glass-input rounded-lg px-4 py-3 bg-slate-900 border-slate-700 text-sm flex-1 md:flex-none"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>
          </div>

          {/* Matches List */}
          {filteredMatches.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 italic">
              {completedMatches.length === 0
                ? "No completed matches saved yet. Record a live match first!"
                : "No matches matches your search criteria."}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredMatches.map((m) => {
                const isWinnerA = m.winner === m.teamA.name;
                const isWinnerB = m.winner === m.teamB.name;
                
                return (
                  <div key={m.id} className="glass-panel rounded-2xl p-5 space-y-4 relative overflow-hidden flex flex-col justify-between">
                    <div>
                      {/* Title & Date */}
                      <div className="flex justify-between items-start gap-2 border-b border-slate-800/80 pb-3">
                        <div>
                          <h4 className="font-bold text-white tracking-wide text-sm score-font truncate">{m.config.name}</h4>
                          <p className="text-[10px] text-slate-500 font-semibold mt-0.5 uppercase">
                            📍 {m.config.location} • {m.dateCreated}
                          </p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold uppercase tracking-wider">
                          Finished
                        </span>
                      </div>

                      {/* Scores summary */}
                      <div className="grid grid-cols-2 gap-4 py-3 items-center">
                        <div className={`p-2.5 rounded-lg border text-center ${isWinnerA ? "border-green-500/30 bg-green-500/5 text-white" : "border-slate-800 bg-slate-950/20 text-slate-400"}`}>
                          <p className="text-xs font-bold truncate">{m.teamA.name}</p>
                          <p className="text-lg font-black mt-1 score-font text-white">
                            {m.innings1.runs}/{m.innings1.wickets}
                          </p>
                          <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                            ({formatOvers(m.innings1.balls)} Ov)
                          </p>
                        </div>

                        <div className={`p-2.5 rounded-lg border text-center ${isWinnerB ? "border-green-500/30 bg-green-500/5 text-white" : "border-slate-800 bg-slate-950/20 text-slate-400"}`}>
                          <p className="text-xs font-bold truncate">{m.teamB.name}</p>
                          {m.innings2 ? (
                            <>
                              <p className="text-lg font-black mt-1 score-font text-white">
                                {m.innings2.runs}/{m.innings2.wickets}
                              </p>
                              <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                                ({formatOvers(m.innings2.balls)} Ov)
                              </p>
                            </>
                          ) : (
                            <p className="text-sm font-bold text-slate-500 italic mt-2">DNB</p>
                          )}
                        </div>
                      </div>

                      {/* Winner message */}
                      <div className="bg-slate-950/40 p-2.5 rounded-lg border border-slate-800 text-xs font-semibold text-center text-green-400">
                        🏆 Winner: <strong>{m.winner}</strong> ({m.winMargin})
                      </div>
                    </div>

                    {/* Actions Row */}
                    <div className="flex gap-2 border-t border-slate-800/60 pt-3 mt-4">
                      <button
                        onClick={() => handlePrint(m)}
                        className="flex-1 py-2 rounded-lg text-slate-450 hover:text-white border border-slate-800 bg-slate-950/20 hover:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1 transition"
                      >
                        <Printer className="w-3.5 h-3.5" /> PDF
                      </button>
                      <button
                        onClick={() => handleShare(m)}
                        className="flex-1 py-2 rounded-lg text-slate-450 hover:text-white border border-slate-800 bg-slate-950/20 hover:bg-slate-900 text-xs font-bold flex items-center justify-center gap-1 transition"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Share
                      </button>
                      <button
                        onClick={() => {
                          if (confirm("Are you sure you want to delete this match record?")) {
                            deleteCompletedMatch(m.id);
                          }
                        }}
                        className="px-3 py-2 rounded-lg text-red-400 hover:text-white border border-slate-800 hover:border-red-900/40 bg-slate-950/20 hover:bg-red-950/10 text-xs font-bold transition flex items-center justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. LEADERBOARD VIEW */}
      {subTab === "leaderboard" && (
        <div className="space-y-6">
          {completedMatches.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 italic">
              Leaderboards will populate once completed matches are saved. Record matches first!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Most Runs */}
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-yellow-500" /> Most Runs Scored
                </h4>
                <div className="space-y-2">
                  {leaderboards.mostRuns.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm font-semibold p-2.5 rounded bg-slate-950/30 border border-slate-900">
                      <span className="text-slate-300">
                        {idx + 1}. <strong className="text-white">{p.name}</strong> ({p.team})
                      </span>
                      <span className="score-font text-blue-400 text-base">{p.runs} <span className="text-[10px] text-slate-500 font-bold">({p.matches}m)</span></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Most Wickets */}
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                  <Trophy className="w-4 h-4 text-green-500" /> Most Wickets taken
                </h4>
                <div className="space-y-2">
                  {leaderboards.mostWickets.map((p, idx) => (
                    <div key={idx} className="flex justify-between items-center text-sm font-semibold p-2.5 rounded bg-slate-950/30 border border-slate-900">
                      <span className="text-slate-300">
                        {idx + 1}. <strong className="text-white">{p.name}</strong> ({p.team})
                      </span>
                      <span className="score-font text-red-500 text-base">{p.wickets} <span className="text-[10px] text-slate-500 font-bold">({p.matches}m)</span></span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Highest Strike Rate */}
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4 text-blue-400" /> Highest Strike Rate (min 10 balls)
                </h4>
                <div className="space-y-2">
                  {leaderboards.highestSR.map((p, idx) => {
                    const sr = ((p.runs / p.balls) * 100).toFixed(1);
                    return (
                      <div key={idx} className="flex justify-between items-center text-sm font-semibold p-2.5 rounded bg-slate-950/30 border border-slate-900">
                        <span className="text-slate-300">
                          {idx + 1}. <strong className="text-white">{p.name}</strong>
                        </span>
                        <span className="score-font text-yellow-400 text-base">{sr}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Best Economy */}
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                  <BarChart3 className="w-4 h-4 text-blue-400" /> Best Economy (min 1 over)
                </h4>
                <div className="space-y-2">
                  {leaderboards.bestEconomy.map((p, idx) => {
                    const econ = ((p.bowlingRuns / p.bowlingBalls) * 6).toFixed(2);
                    return (
                      <div key={idx} className="flex justify-between items-center text-sm font-semibold p-2.5 rounded bg-slate-950/30 border border-slate-900">
                        <span className="text-slate-300">
                          {idx + 1}. <strong className="text-white">{p.name}</strong>
                        </span>
                        <span className="score-font text-green-400 text-base">{econ}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 3. PLAYER PROFILES VIEW */}
      {subTab === "profiles" && (
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row gap-4 bg-slate-950/20 p-4 rounded-xl border border-slate-800">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-3.5 w-4 h-4 text-slate-500" />
              <input
                type="text"
                value={profileSearchQuery}
                onChange={(e) => setProfileSearchQuery(e.target.value)}
                placeholder="Search player profiles..."
                className="w-full glass-input rounded-lg pl-10 pr-4 py-3 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Players List Sidebar */}
            <div className="glass-panel rounded-2xl p-4 space-y-2 max-h-[400px] overflow-y-auto">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 mb-3">
                All Players ({playerStats.length})
              </h4>
              {playerStats
                .filter((p) => p.name.toLowerCase().includes(profileSearchQuery.toLowerCase()))
                .map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => setSelectedPlayer(p.name)}
                    className={`w-full text-left p-2.5 rounded-lg text-sm font-bold transition flex items-center gap-2 ${
                      selectedPlayer === p.name
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-900/60"
                    }`}
                  >
                    <User className="w-4 h-4" /> {p.name}
                  </button>
                ))}
            </div>

            {/* Profiles detail display */}
            <div className="md:col-span-2">
              {selectedPlayer ? (
                (() => {
                  const p = playerStats.find((x) => x.name === selectedPlayer)!;
                  const winRate = p.matches > 0 ? ((p.wins / p.matches) * 100).toFixed(0) : "0";
                  const batAvg = p.matches - p.wins > 0 ? (p.runs / (p.matches - p.wins)).toFixed(1) : p.runs.toFixed(1);
                  const batSR = p.balls > 0 ? ((p.runs / p.balls) * 100).toFixed(1) : "0.0";
                  const bowlEcon = p.bowlingBalls > 0 ? ((p.bowlingRuns / p.bowlingBalls) * 6).toFixed(2) : "0.00";

                  return (
                    <div className="glass-panel rounded-2xl p-6 space-y-6">
                      {/* Header block */}
                      <div className="flex items-center gap-4 border-b border-slate-800 pb-4">
                        <div className="w-16 h-16 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center font-bold text-2xl text-blue-400 shadow-inner">
                          {p.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <h3 className="text-xl font-bold text-white score-font">{p.name}</h3>
                          <p className="text-xs text-slate-500 font-semibold uppercase mt-0.5">Team: {p.team}</p>
                        </div>
                      </div>

                      {/* Batting vs Bowling Stats columns */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {/* Batting Box */}
                        <div className="bg-slate-950/20 p-4 rounded-xl border border-slate-800 space-y-3">
                          <h4 className="text-xs font-bold text-blue-400 uppercase tracking-wider border-b border-slate-900 pb-1.5">
                            🏏 BATTING STATS
                          </h4>
                          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-semibold text-slate-400">
                            <div>
                              <span>Runs</span>
                              <strong className="text-lg text-white font-extrabold score-font block mt-0.5">{p.runs}</strong>
                            </div>
                            <div>
                              <span>Highest Score</span>
                              <strong className="text-lg text-white font-extrabold score-font block mt-0.5">{p.highestScore}</strong>
                            </div>
                            <div>
                              <span>Average</span>
                              <strong className="text-sm text-slate-200 score-font block mt-0.5">{batAvg}</strong>
                            </div>
                            <div>
                              <span>Strike Rate</span>
                              <strong className="text-sm text-slate-200 score-font block mt-0.5">{batSR}</strong>
                            </div>
                            <div>
                              <span>Fours/Sixes</span>
                              <strong className="text-xs text-slate-300 block mt-0.5">{p.fours} / {p.sixes}</strong>
                            </div>
                          </div>
                        </div>

                        {/* Bowling Box */}
                        <div className="bg-slate-950/20 p-4 rounded-xl border border-slate-800 space-y-3">
                          <h4 className="text-xs font-bold text-green-400 uppercase tracking-wider border-b border-slate-900 pb-1.5">
                            ⚾ BOWLING STATS
                          </h4>
                          <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs font-semibold text-slate-400">
                            <div>
                              <span>Wickets</span>
                              <strong className="text-lg text-white font-extrabold score-font block mt-0.5">{p.wickets}</strong>
                            </div>
                            <div>
                              <span>Overs Bowled</span>
                              <strong className="text-lg text-white font-extrabold score-font block mt-0.5">{formatOvers(p.bowlingBalls)}</strong>
                            </div>
                            <div>
                              <span>Runs Conceded</span>
                              <strong className="text-sm text-slate-200 score-font block mt-0.5">{p.bowlingRuns}</strong>
                            </div>
                            <div>
                              <span>Economy</span>
                              <strong className="text-sm text-slate-200 score-font block mt-0.5">{bowlEcon}</strong>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Matches Box */}
                      <div className="grid grid-cols-2 gap-4 bg-slate-950/40 p-4 rounded-xl border border-slate-800 text-center text-xs font-semibold text-slate-400">
                        <div>
                          <span>Matches played</span>
                          <strong className="text-xl text-white font-extrabold score-font block mt-0.5">{p.matches}</strong>
                        </div>
                        <div>
                          <span>Win percentage</span>
                          <strong className="text-xl text-green-400 font-extrabold score-font block mt-0.5">{winRate}%</strong>
                        </div>
                      </div>
                    </div>
                  );
                })()
              ) : (
                <div className="glass-panel rounded-2xl p-12 text-center text-slate-500 italic h-full flex items-center justify-center">
                  Select a player from the list to view their detailed performance statistics.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
