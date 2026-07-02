"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

// Types
export interface MatchConfig {
  name: string;
  location: string;
  overs: number;
  ballType: "tennis" | "leather" | "heavy-tennis" | "tape-ball";
  date: string;
  tossWinner: "Team A" | "Team B";
  tossDecision: "bat" | "bowl";
}

export interface Player {
  name: string;
  isCaptain: boolean;
  isViceCaptain: boolean;
}

export interface Team {
  name: string;
  players: Player[];
  logo?: string;
}

export interface BatsmanStats {
  name: string;
  runs: number;
  balls: number;
  fours: number;
  sixes: number;
  isOut: boolean;
  howOut: string;
  retired: boolean;
}

export interface BowlerStats {
  name: string;
  balls: number; // legal balls
  runs: number;
  wickets: number;
  maidens: number;
}

export interface Extras {
  wides: number;
  noBalls: number;
  byes: number;
  legByes: number;
}

export interface CommentaryItem {
  id: string;
  overBallNum: string; // e.g. "2.4"
  runs: number;
  isBoundary: boolean;
  isWicket: boolean;
  text: string;
  striker: string;
  bowler: string;
}

export interface BallDetail {
  striker: string;
  bowler: string;
  runs: number; // runs scored off bat
  extraRuns: number; // runs from extras
  ballType: "normal" | "wide" | "noBall" | "bye" | "legBye";
  wicket?: {
    type: "bowled" | "caught" | "lbw" | "runout" | "stumped" | "hitwicket" | "retired";
    playerOut: string;
    helper?: string; // catcher, fielder for runout
  };
  wagonAngle?: number; // 0-360 angle for wagon wheel
}

export interface InningsState {
  runs: number;
  wickets: number;
  balls: number; // total legal balls
  extras: Extras;
  batsmen: BatsmanStats[];
  bowlers: BowlerStats[];
  commentary: CommentaryItem[];
  partnerships: {
    striker: string;
    nonStriker: string;
    runs: number;
    balls: number;
    active: boolean;
  }[];
  fallOfWickets: {
    wicketNum: number;
    runs: number;
    oversNum: string;
    batsmanName: string;
  }[];
  activeStriker: string;
  activeNonStriker: string;
  activeBowler: string;
  thisOver: BallDetail[];
  ballDetails: BallDetail[];
  target?: number;
}

export interface MatchState {
  id: string;
  config: MatchConfig;
  teamA: Team;
  teamB: Team;
  currentInnings: 1 | 2;
  battingTeam: "Team A" | "Team B";
  bowlingTeam: "Team A" | "Team B";
  status: "setup" | "live" | "completed";
  innings1: InningsState;
  innings2: InningsState | null;
  winner: string | null;
  winMargin: string | null;
  tossMsg: string;
  dateCreated: string;
}

interface MatchContextType {
  match: MatchState | null;
  history: MatchState[];
  startMatch: (config: MatchConfig, teamA: Team, teamB: Team) => void;
  recordBall: (ball: Omit<BallDetail, "striker" | "bowler">) => void;
  undoBall: () => void;
  changeStriker: () => void;
  retireBatsman: (batsmanName: string) => void;
  substituteBatsman: (outName: string, inName: string) => void;
  selectNewBowler: (bowlerName: string) => void;
  endMatchManually: (winnerTeam: string, margin: string) => void;
  resetMatch: () => void;
  importMatchData: (data: string) => boolean;
  deleteCompletedMatch: (matchId: string) => void;
  completedMatches: MatchState[];
}

const MatchContext = createContext<MatchContextType | undefined>(undefined);

// Helper to format overs: balls to "Overs.Balls"
export const formatOvers = (balls: number) => {
  const overs = Math.floor(balls / 6);
  const remaining = balls % 6;
  return `${overs}.${remaining}`;
};

// Auto commentary generator
const generateCommentaryText = (
  striker: string,
  bowler: string,
  runs: number,
  ballType: BallDetail["ballType"],
  wicket?: BallDetail["wicket"]
): string => {
  if (wicket) {
    const wType = wicket.type;
    const f = wicket.helper ? ` by ${wicket.helper}` : "";
    switch (wType) {
      case "bowled":
        return `OUT! Clean bowled! ${bowler} breaks the stumps. ${striker} has to walk back.`;
      case "caught":
        return `OUT! In the air and caught${f}! ${striker} perishes trying to go big off ${bowler}'s delivery.`;
      case "lbw":
        return `OUT! Plumb! Up goes the finger. ${bowler} traps ${striker} right in front.`;
      case "runout":
        return `OUT! Brilliant fielding! Run out${f}. ${wicket.playerOut} is short of the crease.`;
      case "stumped":
        return `OUT! Lightning fast hands! Stumped${f} b ${bowler}. ${striker} dragged his foot out.`;
      case "hitwicket":
        return `OUT! Hit wicket! ${striker} goes too far back and clips the stumps.`;
      case "retired":
        return `${striker} retires hurt and leaves the field.`;
      default:
        return `WICKET! ${striker} is out.`;
    }
  }

  const totalRuns = runs + (ballType === "wide" || ballType === "noBall" ? 1 : 0);

  if (ballType === "wide") {
    return `Wide ball! ${bowler} strays down the leg side. ${runs > 0 ? `Batsmen run ${runs} extra. ` : ""}1 run added to extras.`;
  }
  if (ballType === "noBall") {
    return `No ball! Overstepped by ${bowler}. Free hit! ${runs > 0 ? `Striker scores ${runs} run(s).` : ""}`;
  }
  if (ballType === "bye") {
    return `${bowler} delivers, batsmen sneak ${runs} bye(s). Good running.`;
  }
  if (ballType === "legBye") {
    return `Deflected off pad, batsmen scramble for ${runs} leg bye(s).`;
  }

  // Normal runs
  switch (runs) {
    case 0:
      const dots = [
        `Good length delivery, defended solidly by ${striker}.`,
        `Dot ball. ${bowler} keeps it tight.`,
        `Beaten! ${striker} swings and misses.`,
        `Excellent yorker! ${striker} squeezes it out.`
      ];
      return dots[Math.floor(Math.random() * dots.length)];
    case 1:
      return `Tucked away to deep square leg for a single by ${striker}.`;
    case 2:
      return `Nicely placed into the gap. ${striker} pushes hard and comes back for a comfortable couple.`;
    case 3:
      return `Superb running! Pushed into the deep cover pocket, they run three.`;
    case 4:
      return `FOUR! Beautifully timed. ${striker} lofts/punches it through the outfield for a boundary. Powerful shot!`;
    case 5:
      return `Overthrows! 5 runs gifted to the batting side. Unfortunate for ${bowler}.`;
    case 6:
      return `SIX! Incredibe hit! ${striker} launches this high over the ropes into the stands. Massive shot!`;
    default:
      return `${striker} scores ${runs} run(s) off ${bowler}.`;
  }
};

const initialInningsState = (battingPlayers: string[], firstBowler: string): InningsState => {
  const batsmen: BatsmanStats[] = battingPlayers.map((name) => ({
    name,
    runs: 0,
    balls: 0,
    fours: 0,
    sixes: 0,
    isOut: false,
    howOut: "not out",
    retired: false,
  }));

  const activeStriker = battingPlayers[0] || "";
  const activeNonStriker = battingPlayers[1] || "";

  return {
    runs: 0,
    wickets: 0,
    balls: 0,
    extras: { wides: 0, noBalls: 0, byes: 0, legByes: 0 },
    batsmen,
    bowlers: [],
    commentary: [],
    partnerships: [
      { striker: activeStriker, nonStriker: activeNonStriker, runs: 0, balls: 0, active: true },
    ],
    fallOfWickets: [],
    activeStriker,
    activeNonStriker,
    activeBowler: firstBowler,
    thisOver: [],
    ballDetails: [],
  };
};

export const MatchProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [match, setMatch] = useState<MatchState | null>(null);
  const [history, setHistory] = useState<MatchState[]>([]);
  const [completedMatches, setCompletedMatches] = useState<MatchState[]>([]);

  // Load from localStorage
  useEffect(() => {
    const savedMatch = localStorage.getItem("street_cricket_active_match");
    if (savedMatch) {
      try {
        setMatch(JSON.parse(savedMatch));
      } catch (e) {
        console.error("Failed to parse saved active match", e);
      }
    }

    const savedCompleted = localStorage.getItem("street_cricket_completed_matches");
    if (savedCompleted) {
      try {
        setCompletedMatches(JSON.parse(savedCompleted));
      } catch (e) {
        console.error("Failed to parse completed matches", e);
      }
    }

    const savedHistory = localStorage.getItem("street_cricket_match_history");
    if (savedHistory) {
      try {
        setHistory(JSON.parse(savedHistory));
      } catch (e) {
        console.error("Failed to parse history stack", e);
      }
    }
  }, []);

  // Save live state to localStorage
  const saveState = (newMatch: MatchState | null, newHistory: MatchState[]) => {
    setMatch(newMatch);
    setHistory(newHistory);
    if (newMatch) {
      localStorage.setItem("street_cricket_active_match", JSON.stringify(newMatch));
    } else {
      localStorage.removeItem("street_cricket_active_match");
    }
    localStorage.setItem("street_cricket_match_history", JSON.stringify(newHistory));
  };

  // Start new match
  const startMatch = (config: MatchConfig, teamA: Team, teamB: Team) => {
    const tossWinnerName = config.tossWinner === "Team A" ? teamA.name : teamB.name;
    const battingTeamKey =
      (config.tossWinner === "Team A" && config.tossDecision === "bat") ||
      (config.tossWinner === "Team B" && config.tossDecision === "bowl")
        ? "Team A"
        : "Team B";

    const battingTeamName = battingTeamKey === "Team A" ? teamA.name : teamB.name;
    const bowlingTeamName = battingTeamKey === "Team A" ? teamB.name : teamA.name;

    const tossMsg = `${tossWinnerName} won the toss & elected to ${config.tossDecision} first.`;

    const battingPlayers = battingTeamKey === "Team A" ? teamA.players : teamB.players;
    const bowlingPlayers = battingTeamKey === "Team A" ? teamB.players : teamA.players;

    const battingPlayerNames = battingPlayers.map((p) => p.name);
    // Find a default first bowler (not captain necessarily, let's take the last player or empty)
    const firstBowler = bowlingPlayers[bowlingPlayers.length - 1]?.name || "Bowler 1";

    const newMatch: MatchState = {
      id: "match_" + Date.now(),
      config,
      teamA,
      teamB,
      currentInnings: 1,
      battingTeam: battingTeamKey,
      bowlingTeam: battingTeamKey === "Team A" ? "Team B" : "Team A",
      status: "live",
      innings1: initialInningsState(battingPlayerNames, firstBowler),
      innings2: null,
      winner: null,
      winMargin: null,
      tossMsg,
      dateCreated: new Date().toLocaleDateString(),
    };

    saveState(newMatch, []);
  };

  // Record a ball bowled
  const recordBall = (ballData: Omit<BallDetail, "striker" | "bowler">) => {
    if (!match || match.status !== "live") return;

    // Save snapshot to history before modifying state
    const matchSnapshot = JSON.parse(JSON.stringify(match)) as MatchState;
    const newHistory = [...history, matchSnapshot];

    // Deep copy match to apply updates
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    const innings = updatedMatch.currentInnings === 1 ? updatedMatch.innings1 : updatedMatch.innings2!;

    const strikerName = innings.activeStriker;
    const nonStrikerName = innings.activeNonStriker;
    const bowlerName = innings.activeBowler;

    const runs = ballData.runs;
    const extraRuns = ballData.extraRuns;
    const ballType = ballData.ballType;
    const wicket = ballData.wicket;
    const wagonAngle = ballData.wagonAngle;

    const fullBallDetail: BallDetail = {
      striker: strikerName,
      bowler: bowlerName,
      runs,
      extraRuns,
      ballType,
      wicket,
      wagonAngle,
    };

    // 1. Identify or create Bowler in bowler list
    let bowlerStats = innings.bowlers.find((b) => b.name === bowlerName);
    if (!bowlerStats) {
      bowlerStats = { name: bowlerName, balls: 0, runs: 0, wickets: 0, maidens: 0 };
      innings.bowlers.push(bowlerStats);
    }

    // 2. Identify Striker and Non-Striker in batsman list
    let strikerStats = innings.batsmen.find((b) => b.name === strikerName);
    if (!strikerStats) {
      strikerStats = { name: strikerName, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, howOut: "not out", retired: false };
      innings.batsmen.push(strikerStats);
    }

    // 3. Process runs, extras, balls bowled
    let runsAdded = runs;
    let ballBowledCounted = false;

    if (ballType === "normal") {
      strikerStats.runs += runs;
      strikerStats.balls += 1;
      if (runs === 4) strikerStats.fours += 1;
      if (runs === 6) strikerStats.sixes += 1;

      bowlerStats.runs += runs;
      bowlerStats.balls += 1;
      ballBowledCounted = true;
    } else if (ballType === "wide") {
      innings.extras.wides += 1 + extraRuns;
      runsAdded = 1 + extraRuns; // wide counts as 1 run plus any runs completed
      bowlerStats.runs += runsAdded;
      // wides do not count as balls bowled
    } else if (ballType === "noBall") {
      innings.extras.noBalls += 1;
      strikerStats.runs += runs; // runs off no-ball go to batsman
      strikerStats.balls += 1; // no-ball counts as ball faced by batsman
      if (runs === 4) strikerStats.fours += 1;
      if (runs === 6) strikerStats.sixes += 1;

      bowlerStats.runs += 1 + runs + extraRuns; // extra runs on free hit / no-ball go to bowler
      // no-balls do not count as legal ball bowled
    } else if (ballType === "bye") {
      innings.extras.byes += extraRuns;
      strikerStats.balls += 1; // ball faced
      bowlerStats.balls += 1; // legal ball for bowler, but runs do not go to bowler
      ballBowledCounted = true;
      runsAdded = extraRuns;
    } else if (ballType === "legBye") {
      innings.extras.legByes += extraRuns;
      strikerStats.balls += 1; // ball faced
      bowlerStats.balls += 1; // legal ball, runs do not go to bowler
      ballBowledCounted = true;
      runsAdded = extraRuns;
    }

    innings.runs += runsAdded;
    if (ballBowledCounted) {
      innings.balls += 1;
    }

    // 4. Handle Wicket
    if (wicket) {
      innings.wickets += 1;
      
      // Update bowler wickets if it's a bowler's credit wicket
      if (wicket.type !== "runout" && wicket.type !== "retired") {
        bowlerStats.wickets += 1;
      }

      // Format dismissal string
      let dismissalMsg = "";
      const assist = wicket.helper ? ` ${wicket.helper}` : "";
      switch (wicket.type) {
        case "bowled":
          dismissalMsg = `b ${bowlerName}`;
          break;
        case "caught":
          dismissalMsg = `c ${wicket.helper} b ${bowlerName}`;
          break;
        case "lbw":
          dismissalMsg = `lbw b ${bowlerName}`;
          break;
        case "stumped":
          dismissalMsg = `stumped ${wicket.helper} b ${bowlerName}`;
          break;
        case "runout":
          dismissalMsg = `run out (${wicket.helper})`;
          break;
        case "hitwicket":
          dismissalMsg = `hit wicket b ${bowlerName}`;
          break;
        case "retired":
          dismissalMsg = "retired hurt";
          break;
      }

      // Mark the batsman out
      const outBatsman = innings.batsmen.find((b) => b.name === wicket.playerOut);
      if (outBatsman) {
        outBatsman.isOut = true;
        outBatsman.howOut = dismissalMsg;
        if (wicket.type === "retired") {
          outBatsman.retired = true;
          outBatsman.isOut = false; // Retired hurt is not technically out
          innings.wickets -= 1; // Reduce wicket count since retired hurt is not a wicket
        }
      }

      // Record Fall of Wicket (only if not retired hurt)
      if (wicket.type !== "retired") {
        innings.fallOfWickets.push({
          wicketNum: innings.wickets,
          runs: innings.runs,
          oversNum: formatOvers(innings.balls),
          batsmanName: wicket.playerOut,
        });
      }
    }

    // 5. Update active partnership
    const activePartner = innings.partnerships.find((p) => p.active);
    if (activePartner) {
      activePartner.runs += runsAdded;
      if (ballType === "normal" || ballType === "bye" || ballType === "legBye") {
        activePartner.balls += 1;
      }
    }

    // 6. Record ball detail in lists
    innings.thisOver.push(fullBallDetail);
    innings.ballDetails.push(fullBallDetail);

    // 7. Generate Commentary
    const overBallNum = formatOvers(innings.balls);
    const commText = generateCommentaryText(
      strikerName,
      bowlerName,
      runs,
      ballType,
      wicket
    );
    innings.commentary.unshift({
      id: "comm_" + Date.now() + "_" + Math.random().toString(36).substr(2, 5),
      overBallNum,
      runs: runsAdded,
      isBoundary: runs === 4 || runs === 6,
      isWicket: !!wicket && wicket.type !== "retired",
      text: commText,
      striker: strikerName,
      bowler: bowlerName,
    });

    // 8. Rotate strike if odd runs (except wide/no-ball runs that don't rotate strike or byes that rotate strike)
    let shouldRotate = false;
    if (ballType === "normal" && (runs === 1 || runs === 3 || runs === 5)) {
      shouldRotate = true;
    } else if ((ballType === "bye" || ballType === "legBye") && (extraRuns === 1 || extraRuns === 3 || extraRuns === 5)) {
      shouldRotate = true;
    } else if (ballType === "wide" && (extraRuns === 1 || extraRuns === 3)) {
      // Wides completed runs
      shouldRotate = true;
    }

    if (shouldRotate) {
      innings.activeStriker = nonStrikerName;
      innings.activeNonStriker = strikerName;
    }

    // 9. Check if batsman got out or retired, and clear active slot
    if (wicket) {
      if (wicket.type === "retired" || wicket.playerOut === strikerName) {
        innings.activeStriker = "";
      } else if (wicket.playerOut === nonStrikerName) {
        innings.activeNonStriker = "";
      }

      // Close the partnership
      if (wicket.type !== "retired" && activePartner) {
        activePartner.active = false;
      }
    }

    // Check if Innings ended (all out or target reached or overs completed)
    const maxPlayers = updatedMatch.config.tossWinner === "Team A" 
      ? updatedMatch.teamA.players.length 
      : updatedMatch.teamB.players.length; // assuming both teams have equal or we check size

    const battingTeamName = updatedMatch.battingTeam === "Team A" ? updatedMatch.teamA.name : updatedMatch.teamB.name;
    const bowlingTeamName = updatedMatch.battingTeam === "Team A" ? updatedMatch.teamB.name : updatedMatch.teamA.name;
    const activePlayersCount = updatedMatch.battingTeam === "Team A" 
      ? updatedMatch.teamA.players.length 
      : updatedMatch.teamB.players.length;

    const maxWickets = activePlayersCount - 1; // street cricket: last man stands (sometimes), or 10 wickets for 11 players. Let's assume standard cricket where you need 2 players on pitch, so innings ends at (maxPlayers - 1) wickets.
    const inningsCompletedOvers = updatedMatch.config.overs;
    const isAllOut = innings.wickets >= maxWickets;
    const isOversFinished = innings.balls >= inningsCompletedOvers * 6;

    // Check innings 1 end
    if (updatedMatch.currentInnings === 1) {
      if (isAllOut || isOversFinished) {
        // Switch to Innings 2
        updatedMatch.currentInnings = 2;
        updatedMatch.battingTeam = updatedMatch.battingTeam === "Team A" ? "Team B" : "Team A";
        updatedMatch.bowlingTeam = updatedMatch.bowlingTeam === "Team A" ? "Team B" : "Team A";
        
        const nextBattingTeamPlayers = updatedMatch.battingTeam === "Team A" ? updatedMatch.teamA.players : updatedMatch.teamB.players;
        const nextBowlingTeamPlayers = updatedMatch.battingTeam === "Team A" ? updatedMatch.teamB.players : updatedMatch.teamA.players;
        const nextBattingNames = nextBattingTeamPlayers.map((p) => p.name);
        const nextFirstBowler = nextBowlingTeamPlayers[nextBowlingTeamPlayers.length - 1]?.name || "Bowler 1";

        updatedMatch.innings2 = initialInningsState(nextBattingNames, nextFirstBowler);
        updatedMatch.innings2.target = innings.runs + 1;
        
        // Push notification commentary
        updatedMatch.innings2.commentary.push({
          id: "comm_inn2_start",
          overBallNum: "0.0",
          runs: 0,
          isBoundary: false,
          isWicket: false,
          text: `Innings break! ${battingTeamName} scored ${innings.runs}/${innings.wickets} in ${formatOvers(innings.balls)} overs. Target for ${bowlingTeamName} is ${innings.runs + 1} runs.`,
          striker: "",
          bowler: "",
        });
      }
    } else {
      // Innings 2: Check if target chased or match over
      const target = innings.target || 0;
      const hasChasedTarget = innings.runs >= target;
      
      if (hasChasedTarget || isAllOut || isOversFinished) {
        updatedMatch.status = "completed";
        
        // Calculate winner
        if (innings.runs >= target) {
          updatedMatch.winner = battingTeamName;
          const wicketsLeft = maxPlayers - innings.wickets - 1; // players left who haven't batted or are not out
          // actually, it is wickets left: maxWickets - innings.wickets
          const wLeft = (maxPlayers - 1) - innings.wickets;
          updatedMatch.winMargin = wLeft > 0 ? `${wLeft} wickets` : "1 wicket";
        } else if (innings.runs < target - 1) {
          updatedMatch.winner = bowlingTeamName;
          const runsDiff = (target - 1) - innings.runs;
          updatedMatch.winMargin = `${runsDiff} runs`;
        } else {
          updatedMatch.winner = "Tie";
          updatedMatch.winMargin = "Match Tied";
        }

        // Save to completed matches
        const finalMatchState = {
          ...updatedMatch,
          innings1: {
            ...updatedMatch.innings1,
            activeStriker: "",
            activeNonStriker: "",
            activeBowler: ""
          },
          innings2: updatedMatch.innings2 ? {
            ...updatedMatch.innings2,
            activeStriker: "",
            activeNonStriker: "",
            activeBowler: ""
          } : null
        };

        const completedList = [finalMatchState, ...completedMatches];
        setCompletedMatches(completedList);
        localStorage.setItem("street_cricket_completed_matches", JSON.stringify(completedList));
      }
    }

    saveState(updatedMatch, newHistory);
  };

  // Undo last ball
  const undoBall = () => {
    if (history.length === 0) return;
    const newHistory = [...history];
    const previousState = newHistory.pop()!;
    saveState(previousState, newHistory);
  };

  // Change strike manually
  const changeStriker = () => {
    if (!match || match.status !== "live") return;
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    const innings = updatedMatch.currentInnings === 1 ? updatedMatch.innings1 : updatedMatch.innings2!;

    const temp = innings.activeStriker;
    innings.activeStriker = innings.activeNonStriker;
    innings.activeNonStriker = temp;

    saveState(updatedMatch, history);
  };

  // Select new bowler (usually called at end of over or manually)
  const selectNewBowler = (bowlerName: string) => {
    if (!match || match.status !== "live") return;
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    const innings = updatedMatch.currentInnings === 1 ? updatedMatch.innings1 : updatedMatch.innings2!;

    // Move current over to history if 6 balls were completed
    if (innings.thisOver.length >= 6) {
      innings.thisOver = [];
      // End of over strike rotation
      const temp = innings.activeStriker;
      innings.activeStriker = innings.activeNonStriker;
      innings.activeNonStriker = temp;
    }

    innings.activeBowler = bowlerName;

    // Check if bowler exists in bowlers stats, if not add them
    let bowlerStats = innings.bowlers.find((b) => b.name === bowlerName);
    if (!bowlerStats) {
      innings.bowlers.push({ name: bowlerName, balls: 0, runs: 0, wickets: 0, maidens: 0 });
    }

    saveState(updatedMatch, history);
  };

  // Retire a batsman hurt or out
  const retireBatsman = (batsmanName: string) => {
    if (!match || match.status !== "live") return;
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    const innings = updatedMatch.currentInnings === 1 ? updatedMatch.innings1 : updatedMatch.innings2!;

    const batsman = innings.batsmen.find((b) => b.name === batsmanName);
    if (!batsman || batsman.isOut || batsman.retired) return;

    // Create a history snapshot
    const matchSnapshot = JSON.parse(JSON.stringify(match)) as MatchState;
    const newHistory = [...history, matchSnapshot];

    batsman.retired = true;
    
    // Clear from active slot
    if (innings.activeStriker === batsmanName) {
      innings.activeStriker = "";
    } else if (innings.activeNonStriker === batsmanName) {
      innings.activeNonStriker = "";
    }

    // Add commentary
    innings.commentary.unshift({
      id: "comm_ret_" + Date.now(),
      overBallNum: formatOvers(innings.balls),
      runs: 0,
      isBoundary: false,
      isWicket: false,
      text: `${batsmanName} retires hurt.`,
      striker: batsmanName,
      bowler: innings.activeBowler,
    });

    saveState(updatedMatch, newHistory);
  };

  // Substitute batsman on wicket / retire
  const substituteBatsman = (outName: string, inName: string) => {
    if (!match || match.status !== "live") return;
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    const innings = updatedMatch.currentInnings === 1 ? updatedMatch.innings1 : updatedMatch.innings2!;

    // Create history snapshot
    const matchSnapshot = JSON.parse(JSON.stringify(match)) as MatchState;
    const newHistory = [...history, matchSnapshot];

    // Find the replacement batsman and make sure they haven't batted
    let newBatsman = innings.batsmen.find((b) => b.name === inName);
    if (!newBatsman) {
      newBatsman = { name: inName, runs: 0, balls: 0, fours: 0, sixes: 0, isOut: false, howOut: "not out", retired: false };
      innings.batsmen.push(newBatsman);
    }

    if (innings.activeStriker === "" && outName === "striker") {
      innings.activeStriker = inName;
    } else if (innings.activeNonStriker === "" && outName === "nonStriker") {
      innings.activeNonStriker = inName;
    } else {
      // General substitution
      if (innings.activeStriker === outName) {
        innings.activeStriker = inName;
      } else if (innings.activeNonStriker === outName) {
        innings.activeNonStriker = inName;
      }
    }

    // Open new partnership
    const hasActivePartner = innings.partnerships.some((p) => p.active);
    if (!hasActivePartner && innings.activeStriker && innings.activeNonStriker) {
      innings.partnerships.push({
        striker: innings.activeStriker,
        nonStriker: innings.activeNonStriker,
        runs: 0,
        balls: 0,
        active: true,
      });
    }

    saveState(updatedMatch, newHistory);
  };

  // End match manually (via admin or declaration)
  const endMatchManually = (winnerTeam: string, margin: string) => {
    if (!match) return;
    const updatedMatch = JSON.parse(JSON.stringify(match)) as MatchState;
    updatedMatch.status = "completed";
    updatedMatch.winner = winnerTeam;
    updatedMatch.winMargin = margin;

    const completedList = [updatedMatch, ...completedMatches];
    setCompletedMatches(completedList);
    localStorage.setItem("street_cricket_completed_matches", JSON.stringify(completedList));
    saveState(updatedMatch, []);
  };

  // Reset/Delete active match
  const resetMatch = () => {
    localStorage.removeItem("street_cricket_active_match");
    localStorage.removeItem("street_cricket_match_history");
    setMatch(null);
    setHistory([]);
  };

  // Import match JSON data
  const importMatchData = (data: string): boolean => {
    try {
      const parsed = JSON.parse(data);
      if (parsed && parsed.id && parsed.config && parsed.status) {
        if (parsed.status === "live") {
          saveState(parsed, []);
        } else if (parsed.status === "completed") {
          const completedList = [parsed, ...completedMatches];
          setCompletedMatches(completedList);
          localStorage.setItem("street_cricket_completed_matches", JSON.stringify(completedList));
        }
        return true;
      }
    } catch (e) {
      console.error("Failed to import match", e);
    }
    return false;
  };

  // Delete completed match
  const deleteCompletedMatch = (matchId: string) => {
    const updated = completedMatches.filter((m) => m.id !== matchId);
    setCompletedMatches(updated);
    localStorage.setItem("street_cricket_completed_matches", JSON.stringify(updated));
  };

  return (
    <MatchContext.Provider
      value={{
        match,
        history,
        startMatch,
        recordBall,
        undoBall,
        changeStriker,
        retireBatsman,
        substituteBatsman,
        selectNewBowler,
        endMatchManually,
        resetMatch,
        importMatchData,
        deleteCompletedMatch,
        completedMatches,
      }}
    >
      {children}
    </MatchContext.Provider>
  );
};

export const useMatch = () => {
  const context = useContext(MatchContext);
  if (!context) throw new Error("useMatch must be used within a MatchProvider");
  return context;
};
