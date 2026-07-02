"use client";

import React, { useState } from "react";
import { useMatch, formatOvers } from "../context/MatchContext";
import { RotateCcw, UserPlus, Zap, LogOut, CheckCircle } from "lucide-react";

export const ScoringControls: React.FC = () => {
  const {
    match,
    recordBall,
    undoBall,
    changeStriker,
    retireBatsman,
    substituteBatsman,
    selectNewBowler,
  } = useMatch();

  const [wicketModalOpen, setWicketModalOpen] = useState(false);
  const [wicketType, setWicketType] = useState<"bowled" | "caught" | "lbw" | "runout" | "stumped" | "hitwicket">("bowled");
  const [playerOutName, setPlayerOutName] = useState("");
  const [wicketHelper, setWicketHelper] = useState("");

  const [batsmanModalOpen, setBatsmanModalOpen] = useState(false);
  const [subTargetSlot, setSubTargetSlot] = useState<"striker" | "nonStriker">("striker");

  const [bowlerModalOpen, setBowlerModalOpen] = useState(false);
  
  if (!match || match.status !== "live") return null;

  const innings = match.currentInnings === 1 ? match.innings1 : match.innings2!;
  const battingTeam = match.battingTeam === "Team A" ? match.teamA : match.teamB;
  const bowlingTeam = match.battingTeam === "Team A" ? match.teamB : match.teamA;

  // Active players
  const striker = innings.activeStriker;
  const nonStriker = innings.activeNonStriker;
  const bowler = innings.activeBowler;

  // Roster lists for selectors
  const allBattingPlayers = battingTeam.players.map((p) => p.name);
  const allBowlingPlayers = bowlingTeam.players.map((p) => p.name);

  // Bench batsmen (not currently batting, not out, not retired)
  const activeBatsmen = [striker, nonStriker].filter(Boolean);
  const retiredOrOut = innings.batsmen
    .filter((b) => b.isOut || b.retired)
    .map((b) => b.name);

  const benchBatsmen = allBattingPlayers.filter(
    (name) => !activeBatsmen.includes(name) && !retiredOrOut.includes(name)
  );

  // Check if over is completed
  const isOverEnded = innings.thisOver.length >= 6;

  // Record a basic scoring event
  const handleRunsInput = (runs: number) => {
    if (!striker || !nonStriker || !bowler) {
      alert("Please select striker, non-striker, and bowler first!");
      return;
    }
    recordBall({
      runs,
      extraRuns: 0,
      ballType: "normal",
    });
  };

  // Record extra ball events
  const handleExtrasInput = (type: "wide" | "noBall" | "bye" | "legBye", runs: number = 0) => {
    if (!striker || !nonStriker || !bowler) {
      alert("Please select players first!");
      return;
    }
    
    if (type === "wide") {
      recordBall({
        runs: 0,
        extraRuns: runs, // extra runs run off wide
        ballType: "wide",
      });
    } else if (type === "noBall") {
      recordBall({
        runs, // runs scored off bat off noball
        extraRuns: 0,
        ballType: "noBall",
      });
    } else {
      recordBall({
        runs: 0,
        extraRuns: runs || 1, // runs run
        ballType: type,
      });
    }
  };

  // Open Wicket Modal
  const openWicketModal = () => {
    if (!striker || !nonStriker || !bowler) {
      alert("Please select players first!");
      return;
    }
    setPlayerOutName(striker);
    setWicketHelper("");
    setWicketType("bowled");
    setWicketModalOpen(true);
  };

  // Confirm Wicket
  const handleWicketConfirm = () => {
    recordBall({
      runs: 0,
      extraRuns: 0,
      ballType: "normal",
      wicket: {
        type: wicketType,
        playerOut: playerOutName,
        helper: wicketHelper.trim() || undefined,
      },
    });
    setWicketModalOpen(false);

    // If over is not ended, automatically open the batsman modal to substitute the out batsman
    if (playerOutName === striker) {
      setSubTargetSlot("striker");
      setBatsmanModalOpen(true);
    } else {
      setSubTargetSlot("nonStriker");
      setBatsmanModalOpen(true);
    }
  };

  // Confirm Bowler Change
  const handleBowlerSelect = (name: string) => {
    selectNewBowler(name);
    setBowlerModalOpen(false);
  };

  // Confirm Batsman Substitution
  const handleBatsmanSelect = (name: string) => {
    substituteBatsman(subTargetSlot, name);
    setBatsmanModalOpen(false);
  };

  return (
    <div className="w-full glass-panel rounded-2xl p-6 relative">
      {/* Alert Overlay if Action Needed */}
      {(!striker || !nonStriker) && (
        <div className="absolute inset-0 bg-slate-950/90 rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10 border border-yellow-500/20">
          <UserPlus className="w-12 h-12 text-yellow-500 mb-3 animate-bounce" />
          <h3 className="text-lg font-bold text-white score-font">Batsman Required</h3>
          <p className="text-xs text-slate-400 max-w-xs mt-1 mb-4 leading-relaxed">
            Wicket fell or batsman retired. Please select a batsman from the bench to take the crease.
          </p>
          <div className="flex gap-2">
            {!striker && (
              <button
                onClick={() => {
                  setSubTargetSlot("striker");
                  setBatsmanModalOpen(true);
                }}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg text-xs"
              >
                Select Striker
              </button>
            )}
            {!nonStriker && (
              <button
                onClick={() => {
                  setSubTargetSlot("nonStriker");
                  setBatsmanModalOpen(true);
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold border border-slate-700 rounded-lg text-xs"
              >
                Select Non-Striker
              </button>
            )}
          </div>
        </div>
      )}

      {/* Alert Overlay if Bowler Change Needed */}
      {isOverEnded && striker && nonStriker && (
        <div className="absolute inset-0 bg-slate-950/90 rounded-2xl flex flex-col items-center justify-center p-6 text-center z-10 border border-green-500/20">
          <CheckCircle className="w-12 h-12 text-green-500 mb-3" />
          <h3 className="text-lg font-bold text-white score-font">Over Completed!</h3>
          <p className="text-xs text-slate-400 max-w-xs mt-1 mb-4 leading-relaxed">
            This over has finished. Select the next bowler from the fielding team to continue the match.
          </p>
          <button
            onClick={() => setBowlerModalOpen(true)}
            className="px-6 py-2.5 bg-green-500 hover:bg-green-400 text-slate-950 font-bold rounded-lg text-xs flex items-center gap-1.5 shadow-[0_0_15px_rgba(34,197,94,0.3)] animate-pulse"
          >
            Select Next Bowler <Zap className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Main Scoring Keypad (Optimized for One-Hand Mobile Use) */}
      <div className="space-y-6">
        {/* Core Run Inputs (Large Buttons) */}
        <div>
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Record Runs</h3>
          <div className="grid grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((num) => (
              <button
                key={num}
                onClick={() => handleRunsInput(num)}
                className="h-16 rounded-xl font-extrabold text-2xl text-white bg-slate-900 border border-slate-800 hover:bg-slate-800/80 active:scale-95 transition-all duration-150 flex items-center justify-center score-font"
              >
                {num === 0 ? "•" : num}
              </button>
            ))}
            {[4, 6].map((num) => (
              <button
                key={num}
                onClick={() => handleRunsInput(num)}
                className="col-span-2 h-16 rounded-xl font-extrabold text-2xl text-slate-950 bg-green-500 hover:bg-green-400 active:scale-95 transition-all duration-150 flex items-center justify-center score-font shadow-[0_0_10px_rgba(34,197,94,0.2)]"
              >
                {num} Runs
              </button>
            ))}
          </div>
        </div>

        {/* Extras Inputs */}
        <div>
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Extras</h3>
          <div className="grid grid-cols-4 gap-3">
            <button
              onClick={() => handleExtrasInput("wide")}
              className="py-3.5 rounded-lg text-xs font-bold text-blue-400 bg-blue-950/20 border border-blue-900/30 hover:bg-blue-950/40 active:scale-95 transition"
            >
              WD (Wide)
            </button>
            <button
              onClick={() => handleExtrasInput("noBall")}
              className="py-3.5 rounded-lg text-xs font-bold text-yellow-400 bg-yellow-950/10 border border-yellow-900/20 hover:bg-yellow-950/20 active:scale-95 transition"
            >
              NB (No Ball)
            </button>
            <button
              onClick={() => handleExtrasInput("bye", 1)}
              className="py-3.5 rounded-lg text-xs font-bold text-slate-300 bg-slate-800/40 border border-slate-700/40 hover:bg-slate-800/70 active:scale-95 transition"
            >
              BYE
            </button>
            <button
              onClick={() => handleExtrasInput("legBye", 1)}
              className="py-3.5 rounded-lg text-xs font-bold text-slate-300 bg-slate-800/40 border border-slate-700/40 hover:bg-slate-800/70 active:scale-95 transition"
            >
              LB (Leg Bye)
            </button>
          </div>
        </div>

        {/* Helper Actions (Wicket, Undo, Rotate, Bowler selector) */}
        <div>
          <h3 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Match Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <button
              onClick={openWicketModal}
              className="py-3 rounded-lg text-xs font-bold text-white bg-red-600 hover:bg-red-500 active:scale-95 transition shadow-[0_0_10px_rgba(239,68,68,0.2)]"
            >
              WICKET
            </button>
            <button
              onClick={undoBall}
              className="py-3 rounded-lg text-xs font-bold text-slate-400 hover:text-white bg-slate-850 hover:bg-slate-800 border border-slate-750/80 active:scale-95 transition flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> UNDO
            </button>
            <button
              onClick={changeStriker}
              className="py-3 rounded-lg text-xs font-bold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 active:scale-95 transition"
            >
              ROTATE STRIKE
            </button>
            <button
              onClick={() => setBowlerModalOpen(true)}
              className="py-3 rounded-lg text-xs font-bold text-blue-400 hover:text-blue-300 bg-slate-900 border border-slate-800 hover:border-blue-900/40 active:scale-95 transition"
            >
              CHANGE BOWLER
            </button>
          </div>
        </div>

        {/* Advanced / Extra Operations */}
        <div className="border-t border-slate-800/60 pt-4 flex gap-4">
          {striker && (
            <button
              onClick={() => retireBatsman(striker)}
              className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Retire Striker ({striker})
            </button>
          )}
          {nonStriker && (
            <button
              onClick={() => retireBatsman(nonStriker)}
              className="text-xs font-semibold text-red-400 hover:text-red-300 flex items-center gap-1 transition"
            >
              <LogOut className="w-3.5 h-3.5" /> Retire Non-Striker ({nonStriker})
            </button>
          )}
        </div>
      </div>

      {/* WICKET MODAL */}
      {wicketModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-red-500/20 shadow-[0_0_50px_rgba(239,68,68,0.1)]">
            <h3 className="text-xl font-bold text-white score-font mb-4">Record Wicket Dismissal</h3>
            
            <div className="space-y-4">
              {/* Dismissal Type */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Wicket Type</label>
                <select
                  value={wicketType}
                  onChange={(e) => setWicketType(e.target.value as any)}
                  className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
                >
                  <option value="bowled">Bowled</option>
                  <option value="caught">Caught</option>
                  <option value="lbw">LBW</option>
                  <option value="runout">Run Out</option>
                  <option value="stumped">Stumped</option>
                  <option value="hitwicket">Hit Wicket</option>
                </select>
              </div>

              {/* Batsman Out Selector */}
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-400">Batsman Dismissed</label>
                <div className="grid grid-cols-2 gap-2 mt-1">
                  {striker && (
                    <button
                      onClick={() => setPlayerOutName(striker)}
                      className={`py-2 rounded-lg text-xs font-bold border transition ${
                        playerOutName === striker
                          ? "bg-red-500/20 border-red-500 text-red-400 font-extrabold"
                          : "border-slate-800 text-slate-400 bg-slate-950/20"
                      }`}
                    >
                      {striker} (Striker)
                    </button>
                  )}
                  {nonStriker && (
                    <button
                      onClick={() => setPlayerOutName(nonStriker)}
                      className={`py-2 rounded-lg text-xs font-bold border transition ${
                        playerOutName === nonStriker
                          ? "bg-red-500/20 border-red-500 text-red-400 font-extrabold"
                          : "border-slate-800 text-slate-400 bg-slate-950/20"
                      }`}
                    >
                      {nonStriker} (Non-Striker)
                    </button>
                  )}
                </div>
              </div>

              {/* Assist Fielder (Catch / Run out assist) */}
              {(wicketType === "caught" || wicketType === "runout" || wicketType === "stumped") && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-400">
                    {wicketType === "caught" ? "Caught by" : wicketType === "runout" ? "Fielder Name (Run out)" : "Keeper Name (Stumped)"}
                  </label>
                  <input
                    type="text"
                    value={wicketHelper}
                    onChange={(e) => setWicketHelper(e.target.value)}
                    className="w-full glass-input rounded-lg px-3 py-2"
                    placeholder="Enter player name..."
                  />
                </div>
              )}

              {/* Submit Buttons */}
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setWicketModalOpen(false)}
                  className="flex-1 py-2 rounded-lg text-slate-400 hover:text-white border border-slate-800 bg-slate-950/40 text-xs font-bold transition"
                >
                  Cancel
                </button>
                <button
                  onClick={handleWicketConfirm}
                  className="flex-1 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold transition shadow-[0_0_10px_rgba(239,68,68,0.2)]"
                >
                  Confirm Out
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BATSMAN BENCH SELECTOR MODAL */}
      {batsmanModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.15)]">
            <h3 className="text-xl font-bold text-white score-font mb-2">Select Next Batsman</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Replacing the slot: <strong className="text-blue-400 capitalize">{subTargetSlot}</strong>
            </p>

            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
              {benchBatsmen.length === 0 ? (
                <div className="text-center py-6 text-slate-500 text-xs italic">
                  All out! No batsmen left on the bench.
                </div>
              ) : (
                benchBatsmen.map((name, i) => (
                  <button
                    key={i}
                    onClick={() => handleBatsmanSelect(name)}
                    className="w-full text-left p-3 rounded-lg border border-slate-800 bg-slate-950/40 hover:bg-blue-600/10 hover:border-blue-500/30 text-slate-200 font-semibold text-sm transition"
                  >
                    {name}
                  </button>
                ))
              )}
            </div>

            <div className="flex gap-3 mt-6 border-t border-slate-800/60 pt-4">
              <input
                type="text"
                id="customBatsmanInput"
                placeholder="Or type guest player..."
                className="flex-1 glass-input rounded-lg px-3 py-1.5 text-xs"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const input = e.currentTarget.value.trim();
                    if (input) {
                      handleBatsmanSelect(input);
                      e.currentTarget.value = "";
                    }
                  }
                }}
              />
              <button
                onClick={() => setBatsmanModalOpen(false)}
                className="px-4 py-1.5 rounded-lg text-slate-400 hover:text-white border border-slate-800 text-xs font-bold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOWLER SELECTOR MODAL */}
      {bowlerModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-panel w-full max-w-md rounded-2xl p-6 border border-blue-500/20 shadow-[0_0_50px_rgba(59,130,246,0.15)]">
            <h3 className="text-xl font-bold text-white score-font mb-4">Select Bowler for Next Over</h3>

            <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
              {allBowlingPlayers.map((name, i) => (
                <button
                  key={i}
                  onClick={() => handleBowlerSelect(name)}
                  className={`w-full text-left p-3 rounded-lg border transition text-sm font-semibold flex justify-between items-center ${
                    bowler === name
                      ? "border-green-500 bg-green-500/10 text-green-400"
                      : "border-slate-800 bg-slate-950/40 hover:bg-blue-600/10 hover:border-blue-500/30 text-slate-200"
                  }`}
                >
                  <span>{name}</span>
                  {bowler === name && <span className="text-[10px] bg-green-500/20 border border-green-500/30 px-1.5 py-0.5 rounded font-bold">Last Over</span>}
                </button>
              ))}
            </div>

            <div className="flex gap-3 mt-6 border-t border-slate-800/60 pt-4">
              <input
                type="text"
                placeholder="Or type guest bowler..."
                className="flex-1 glass-input rounded-lg px-3 py-1.5 text-xs"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    const input = e.currentTarget.value.trim();
                    if (input) {
                      handleBowlerSelect(input);
                      e.currentTarget.value = "";
                    }
                  }
                }}
              />
              <button
                onClick={() => setBowlerModalOpen(false)}
                className="px-4 py-1.5 rounded-lg text-slate-400 hover:text-white border border-slate-800 text-xs font-bold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
