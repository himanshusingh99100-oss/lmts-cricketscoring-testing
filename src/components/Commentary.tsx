"use client";

import React from "react";
import { useMatch } from "../context/MatchContext";
import { MessageSquare, Flame } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export const Commentary: React.FC = () => {
  const { match } = useMatch();
  if (!match) return null;

  const innings = match.currentInnings === 1 ? match.innings1 : match.innings2!;
  const commentaryList = innings.commentary || [];

  return (
    <div className="glass-panel rounded-2xl p-5 md:p-6 space-y-4">
      <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-3 flex items-center gap-1.5 mb-2">
        <MessageSquare className="w-4 h-4 text-green-400" /> Live Commentary Log
      </h3>

      <div className="relative max-h-[400px] overflow-y-auto pr-2 space-y-3">
        {/* Timeline Line */}
        <div className="absolute left-9 top-2 bottom-2 w-0.5 bg-slate-800" />

        <AnimatePresence initial={false}>
          {commentaryList.length === 0 ? (
            <div className="text-center py-12 text-slate-500 italic text-xs">
              Waiting for the first ball to be bowled...
            </div>
          ) : (
            commentaryList.map((comm) => {
              let ballDotColor = "bg-slate-800 border-slate-700 text-slate-400";
              let cardBg = "bg-slate-950/20 border-slate-900";
              let textColor = "text-slate-300";

              if (comm.isWicket) {
                ballDotColor = "bg-red-600 border-red-500 text-white font-bold animate-pulse";
                cardBg = "bg-red-950/15 border-red-900/30 text-red-200";
                textColor = "text-red-200 font-medium";
              } else if (comm.isBoundary) {
                ballDotColor = "bg-green-600 border-green-500 text-white font-bold shadow-[0_0_10px_rgba(34,197,94,0.3)]";
                cardBg = "bg-green-950/10 border-green-900/20";
                textColor = "text-white font-semibold";
              }

              return (
                <motion.div
                  key={comm.id}
                  initial={{ opacity: 0, y: -20, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-start gap-4"
                >
                  {/* Over Number Indicator */}
                  <span
                    className={`w-[52px] h-8 rounded-lg flex items-center justify-center text-xs font-bold score-font border flex-shrink-0 z-15 ${ballDotColor}`}
                  >
                    {comm.overBallNum}
                  </span>

                  {/* Commentary Card */}
                  <div
                    className={`flex-1 p-3.5 rounded-xl border leading-relaxed text-sm ${cardBg}`}
                  >
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                        {comm.striker && comm.bowler ? `${comm.bowler} to ${comm.striker}` : "Match Event"}
                      </p>
                      {comm.runs > 0 && !comm.isWicket && (
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded flex items-center gap-0.5 ${
                          comm.runs >= 4 ? "bg-green-500/20 text-green-400 border border-green-500/30" : "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                        }`}>
                          {comm.runs >= 4 && <Flame className="w-3 h-3" />}
                          {comm.runs} Run{comm.runs > 1 ? "s" : ""}
                        </span>
                      )}
                      {comm.isWicket && (
                        <span className="text-[9px] font-black px-1.5 py-0.5 rounded bg-red-500/20 text-red-400 border border-red-500/30 uppercase tracking-wider">
                          Wicket
                        </span>
                      )}
                    </div>
                    <p className={textColor}>{comm.text}</p>
                  </div>
                </motion.div>
              );
            })
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
