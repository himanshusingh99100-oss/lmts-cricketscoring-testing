"use client";

import React, { useState } from "react";
import { useMatch, formatOvers } from "../context/MatchContext";
import { Award, Target, Users } from "lucide-react";

export const ScorecardView: React.FC = () => {
  const { match } = useMatch();
  const [selectedInnings, setSelectedInnings] = useState<1 | 2>(1);

  if (!match) return <div className="text-center py-12 text-slate-500 italic">No active match found.</div>;

  const innings = selectedInnings === 1 ? match.innings1 : match.innings2;

  const getStrikeRate = (runs: number, balls: number) => {
    return balls > 0 ? ((runs / balls) * 100).toFixed(1) : "0.0";
  };

  const getEconomy = (runs: number, balls: number) => {
    return balls > 0 ? ((runs / balls) * 6).toFixed(2) : "0.00";
  };

  // Find team name based on innings
  let teamName = "";
  if (selectedInnings === 1) {
    teamName = match.config.tossWinner === "Team A"
      ? (match.config.tossDecision === "bat" ? match.teamA.name : match.teamB.name)
      : (match.config.tossDecision === "bat" ? match.teamB.name : match.teamA.name);
  } else {
    teamName = match.config.tossWinner === "Team A"
      ? (match.config.tossDecision === "bat" ? match.teamB.name : match.teamA.name)
      : (match.config.tossDecision === "bat" ? match.teamA.name : match.teamB.name);
  }

  return (
    <div className="w-full space-y-6">
      {/* Innings Tabs */}
      <div className="flex gap-2 bg-slate-950/40 p-1.5 rounded-xl border border-slate-800">
        <button
          onClick={() => setSelectedInnings(1)}
          className={`flex-1 py-3 text-center rounded-lg text-sm font-bold transition-all ${
            selectedInnings === 1
              ? "bg-blue-600 text-white shadow-lg"
              : "text-slate-400 hover:text-white"
          }`}
        >
          {match.config.tossDecision === "bat"
            ? `${match.config.tossWinner === "Team A" ? match.teamA.name : match.teamB.name} (1st Inn)`
            : `${match.config.tossWinner === "Team A" ? match.teamB.name : match.teamA.name} (1st Inn)`}
        </button>
        {match.innings2 && (
          <button
            onClick={() => setSelectedInnings(2)}
            className={`flex-1 py-3 text-center rounded-lg text-sm font-bold transition-all ${
              selectedInnings === 2
                ? "bg-blue-600 text-white shadow-lg"
                : "text-slate-400 hover:text-white"
            }`}
          >
            {match.config.tossDecision === "bat"
              ? `${match.config.tossWinner === "Team A" ? match.teamB.name : match.teamA.name} (2nd Inn)`
              : `${match.config.tossWinner === "Team A" ? match.teamA.name : match.teamB.name} (2nd Inn)`}
          </button>
        )}
      </div>

      {innings ? (
        <div className="space-y-6">
          {/* Batting Scorecard */}
          <div className="glass-panel rounded-2xl p-5 md:p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5 mb-4">
              <Award className="w-4 h-4 text-green-400" /> Batting Scorecard - {teamName}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5">Batsman</th>
                    <th className="py-2.5">Dismissal</th>
                    <th className="py-2.5 text-center">Runs</th>
                    <th className="py-2.5 text-center">Balls</th>
                    <th className="py-2.5 text-center">4s</th>
                    <th className="py-2.5 text-center">6s</th>
                    <th className="py-2.5 text-center">SR</th>
                  </tr>
                </thead>
                <tbody>
                  {innings.batsmen.map((batsman, i) => {
                    const isActive =
                      innings.activeStriker === batsman.name ||
                      innings.activeNonStriker === batsman.name;

                    // If batsman hasn't batted (runs == 0, balls == 0, not out, not active)
                    const hasBatted =
                      batsman.runs > 0 ||
                      batsman.balls > 0 ||
                      batsman.isOut ||
                      batsman.retired ||
                      isActive;

                    if (!hasBatted) return null;

                    return (
                      <tr
                        key={i}
                        className={`border-b border-slate-800/50 text-sm font-medium ${
                          isActive ? "bg-green-500/5 text-white" : "text-slate-300"
                        }`}
                      >
                        <td className="py-3.5 font-bold flex items-center gap-1 text-white">
                          {batsman.name}
                          {innings.activeStriker === batsman.name && <span className="text-[10px] bg-green-500/20 border border-green-500/30 text-green-400 px-1.5 py-0.5 rounded font-bold">Striker</span>}
                          {innings.activeNonStriker === batsman.name && <span className="text-[10px] bg-slate-800 border border-slate-700 text-slate-400 px-1.5 py-0.5 rounded font-bold">Non-Striker</span>}
                        </td>
                        <td className="py-3.5 text-xs font-semibold text-slate-400 capitalize">
                          {batsman.isOut ? (
                            <span className="text-red-400">{batsman.howOut}</span>
                          ) : batsman.retired ? (
                            <span className="text-yellow-400">retired hurt</span>
                          ) : (
                            <span className="text-green-400 font-bold">not out</span>
                          )}
                        </td>
                        <td className="py-3.5 text-center font-extrabold text-white score-font">{batsman.runs}</td>
                        <td className="py-3.5 text-center score-font text-slate-400">{batsman.balls}</td>
                        <td className="py-3.5 text-center score-font text-slate-400">{batsman.fours}</td>
                        <td className="py-3.5 text-center score-font text-slate-400">{batsman.sixes}</td>
                        <td className="py-3.5 text-center score-font text-blue-400 font-bold">
                          {getStrikeRate(batsman.runs, batsman.balls)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Extras, Total, and Overs summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-800/80">
              <div className="space-y-1.5 text-xs font-semibold text-slate-400">
                <span className="font-bold text-slate-300 block mb-1 uppercase tracking-wide">Extras Details</span>
                <p>
                  Wides: <strong className="text-white score-font">{innings.extras.wides}</strong> • No Balls:{" "}
                  <strong className="text-white score-font">{innings.extras.noBalls}</strong>
                </p>
                <p>
                  Byes: <strong className="text-white score-font">{innings.extras.byes}</strong> • Leg Byes:{" "}
                  <strong className="text-white score-font">{innings.extras.legByes}</strong>
                </p>
              </div>

              <div className="flex flex-col md:items-end justify-center">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">TOTAL</span>
                  <span className="text-3xl font-extrabold text-white score-font">
                    {innings.runs}/{innings.wickets}
                  </span>
                  <span className="text-xs text-slate-400 font-semibold">
                    ({formatOvers(innings.balls)} Ov)
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1 italic leading-relaxed">
                  Run Rate: {(innings.balls > 0 ? (innings.runs / innings.balls) * 6 : 0).toFixed(2)} RPO
                </p>
              </div>
            </div>
          </div>

          {/* Bowling Scorecard */}
          <div className="glass-panel rounded-2xl p-5 md:p-6 overflow-hidden">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5 mb-4">
              <Target className="w-4 h-4 text-blue-400" /> Bowling Scorecard - {selectedInnings === 1 ? (match.config.tossDecision === "bat" ? match.teamB.name : match.teamA.name) : (match.config.tossDecision === "bat" ? match.teamA.name : match.teamB.name)}
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[600px]">
                <thead>
                  <tr className="border-b border-slate-800 text-xs font-bold text-slate-500 uppercase tracking-wider">
                    <th className="py-2.5">Bowler</th>
                    <th className="py-2.5 text-center">Overs</th>
                    <th className="py-2.5 text-center">Runs</th>
                    <th className="py-2.5 text-center">Wickets</th>
                    <th className="py-2.5 text-center">Maidens</th>
                    <th className="py-2.5 text-center">Economy</th>
                  </tr>
                </thead>
                <tbody>
                  {innings.bowlers.map((bowler, i) => {
                    const isActive = innings.activeBowler === bowler.name;

                    return (
                      <tr
                        key={i}
                        className={`border-b border-slate-800/50 text-sm font-medium ${
                          isActive ? "bg-blue-500/5 text-white" : "text-slate-300"
                        }`}
                      >
                        <td className="py-3.5 font-bold flex items-center gap-1 text-white">
                          {bowler.name}
                          {isActive && <span className="text-[10px] bg-blue-500/20 border border-blue-500/30 text-blue-400 px-1.5 py-0.5 rounded font-bold">Active</span>}
                        </td>
                        <td className="py-3.5 text-center score-font text-slate-300">{formatOvers(bowler.balls)}</td>
                        <td className="py-3.5 text-center score-font text-white">{bowler.runs}</td>
                        <td className="py-3.5 text-center score-font text-red-400 font-extrabold">{bowler.wickets}</td>
                        <td className="py-3.5 text-center score-font text-slate-400">{bowler.maidens}</td>
                        <td className="py-3.5 text-center score-font text-yellow-400 font-bold">
                          {getEconomy(bowler.runs, bowler.balls)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Partnerships and Fall of Wickets Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Partnerships */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Users className="w-4 h-4 text-slate-400" /> Partnerships Record
              </h3>
              
              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                {innings.partnerships.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No partnerships recorded yet.</p>
                ) : (
                  innings.partnerships.map((p, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-lg border flex justify-between items-center text-sm font-medium ${
                        p.active
                          ? "border-green-500/30 bg-green-500/5 text-white"
                          : "border-slate-800 bg-slate-950/20 text-slate-300"
                      }`}
                    >
                      <div className="truncate pr-4">
                        <p className="font-bold text-white text-xs truncate">
                          {p.striker} & {p.nonStriker}
                        </p>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          {p.balls} balls faced
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-sm font-extrabold text-blue-400 score-font block">
                          {p.runs}
                        </span>
                        {p.active && (
                          <span className="text-[9px] px-1 py-0.2 rounded bg-green-500/20 text-green-400 border border-green-500/30 font-bold">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Fall of Wickets */}
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
                <Target className="w-4 h-4 text-red-500" /> Fall of Wickets
              </h3>

              <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                {innings.fallOfWickets.length === 0 ? (
                  <p className="text-xs text-slate-500 italic">No wickets fallen yet.</p>
                ) : (
                  innings.fallOfWickets.map((fow, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-lg border border-slate-800 bg-slate-950/20 flex justify-between items-center text-xs font-semibold text-slate-300"
                    >
                      <div>
                        <span className="text-red-400 font-bold text-sm block">Wkt {fow.wicketNum}</span>
                        <span className="font-bold text-white block mt-0.5">{fow.batsmanName}</span>
                      </div>
                      <div className="text-right font-medium text-slate-400">
                        <p className="text-sm font-extrabold text-white score-font">{fow.runs} Runs</p>
                        <p className="text-[10px] mt-0.5">Over: {fow.oversNum}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-8 text-center text-slate-500 italic">
          Innings data is not available yet. Complete the first innings to view detailed scorecards!
        </div>
      )}
    </div>
  );
};
