"use client";

import React from "react";
import { useMatch, formatOvers } from "../context/MatchContext";
import { Award, Zap, Users, Compass } from "lucide-react";

export const Scoreboard: React.FC = () => {
  const { match } = useMatch();
  if (!match || match.status !== "live") return null;

  const isInnings2 = match.currentInnings === 2;
  const innings = isInnings2 ? match.innings2! : match.innings1;
  const oppositeInnings = isInnings2 ? match.innings1 : null;

  const battingTeamName = match.battingTeam === "Team A" ? match.teamA.name : match.teamB.name;
  const bowlingTeamName = match.battingTeam === "Team A" ? match.teamB.name : match.teamA.name;

  const runs = innings.runs;
  const wickets = innings.wickets;
  const balls = innings.balls;
  const oversFormatted = formatOvers(balls);

  // Run rate calculation
  const crr = balls > 0 ? ((runs / balls) * 6).toFixed(2) : "0.00";

  // Target and RRR for 2nd innings
  const target = innings.target;
  let rrr = "0.00";
  let runsNeeded = 0;
  let ballsRemaining = 0;

  if (isInnings2 && target) {
    runsNeeded = target - runs;
    const totalOvers = match.config.overs;
    ballsRemaining = Math.max(0, totalOvers * 6 - balls);
    rrr = ballsRemaining > 0 ? ((runsNeeded / ballsRemaining) * 6).toFixed(2) : "0.00";
  }

  // Active Batsmen stats
  const striker = innings.batsmen.find((b) => b.name === innings.activeStriker);
  const nonStriker = innings.batsmen.find((b) => b.name === innings.activeNonStriker);

  // Active Bowler stats
  const bowler = innings.bowlers.find((b) => b.name === innings.activeBowler);

  // Active Partnership
  const activePartnership = innings.partnerships.find((p) => p.active);

  // Calculate strike rates
  const getSR = (r: number, b: number) => (b > 0 ? ((r / b) * 100).toFixed(1) : "0.0");
  
  // Calculate bowler economy
  const getEcon = (r: number, b: number) => (b > 0 ? ((r / b) * 6).toFixed(2) : "0.00");

  return (
    <div className="w-full space-y-6">
      {/* Broadcast Header (Live Status & Scorecard Summary) */}
      <div className="glass-panel rounded-2xl p-6 relative overflow-hidden">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/5 rounded-full blur-3xl -z-10" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-blue-500/5 rounded-full blur-3xl -z-10" />

        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800 pb-4 mb-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-2.5 w-2.5 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <span className="text-xs font-semibold tracking-wider text-green-400 uppercase">Live Broadcast</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2 mt-1 score-font">
              {match.config.name}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1.5">
              <span>📍 {match.config.location}</span>
              <span>•</span>
              <span>📅 {match.config.date}</span>
              <span>•</span>
              <span>🏏 {match.config.ballType.toUpperCase()} BALL</span>
            </p>
          </div>

          <div className="text-right">
            <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase">Innings {match.currentInnings}</p>
            <p className="text-sm font-bold text-slate-300 mt-1">
              {battingTeamName} batting first
            </p>
            {isInnings2 && oppositeInnings && (
              <p className="text-xs text-slate-400 mt-0.5">
                {bowlingTeamName} score: {oppositeInnings.runs}/{oppositeInnings.wickets} ({formatOvers(oppositeInnings.balls)} ov)
              </p>
            )}
          </div>
        </div>

        {/* Main Live Score Display */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Big Score Numbers */}
          <div className="md:col-span-2 flex flex-wrap items-baseline gap-x-6 gap-y-2">
            <div className="flex items-baseline">
              <span className="text-6xl md:text-7xl font-extrabold text-white tracking-tight score-font">
                {runs}
              </span>
              <span className="text-4xl md:text-5xl font-semibold text-slate-400 mx-2">/</span>
              <span className="text-5xl md:text-6xl font-bold text-red-500 score-font">
                {wickets}
              </span>
            </div>

            <div className="flex flex-col">
              <div className="flex items-baseline gap-1.5">
                <span className="text-2xl md:text-3xl font-semibold text-slate-300 score-font">
                  {oversFormatted}
                </span>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-widest">Overs</span>
              </div>
              <p className="text-xs font-medium text-slate-400">
                Limit: {match.config.overs} overs
              </p>
            </div>

            {/* Run Rate Indicators */}
            <div className="flex gap-4 ml-0 md:ml-4 bg-slate-950/40 px-4 py-2 rounded-xl border border-slate-800">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">CRR</p>
                <p className="text-sm font-extrabold text-blue-400 score-font">{crr}</p>
              </div>
              {isInnings2 && target && (
                <>
                  <div className="w-px bg-slate-800 self-stretch" />
                  <div>
                    <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">RRR</p>
                    <p className="text-sm font-extrabold text-green-400 score-font">{rrr}</p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Match Status Card */}
          <div className="flex flex-col justify-center bg-slate-950/50 p-4 rounded-xl border border-slate-800/80">
            {isInnings2 && target ? (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Target chasing</p>
                <p className="text-2xl font-black text-green-400 score-font mt-0.5">{target}</p>
                <p className="text-xs font-semibold text-slate-300 mt-2 leading-relaxed">
                  {battingTeamName} need <span className="text-yellow-400 font-bold">{runsNeeded}</span> runs in{" "}
                  <span className="text-blue-400 font-bold">{ballsRemaining}</span> balls.
                </p>
              </div>
            ) : (
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Toss Info</p>
                <p className="text-xs font-medium text-slate-300 mt-1 leading-relaxed">{match.tossMsg}</p>
                <p className="text-xs font-semibold text-blue-400 mt-2 flex items-center gap-1">
                  <Zap className="w-3.5 h-3.5 pulse-live" /> 1st Innings in Progress
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Current Partnership & Over balls log */}
        <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 mt-6 pt-4 border-t border-slate-800/60">
          <div className="flex items-center gap-3">
            <Users className="w-4 h-4 text-slate-400" />
            {activePartnership ? (
              <span className="text-xs text-slate-300 font-medium">
                Partnership: <strong className="text-white text-sm score-font">{activePartnership.runs}</strong> runs ({activePartnership.balls} balls)
              </span>
            ) : (
              <span className="text-xs text-slate-400 font-medium italic">No active partnership. Substitute batsman to start.</span>
            )}
          </div>

          {/* Balls bowled in this over */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider mr-2">This Over:</span>
            <div className="flex gap-1.5 overflow-x-auto py-1">
              {innings.thisOver.length === 0 ? (
                <span className="text-xs text-slate-500 italic">Waiting for first ball...</span>
              ) : (
                innings.thisOver.map((ball, i) => {
                  let text = `${ball.runs}`;
                  let bg = "bg-slate-900 border-slate-800 text-slate-300";
                  
                  if (ball.ballType === "wide") {
                    text = `${ball.runs + 1}Wd`;
                    bg = "bg-blue-900/40 border-blue-800/40 text-blue-300";
                  } else if (ball.ballType === "noBall") {
                    text = `${ball.runs + 1}Nb`;
                    bg = "bg-yellow-900/30 border-yellow-800/40 text-yellow-300";
                  } else if (ball.wicket) {
                    text = "W";
                    bg = "bg-red-600 border-red-500 text-white font-black animate-pulse";
                  } else if (ball.runs === 4) {
                    text = "4";
                    bg = "bg-green-600/30 border-green-500/30 text-green-400 font-bold";
                  } else if (ball.runs === 6) {
                    text = "6";
                    bg = "bg-green-600 border-green-500 text-white font-extrabold shadow-[0_0_10px_rgba(34,197,94,0.3)]";
                  } else if (ball.runs === 0 && ball.ballType === "normal") {
                    text = "•";
                    bg = "bg-slate-950/80 border-slate-900 text-slate-500";
                  } else if (ball.ballType === "bye" || ball.ballType === "legBye") {
                    text = `${ball.extraRuns}${ball.ballType === "bye" ? "B" : "LB"}`;
                    bg = "bg-slate-800/60 border-slate-700/60 text-slate-300";
                  }

                  return (
                    <span
                      key={i}
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] border font-bold flex-shrink-0 ${bg}`}
                    >
                      {text}
                    </span>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Active Batsmen & Bowler Detail Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Batsmen Section */}
        <div className="md:col-span-2 glass-panel rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5 text-blue-400" /> Active Batsmen
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Striker */}
            {striker ? (
              <div className="p-3.5 rounded-xl bg-slate-950/40 border border-green-500/20 relative">
                <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22C55E]" title="On Strike" />
                <p className="font-bold text-white tracking-wide truncate pr-4 text-sm">{striker.name}🏏</p>
                <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">RUNS</span>
                    <span className="text-base font-extrabold text-white score-font">{striker.runs}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">BALLS</span>
                    <span className="text-base font-semibold text-slate-300 score-font">{striker.balls}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">4s/6s</span>
                    <span className="text-xs font-semibold text-slate-400 mt-1 block">
                      {striker.fours}/{striker.sixes}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">SR</span>
                    <span className="text-xs font-bold text-blue-400 score-font mt-1 block">
                      {getSR(striker.runs, striker.balls)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/10 flex items-center justify-center h-[98px]">
                <span className="text-xs text-slate-500 italic">No striker selected. Substitue player.</span>
              </div>
            )}

            {/* Non-Striker */}
            {nonStriker ? (
              <div className="p-3.5 rounded-xl bg-slate-950/20 border border-slate-800/80">
                <p className="font-bold text-slate-300 tracking-wide truncate text-sm">{nonStriker.name}</p>
                <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">RUNS</span>
                    <span className="text-base font-extrabold text-white score-font">{nonStriker.runs}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">BALLS</span>
                    <span className="text-base font-semibold text-slate-300 score-font">{nonStriker.balls}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">4s/6s</span>
                    <span className="text-xs font-semibold text-slate-400 mt-1 block">
                      {nonStriker.fours}/{nonStriker.sixes}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">SR</span>
                    <span className="text-xs font-bold text-blue-400 score-font mt-1 block">
                      {getSR(nonStriker.runs, nonStriker.balls)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/10 flex items-center justify-center h-[98px]">
                <span className="text-xs text-slate-500 italic">No non-striker selected. Substitute player.</span>
              </div>
            )}
          </div>
        </div>

        {/* Bowler Section */}
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest border-b border-slate-800 pb-2 flex items-center gap-1.5">
            <Compass className="w-3.5 h-3.5 text-blue-400" /> Active Bowler
          </h2>

          {bowler ? (
            <div className="p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/80">
              <p className="font-bold text-white tracking-wide truncate text-sm">{bowler.name} ⚾</p>
              <div className="grid grid-cols-4 gap-2 mt-3 text-center">
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">OVERS</span>
                  <span className="text-base font-extrabold text-white score-font">{formatOvers(bowler.balls)}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">RUNS</span>
                  <span className="text-base font-semibold text-slate-300 score-font">{bowler.runs}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">WKTS</span>
                  <span className="text-base font-extrabold text-red-500 score-font">{bowler.wickets}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 font-bold block">ECON</span>
                  <span className="text-xs font-bold text-yellow-400 score-font mt-1 block">
                    {getEcon(bowler.runs, bowler.balls)}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl border border-dashed border-slate-800 bg-slate-950/10 flex items-center justify-center h-[98px]">
              <span className="text-xs text-slate-500 italic">Select new bowler to start over.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
