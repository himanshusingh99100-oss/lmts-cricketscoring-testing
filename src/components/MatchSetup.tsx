"use client";

import React, { useState } from "react";
import { useMatch, MatchConfig, Team, Player } from "../context/MatchContext";
import { Trophy, Users, Shield, Calendar, MapPin, ChevronRight, ChevronLeft, Plus, Trash } from "lucide-react";

export const MatchSetup: React.FC = () => {
  const { startMatch } = useMatch();
  const [step, setStep] = useState(1);

  // Step 1: Config
  const [config, setConfig] = useState<MatchConfig>({
    name: "Gully Championship Cup",
    location: "Society Ground",
    overs: 6,
    ballType: "heavy-tennis",
    date: new Date().toISOString().split("T")[0],
    tossWinner: "Team A",
    tossDecision: "bat",
  });

  // Step 2: Team A
  const [teamAName, setTeamAName] = useState("Royal Strikers");
  const [teamAPlayers, setTeamAPlayers] = useState<string[]>([
    "Amit Kumar",
    "Rahul Sharma",
    "Suresh Raina",
    "Vikram Singh",
    "Deepak Chahar",
    "Jaspreet Bains",
  ]);
  const [teamACaptainIdx, setTeamACaptainIdx] = useState(0);
  const [teamAViceCaptainIdx, setTeamAViceCaptainIdx] = useState(1);
  const [newPlayerA, setNewPlayerA] = useState("");

  // Step 3: Team B
  const [teamBName, setTeamBName] = useState("Street Panthers");
  const [teamBPlayers, setTeamBPlayers] = useState<string[]>([
    "Rohit Patel",
    "Hardik Pandya",
    "Virat K.",
    "MS Dhoni",
    "Jasprit B.",
    "Yuzvendra C.",
  ]);
  const [teamBCaptainIdx, setTeamBCaptainIdx] = useState(0);
  const [teamBViceCaptainIdx, setTeamBViceCaptainIdx] = useState(1);
  const [newPlayerB, setNewPlayerB] = useState("");

  const addPlayerA = () => {
    if (newPlayerA.trim()) {
      setTeamAPlayers([...teamAPlayers, newPlayerA.trim()]);
      setNewPlayerA("");
    }
  };

  const removePlayerA = (idx: number) => {
    setTeamAPlayers(teamAPlayers.filter((_, i) => i !== idx));
    if (teamACaptainIdx === idx) setTeamACaptainIdx(0);
    if (teamAViceCaptainIdx === idx) setTeamAViceCaptainIdx(Math.min(1, teamAPlayers.length - 2));
  };

  const addPlayerB = () => {
    if (newPlayerB.trim()) {
      setTeamBPlayers([...teamBPlayers, newPlayerB.trim()]);
      setNewPlayerB("");
    }
  };

  const removePlayerB = (idx: number) => {
    setTeamBPlayers(teamBPlayers.filter((_, i) => i !== idx));
    if (teamBCaptainIdx === idx) setTeamBCaptainIdx(0);
    if (teamBViceCaptainIdx === idx) setTeamBViceCaptainIdx(Math.min(1, teamBPlayers.length - 2));
  };

  const handleStart = () => {
    const playersA: Player[] = teamAPlayers.map((name, idx) => ({
      name,
      isCaptain: idx === teamACaptainIdx,
      isViceCaptain: idx === teamAViceCaptainIdx,
    }));

    const playersB: Player[] = teamBPlayers.map((name, idx) => ({
      name,
      isCaptain: idx === teamBCaptainIdx,
      isViceCaptain: idx === teamBViceCaptainIdx,
    }));

    const teamA: Team = { name: teamAName, players: playersA };
    const teamB: Team = { name: teamBName, players: playersB };

    startMatch(config, teamA, teamB);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      {/* Stepper Header */}
      <div className="flex justify-between items-center mb-8 max-w-md mx-auto">
        {[1, 2, 3].map((num) => (
          <div key={num} className="flex items-center">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold border transition-all duration-300 ${
                step >= num
                  ? "bg-green-500 border-green-500 text-slate-950 shadow-[0_0_15px_rgba(34,197,94,0.4)]"
                  : "bg-slate-900 border-slate-700 text-slate-400"
              }`}
            >
              {num}
            </div>
            {num < 3 && (
              <div
                className={`w-16 h-1 mx-2 rounded transition-all duration-300 ${
                  step > num ? "bg-green-500" : "bg-slate-800"
                }`}
              />
            )}
          </div>
        ))}
      </div>

      <div className="glass-panel rounded-2xl p-6 md:p-8">
        {/* Step 1: Match Config */}
        {step === 1 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Trophy className="w-6 h-6 text-green-500" />
              <h2 className="text-2xl font-bold tracking-tight score-font text-white">Configure Match Settings</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Match Name</label>
                <input
                  type="text"
                  value={config.name}
                  onChange={(e) => setConfig({ ...config, name: e.target.value })}
                  className="w-full glass-input rounded-lg px-4 py-3"
                  placeholder="e.g. Gully Premier League"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Location</label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={config.location}
                    onChange={(e) => setConfig({ ...config, location: e.target.value })}
                    className="w-full glass-input rounded-lg pl-10 pr-4 py-3"
                    placeholder="e.g. Park, Street, Turf"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Total Overs</label>
                <input
                  type="number"
                  value={config.overs}
                  onChange={(e) => setConfig({ ...config, overs: Math.max(1, parseInt(e.target.value) || 0) })}
                  className="w-full glass-input rounded-lg px-4 py-3"
                  min="1"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Ball Type</label>
                <select
                  value={config.ballType}
                  onChange={(e) => setConfig({ ...config, ballType: e.target.value as any })}
                  className="w-full glass-input rounded-lg px-4 py-3 bg-slate-900 border-slate-700"
                >
                  <option value="tennis">Tennis Ball (Light)</option>
                  <option value="heavy-tennis">Tennis Ball (Heavy/Tape)</option>
                  <option value="leather">Leather Ball</option>
                  <option value="tape-ball">Tape Ball</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Match Date</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="date"
                    value={config.date}
                    onChange={(e) => setConfig({ ...config, date: e.target.value })}
                    className="w-full glass-input rounded-lg pl-10 pr-4 py-3"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300">Toss Winner</label>
                  <select
                    value={config.tossWinner}
                    onChange={(e) => setConfig({ ...config, tossWinner: e.target.value as any })}
                    className="w-full glass-input rounded-lg px-4 py-3 bg-slate-900 border-slate-700"
                  >
                    <option value="Team A">Team A (Home)</option>
                    <option value="Team B">Team B (Away)</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-semibold text-slate-300">Elected to</label>
                  <select
                    value={config.tossDecision}
                    onChange={(e) => setConfig({ ...config, tossDecision: e.target.value as any })}
                    className="w-full glass-input rounded-lg px-4 py-3 bg-slate-900 border-slate-700"
                  >
                    <option value="bat">Bat</option>
                    <option value="bowl">Bowl</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-8">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-500 font-bold rounded-lg text-white transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)]"
              >
                Next Step <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Team A details */}
        {step === 2 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6 text-blue-400" />
              <h2 className="text-2xl font-bold tracking-tight score-font text-white">Setup Team A Details (Batting First)</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Team Name</label>
                <input
                  type="text"
                  value={teamAName}
                  onChange={(e) => setTeamAName(e.target.value)}
                  className="w-full glass-input rounded-lg px-4 py-3 text-lg font-bold"
                  placeholder="Home Team Name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Roster List */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-400">Team Players ({teamAPlayers.length})</h3>
                  <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                    {teamAPlayers.map((player, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-900/60"
                      >
                        <span className="font-semibold text-white">{player}</span>
                        <div className="flex items-center gap-2">
                          {idx === teamACaptainIdx && (
                            <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-bold">
                              Capt
                            </span>
                          )}
                          {idx === teamAViceCaptainIdx && (
                            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                              VC
                            </span>
                          )}
                          <button
                            onClick={() => removePlayerA(idx)}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Player Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPlayerA}
                      onChange={(e) => setNewPlayerA(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addPlayerA()}
                      className="flex-1 glass-input rounded-lg px-4 py-2"
                      placeholder="Add player name..."
                    />
                    <button
                      onClick={addPlayerA}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center border border-slate-700 transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Roles assignment */}
                <div className="space-y-4 p-4 rounded-xl border border-slate-800 bg-slate-900/30">
                  <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-green-400" /> Roles Assignment
                  </h3>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Team Captain</label>
                      <select
                        value={teamACaptainIdx}
                        onChange={(e) => setTeamACaptainIdx(parseInt(e.target.value))}
                        className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
                      >
                        {teamAPlayers.map((p, i) => (
                          <option key={i} value={i}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Vice Captain</label>
                      <select
                        value={teamAViceCaptainIdx}
                        onChange={(e) => setTeamAViceCaptainIdx(parseInt(e.target.value))}
                        className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
                      >
                        {teamAPlayers.map((p, i) => (
                          <option key={i} value={i}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500 leading-relaxed mt-4">
                    Tip: Street matches run best with 6 to 11 players. Add all squad members here to keep complete tournament scorecards!
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button
                onClick={() => setStep(1)}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg transition"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                className="flex items-center gap-2 px-6 py-2.5 bg-blue-600 hover:bg-blue-500 font-bold rounded-lg text-white transition-all shadow-[0_0_15px_rgba(59,130,246,0.3)]"
                disabled={teamAPlayers.length < 2}
              >
                Next Team <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Team B details */}
        {step === 3 && (
          <div>
            <div className="flex items-center gap-3 mb-6">
              <Users className="w-6 h-6 text-blue-400" />
              <h2 className="text-2xl font-bold tracking-tight score-font text-white">Setup Team B Details</h2>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-300">Team Name</label>
                <input
                  type="text"
                  value={teamBName}
                  onChange={(e) => setTeamBName(e.target.value)}
                  className="w-full glass-input rounded-lg px-4 py-3 text-lg font-bold"
                  placeholder="Away Team Name"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Roster List */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-400">Team Players ({teamBPlayers.length})</h3>
                  <div className="max-h-[300px] overflow-y-auto space-y-2 pr-2">
                    {teamBPlayers.map((player, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-3 rounded-lg border border-slate-800 bg-slate-900/60"
                      >
                        <span className="font-semibold text-white">{player}</span>
                        <div className="flex items-center gap-2">
                          {idx === teamBCaptainIdx && (
                            <span className="text-xs px-2 py-0.5 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-bold">
                              Capt
                            </span>
                          )}
                          {idx === teamBViceCaptainIdx && (
                            <span className="text-xs px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30 font-bold">
                              VC
                            </span>
                          )}
                          <button
                            onClick={() => removePlayerB(idx)}
                            className="p-1 text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Add Player Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={newPlayerB}
                      onChange={(e) => setNewPlayerB(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && addPlayerB()}
                      className="flex-1 glass-input rounded-lg px-4 py-2"
                      placeholder="Add player name..."
                    />
                    <button
                      onClick={addPlayerB}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center border border-slate-700 transition"
                    >
                      <Plus className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Roles assignment */}
                <div className="space-y-4 p-4 rounded-xl border border-slate-800 bg-slate-900/30">
                  <h3 className="text-sm font-semibold text-slate-400 flex items-center gap-1.5">
                    <Shield className="w-4 h-4 text-green-400" /> Roles Assignment
                  </h3>

                  <div className="space-y-3">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Team Captain</label>
                      <select
                        value={teamBCaptainIdx}
                        onChange={(e) => setTeamBCaptainIdx(parseInt(e.target.value))}
                        className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
                      >
                        {teamBPlayers.map((p, i) => (
                          <option key={i} value={i}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-semibold text-slate-400">Vice Captain</label>
                      <select
                        value={teamBViceCaptainIdx}
                        onChange={(e) => setTeamBViceCaptainIdx(parseInt(e.target.value))}
                        className="w-full glass-input rounded-lg px-3 py-2 bg-slate-900"
                      >
                        {teamBPlayers.map((p, i) => (
                          <option key={i} value={i}>
                            {p}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-between mt-8">
              <button
                onClick={() => setStep(2)}
                className="flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-white rounded-lg transition"
              >
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleStart}
                className="flex items-center gap-2 px-8 py-3 bg-green-500 hover:bg-green-400 font-bold rounded-lg text-slate-950 transition-all shadow-[0_0_20px_rgba(34,197,94,0.4)]"
                disabled={teamBPlayers.length < 2}
              >
                Start Match Live <Trophy className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
