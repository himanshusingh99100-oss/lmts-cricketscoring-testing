"use client";

import React, { useState } from "react";
import { useMatch, formatOvers } from "../context/MatchContext";
import { BarChart3, TrendingUp, Users, Calendar } from "lucide-react";

export const SVGCharts: React.FC = () => {
  const { match } = useMatch();
  const [chartType, setChartType] = useState<"manhattan" | "worm" | "partnership">("manhattan");

  if (!match) return <div className="text-center py-12 text-slate-500 italic">No active match found.</div>;

  const totalOvers = match.config.overs;
  const innings1 = match.innings1;
  const innings2 = match.innings2;

  // 1. Calculate Manhattan Data (Runs per over)
  const getManhattanData = (ballDetails: any[]) => {
    const oversData = Array.from({ length: totalOvers }, (_, i) => ({
      over: i + 1,
      runs: 0,
      wickets: 0,
    }));

    let currentOverSum = 0;
    let currentOverWkts = 0;
    let ballCount = 0;

    ballDetails.forEach((ball) => {
      let isLegal = ball.ballType === "normal" || ball.ballType === "bye" || ball.ballType === "legBye";
      let runs = ball.runs + ball.extraRuns;
      if (ball.ballType === "wide" || ball.ballType === "noBall") {
        runs = 1 + ball.runs + ball.extraRuns;
      }

      currentOverSum += runs;
      if (ball.wicket && ball.wicket.type !== "retired") {
        currentOverWkts += 1;
      }

      if (isLegal) {
        ballCount += 1;
        if (ballCount % 6 === 0) {
          const overIdx = Math.floor(ballCount / 6) - 1;
          if (overIdx < totalOvers) {
            oversData[overIdx].runs = currentOverSum;
            oversData[overIdx].wickets = currentOverWkts;
          }
          currentOverSum = 0;
          currentOverWkts = 0;
        }
      }
    });

    // If there is an incomplete over at the end
    if (ballCount % 6 > 0) {
      const overIdx = Math.floor(ballCount / 6);
      if (overIdx < totalOvers) {
        oversData[overIdx].runs = currentOverSum;
        oversData[overIdx].wickets = currentOverWkts;
      }
    }

    return oversData;
  };

  const inn1Manhattan = getManhattanData(innings1.ballDetails);
  const inn2Manhattan = innings2 ? getManhattanData(innings2.ballDetails) : [];

  // Calculate Max Runs for Y scaling in Manhattan
  const allOversData = [...inn1Manhattan, ...inn2Manhattan];
  const maxOverRuns = Math.max(...allOversData.map((d) => d.runs), 6); // default min height

  // 2. Calculate Worm Data (Cumulative runs comparison)
  const getWormData = (ballDetails: any[]) => {
    const points: { x: number; y: number; wicket: boolean; overLabel: string }[] = [{ x: 0, y: 0, wicket: false, overLabel: "0.0" }];
    let cumulativeRuns = 0;
    let ballCount = 0;

    ballDetails.forEach((ball) => {
      let isLegal = ball.ballType === "normal" || ball.ballType === "bye" || ball.ballType === "legBye";
      let runs = ball.runs + ball.extraRuns;
      if (ball.ballType === "wide" || ball.ballType === "noBall") {
        runs = 1 + ball.runs + ball.extraRuns;
      }

      cumulativeRuns += runs;
      let hasWicket = !!ball.wicket && ball.wicket.type !== "retired";

      if (isLegal) {
        ballCount += 1;
        const totalBallsPossible = totalOvers * 6;
        const x = (ballCount / totalBallsPossible) * 100; // percent of x-axis
        points.push({
          x,
          y: cumulativeRuns,
          wicket: hasWicket,
          overLabel: formatOvers(ballCount),
        });
      } else if (hasWicket) {
        // wide/no-ball wicket
        const totalBallsPossible = totalOvers * 6;
        const x = (ballCount / totalBallsPossible) * 100;
        points.push({
          x,
          y: cumulativeRuns,
          wicket: true,
          overLabel: formatOvers(ballCount),
        });
      }
    });

    return points;
  };

  const inn1Worm = getWormData(innings1.ballDetails);
  const inn2Worm = innings2 ? getWormData(innings2.ballDetails) : [];

  const maxTotalRuns = Math.max(innings1.runs, innings2?.runs || 0, 20); // min scaling

  return (
    <div className="w-full space-y-6">
      {/* Chart Selector Tabs */}
      <div className="flex gap-2 bg-slate-950/40 p-1.5 rounded-xl border border-slate-800">
        <button
          onClick={() => setChartType("manhattan")}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            chartType === "manhattan"
              ? "bg-blue-600 text-white shadow-lg"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" /> Manhattan Chart
        </button>
        <button
          onClick={() => setChartType("worm")}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            chartType === "worm"
              ? "bg-blue-600 text-white shadow-lg"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" /> Worm Graph
        </button>
        <button
          onClick={() => setChartType("partnership")}
          className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            chartType === "partnership"
              ? "bg-blue-600 text-white shadow-lg"
              : "text-slate-400 hover:text-white"
          }`}
        >
          <Users className="w-3.5 h-3.5" /> Partnerships
        </button>
      </div>

      {/* MANHATTAN CHART */}
      {chartType === "manhattan" && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
            <BarChart3 className="w-4 h-4 text-blue-400" /> Runs Per Over (Manhattan)
          </h3>

          <div className="h-64 w-full relative border-l border-b border-slate-800 pb-6 pl-4 flex items-end justify-between">
            {/* Y Axis Grid Lines */}
            <div className="absolute left-0 bottom-6 right-0 border-t border-slate-900 border-dashed" style={{ bottom: "25%" }} />
            <div className="absolute left-0 bottom-6 right-0 border-t border-slate-900 border-dashed" style={{ bottom: "50%" }} />
            <div className="absolute left-0 bottom-6 right-0 border-t border-slate-900 border-dashed" style={{ bottom: "75%" }} />
            
            {/* Bars */}
            {inn1Manhattan.map((d, i) => {
              const inn2Value = inn2Manhattan[i];
              const inn1Height = (d.runs / maxOverRuns) * 80; // scale to 80% max height
              const inn2Height = inn2Value ? (inn2Value.runs / maxOverRuns) * 80 : 0;

              return (
                <div key={i} className="flex-1 flex flex-col items-center group relative h-full justify-end px-1 sm:px-2">
                  {/* Tooltip */}
                  <div className="absolute bottom-full mb-2 bg-slate-900 text-[10px] px-2 py-1 rounded border border-slate-800 hidden group-hover:block z-30 pointer-events-none text-center">
                    <p className="font-bold text-blue-400">Inn 1: {d.runs} runs {d.wickets > 0 && `(${d.wickets}w)`}</p>
                    {inn2Value && <p className="font-bold text-green-400">Inn 2: {inn2Value.runs} runs {inn2Value.wickets > 0 && `(${inn2Value.wickets}w)`}</p>}
                  </div>

                  {/* Wickets Red Dots indicator */}
                  <div className="flex gap-1 justify-center mb-1">
                    {Array.from({ length: d.wickets }).map((_, wIdx) => (
                      <span key={wIdx} className="w-1.5 h-1.5 rounded-full bg-red-500 block shadow-[0_0_5px_#EF4444]" />
                    ))}
                  </div>

                  {/* Over Bar side-by-side or stacked */}
                  <div className="flex items-end justify-center w-full gap-0.5 sm:gap-1.5">
                    {/* Innings 1 Bar */}
                    <div
                      className="w-3 sm:w-5 bg-blue-500/80 hover:bg-blue-400 rounded-t border-t border-blue-400/30 transition-all duration-300"
                      style={{ height: `${inn1Height}%` }}
                    />
                    {/* Innings 2 Bar */}
                    {inn2Value && (
                      <div
                        className="w-3 sm:w-5 bg-green-500/80 hover:bg-green-400 rounded-t border-t border-green-400/30 transition-all duration-300"
                        style={{ height: `${inn2Height}%` }}
                      />
                    )}
                  </div>

                  {/* X Axis Label */}
                  <span className="absolute top-full mt-2 text-[10px] font-bold text-slate-500">Over {d.over}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* WORM GRAPH (SVG Line Chart) */}
      {chartType === "worm" && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
            <TrendingUp className="w-4 h-4 text-green-400" /> Cumulative Run Chase (Worm Graph)
          </h3>

          <div className="w-full h-64 bg-slate-950/20 border border-slate-800 rounded-xl relative p-4">
            <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" preserveAspectRatio="none">
              {/* Grid Lines */}
              <line x1="0" y1="25" x2="100" y2="25" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="2" />
              <line x1="0" y1="50" x2="100" y2="50" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="2" />
              <line x1="0" y1="75" x2="100" y2="75" stroke="rgba(255,255,255,0.03)" strokeWidth="0.5" strokeDasharray="2" />

              {/* Innings 1 Path */}
              {inn1Worm.length > 1 && (
                <>
                  <path
                    d={inn1Worm
                      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${100 - (p.y / maxTotalRuns) * 90}`)
                      .join(" ")}
                    fill="none"
                    stroke="#3B82F6"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Wicket Markers */}
                  {inn1Worm
                    .filter((p) => p.wicket)
                    .map((p, idx) => (
                      <circle
                        key={idx}
                        cx={p.x}
                        cy={100 - (p.y / maxTotalRuns) * 90}
                        r="1.2"
                        fill="#EF4444"
                        stroke="#0B0F19"
                        strokeWidth="0.3"
                      />
                    ))}
                </>
              )}

              {/* Innings 2 Path */}
              {inn2Worm.length > 1 && (
                <>
                  <path
                    d={inn2Worm
                      .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${100 - (p.y / maxTotalRuns) * 90}`)
                      .join(" ")}
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  {/* Wicket Markers */}
                  {inn2Worm
                    .filter((p) => p.wicket)
                    .map((p, idx) => (
                      <circle
                        key={idx}
                        cx={p.x}
                        cy={100 - (p.y / maxTotalRuns) * 90}
                        r="1.2"
                        fill="#EF4444"
                        stroke="#0B0F19"
                        strokeWidth="0.3"
                      />
                    ))}
                </>
              )}
            </svg>

            {/* Labels overlay */}
            <div className="absolute top-2 right-4 flex gap-4 text-[10px] font-bold">
              <span className="flex items-center gap-1 text-blue-400">
                <span className="w-3 h-0.5 bg-blue-500 inline-block" /> Innings 1 ({innings1.runs}/{innings1.wickets})
              </span>
              {innings2 && (
                <span className="flex items-center gap-1 text-green-400">
                  <span className="w-3 h-0.5 bg-green-500 inline-block" /> Innings 2 ({innings2.runs}/{innings2.wickets})
                </span>
              )}
            </div>

            {/* Axes Labels */}
            <div className="absolute bottom-1 left-2 text-[8px] font-bold text-slate-500">START</div>
            <div className="absolute bottom-1 right-2 text-[8px] font-bold text-slate-500">END OF MATCH</div>
          </div>
        </div>
      )}

      {/* PARTNERSHIP PROGRESS */}
      {chartType === "partnership" && (
        <div className="glass-panel rounded-2xl p-6">
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-blue-400" /> Partnerships Overview
          </h3>

          <div className="space-y-4">
            {innings1.partnerships.map((p, idx) => {
              const maxRunsVal = Math.max(
                ...innings1.partnerships.map((x) => x.runs),
                ...(innings2?.partnerships.map((x) => x.runs) || []),
                10
              );
              const percent = (p.runs / maxRunsVal) * 100;

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span className="truncate pr-4">{p.striker} & {p.nonStriker}</span>
                    <span className="score-font text-blue-400">{p.runs} runs ({p.balls}b)</span>
                  </div>
                  <div className="w-full bg-slate-950/50 h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-blue-600 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}

            {innings2 && innings2.partnerships.map((p, idx) => {
              const maxRunsVal = Math.max(
                ...innings1.partnerships.map((x) => x.runs),
                ...(innings2?.partnerships.map((x) => x.runs) || []),
                10
              );
              const percent = (p.runs / maxRunsVal) * 100;

              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold text-slate-300">
                    <span className="truncate pr-4">{p.striker} & {p.nonStriker} <span className="text-[10px] text-green-500 font-bold">(Inn 2)</span></span>
                    <span className="score-font text-green-400">{p.runs} runs ({p.balls}b)</span>
                  </div>
                  <div className="w-full bg-slate-950/50 h-2.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-green-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
