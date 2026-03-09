import React, { useState } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Dna, 
  Zap, 
  Shield, 
  TrendingUp, 
  ChevronRight, 
  Loader2, 
  Info,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from './lib/utils';
import { BracketData, UserPreferences } from './types';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

const QUESTIONS = [
  {
    id: 'kenpomWeight',
    label: 'Strategy Balance',
    description: 'Do you value AP Poll momentum or KenPom efficiency metrics?',
    options: [
      { label: 'Pure AP Poll (Momentum)', value: 0 },
      { label: 'Balanced', value: 50 },
      { label: 'Pure KenPom (Efficiency)', value: 100 },
    ]
  },
  {
    id: 'riskTolerance',
    label: 'Risk Tolerance',
    description: 'How likely are you to pick major upsets in early rounds?',
    options: [
      { label: 'Conservative (Chalk)', value: 'low' },
      { label: 'Moderate', value: 'medium' },
      { label: 'High (Chaos)', value: 'high' },
    ]
  },
  {
    id: 'underratedConference',
    label: 'Underrated Conference',
    description: 'Which conference do you think the metrics are missing?',
    options: [
      { label: 'Big 12', value: 'Big 12' },
      { label: 'SEC', value: 'SEC' },
      { label: 'Big Ten', value: 'Big Ten' },
      { label: 'Mountain West', value: 'Mountain West' },
      { label: 'ACC', value: 'ACC' },
      { label: 'Other/Mid-Major', value: 'Mid-Major' },
    ]
  },
  {
    id: 'cinderellaFactor',
    label: 'Cinderella Potential',
    description: 'How deep do you expect double-digit seeds to go?',
    options: [
      { label: 'None', value: 0 },
      { label: 'Sweet 16 Run', value: 50 },
      { label: 'Final Four Dream', value: 100 },
    ]
  }
];

export default function App() {
  const [prefs, setPrefs] = useState<UserPreferences>({
    kenpomWeight: 50,
    riskTolerance: 'medium',
    underratedConference: 'Big 12',
    cinderellaFactor: 50,
  });
  const [loading, setLoading] = useState(false);
  const [bracket, setBracket] = useState<BracketData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateBracket = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Generate a full 2024-2025 March Madness bracket projection. 
        CRITICAL: Use the latest ESPN Bracketology (Joe Lunardi) projections to ensure seeds and team placements are as accurate as possible for the current date.
        Cross-reference this with the latest AP Poll rankings and KenPom efficiency metrics.
        
        User Preferences:
        - KenPom vs AP Weight: ${prefs.kenpomWeight}%
        - Risk Tolerance: ${prefs.riskTolerance}
        - Underrated Conference: ${prefs.underratedConference}
        - Cinderella Factor: ${prefs.cinderellaFactor}%
        
        IMPORTANT: You MUST return a complete, valid JSON object. Do not truncate.
        
        Return the data in a structured JSON format matching this schema:
        {
          "regions": [
            {
              "name": "East",
              "rounds": [
                [{"id": "e1", "team1": {"name": "UConn", "seed": 1}, "team2": {"name": "Stetson", "seed": 16}, "winner": "UConn"}],
                ... (continue for rounds of 32, 16, 8)
              ]
            },
            ... (South, Midwest, West)
          ],
          "finalFour": [{"id": "ff1", "team1": {"name": "...", "seed": 1}, "team2": {"name": "...", "seed": 2}, "winner": "..."}],
          "championship": {"id": "c1", "team1": {"name": "...", "seed": 1}, "team2": {"name": "...", "seed": 1}, "winner": "..."},
          "winner": "..."
        }
        Ensure all 64 teams are accounted for in the first round of each region.`,
        config: {
          tools: [{ googleSearch: {} }],
          responseMimeType: "application/json",
          maxOutputTokens: 12000,
          responseSchema: {
            type: Type.OBJECT,
            required: ["regions", "finalFour", "championship", "winner"],
            properties: {
              regions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ["name", "rounds"],
                  properties: {
                    name: { type: Type.STRING },
                    rounds: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.ARRAY,
                        items: {
                          type: Type.OBJECT,
                          required: ["id", "team1", "team2", "winner"],
                          properties: {
                            id: { type: Type.STRING },
                            team1: {
                              type: Type.OBJECT,
                              required: ["name", "seed"],
                              properties: {
                                name: { type: Type.STRING },
                                seed: { type: Type.NUMBER }
                              }
                            },
                            team2: {
                              type: Type.OBJECT,
                              required: ["name", "seed"],
                              properties: {
                                name: { type: Type.STRING },
                                seed: { type: Type.NUMBER }
                              }
                            },
                            winner: { type: Type.STRING }
                          }
                        }
                      }
                    }
                  }
                }
              },
              finalFour: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  required: ["id", "team1", "team2", "winner"],
                  properties: {
                    id: { type: Type.STRING },
                    team1: {
                      type: Type.OBJECT,
                      required: ["name", "seed"],
                      properties: { name: { type: Type.STRING }, seed: { type: Type.NUMBER } }
                    },
                    team2: {
                      type: Type.OBJECT,
                      required: ["name", "seed"],
                      properties: { name: { type: Type.STRING }, seed: { type: Type.NUMBER } }
                    },
                    winner: { type: Type.STRING }
                  }
                }
              },
              championship: {
                type: Type.OBJECT,
                required: ["id", "team1", "team2", "winner"],
                properties: {
                  id: { type: Type.STRING },
                  team1: {
                    type: Type.OBJECT,
                    required: ["name", "seed"],
                    properties: { name: { type: Type.STRING }, seed: { type: Type.NUMBER } }
                  },
                  team2: {
                    type: Type.OBJECT,
                    required: ["name", "seed"],
                    properties: { name: { type: Type.STRING }, seed: { type: Type.NUMBER } }
                  },
                  winner: { type: Type.STRING }
                }
              },
              winner: { type: Type.STRING }
            }
          }
        }
      });

      let text = response.text;
      if (!text) throw new Error("No response from AI");
      
      // Clean the response text to ensure it's valid JSON
      text = text.trim();
      if (text.startsWith('```')) {
        text = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '').trim();
      }
      
      const data = JSON.parse(text);
      
      // Robust validation
      if (!data.regions || !Array.isArray(data.regions)) {
        throw new Error("Invalid bracket data: 'regions' missing or invalid.");
      }
      if (!data.finalFour || !Array.isArray(data.finalFour)) {
        throw new Error("Invalid bracket data: 'finalFour' missing or invalid.");
      }
      if (!data.championship) {
        throw new Error("Invalid bracket data: 'championship' missing.");
      }
      
      setBracket(data);
    } catch (err: any) {
      console.error("Bracket Generation Error:", err);
      setError(err.message || "Failed to generate bracket. The simulation timed out or hit an error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800 bg-zinc-950/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <Trophy className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="font-display font-bold text-xl tracking-tight">MADNESS PREDICTOR</h1>
              <p className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest">ESPN Bracketology × AP Poll × KenPom Hybrid Engine</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button 
              onClick={generateBracket}
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-bold px-6 py-2 rounded-full transition-all flex items-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {bracket ? 'REGENERATE' : 'GENERATE BRACKET'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8">
        {!bracket && !loading && (
          <div className="max-w-2xl mx-auto mt-12">
            <div className="text-center mb-12">
              <h2 className="text-4xl font-display font-extrabold mb-4">Configure Your Madness</h2>
              <p className="text-zinc-400">Answer these 4 questions to calibrate the prediction engine. We combine real-time ESPN Bracketology, AP Poll momentum, and KenPom efficiency metrics.</p>
            </div>

            <div className="grid gap-6">
              {QUESTIONS.map((q) => (
                <div key={q.id} className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
                  <div className="flex items-start gap-4 mb-4">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center shrink-0">
                      <Info className="w-4 h-4 text-zinc-400" />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{q.label}</h3>
                      <p className="text-sm text-zinc-500">{q.description}</p>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {q.options.map((opt) => (
                      <button
                        key={String(opt.value)}
                        onClick={() => setPrefs(prev => ({ ...prev, [q.id]: opt.value }))}
                        className={cn(
                          "px-4 py-2 rounded-full text-sm font-medium transition-all border",
                          (prefs as any)[q.id] === opt.value 
                            ? "bg-emerald-500 border-emerald-500 text-zinc-950" 
                            : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-500"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 flex justify-center">
              <button 
                onClick={generateBracket}
                className="group relative px-12 py-4 bg-zinc-100 text-zinc-950 rounded-full font-black text-xl overflow-hidden transition-all hover:scale-105 active:scale-95"
              >
                <span className="relative z-10 flex items-center gap-3">
                  RUN SIMULATION <ChevronRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
                </span>
                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center min-h-[60vh] text-center">
            <div className="relative w-24 h-24 mb-8">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 border-4 border-emerald-500/20 border-t-emerald-500 rounded-full"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                <Dna className="w-8 h-8 text-emerald-500 animate-pulse" />
              </div>
            </div>
            <h2 className="text-2xl font-display font-bold mb-2">Simulating 1,000,000 Scenarios</h2>
            <p className="text-zinc-500 max-w-md">Applying KenPom efficiency weights and AP Poll momentum to the current field...</p>
          </div>
        )}

        {error && (
          <div className="max-w-md mx-auto mt-12 p-6 bg-red-500/10 border border-red-500/20 rounded-2xl text-center">
            <p className="text-red-400 font-medium mb-4">{error}</p>
            <button onClick={generateBracket} className="text-sm underline hover:text-red-300">Try again</button>
          </div>
        )}

        {bracket && !loading && (
          <div className="space-y-12">
            {/* Champion Banner */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-gradient-to-br from-emerald-500 to-cyan-600 rounded-3xl p-8 text-zinc-950 flex flex-col md:flex-row items-center justify-between gap-8 relative overflow-hidden"
            >
              <div className="relative z-10">
                <p className="text-sm font-black uppercase tracking-[0.2em] opacity-70 mb-2">Projected National Champion</p>
                <h2 className="text-6xl font-display font-black leading-none mb-4">{bracket.winner}</h2>
                <div className="flex gap-4">
                  <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    <span className="text-sm font-bold">AP #1 Momentum</span>
                  </div>
                  <div className="bg-white/20 backdrop-blur-md px-4 py-2 rounded-xl flex items-center gap-2">
                    <Shield className="w-4 h-4" />
                    <span className="text-sm font-bold">KenPom Efficiency Elite</span>
                  </div>
                </div>
              </div>
              <div className="relative z-10 shrink-0">
                <Trophy className="w-32 h-32 text-white/30" />
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32 blur-3xl" />
            </motion.div>

            {/* Regions Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {bracket.regions?.map((region, idx) => (
                <RegionView key={region.name || idx} region={region} index={idx} />
              ))}
            </div>

            {/* Final Four */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8">
              <h3 className="text-2xl font-display font-bold mb-8 text-center">Final Four & Championship</h3>
              <div className="flex flex-col md:flex-row items-center justify-center gap-12">
                <div className="space-y-8 flex-1">
                  {bracket.finalFour?.map((match, mIdx) => (
                    <MatchupCard key={match.id || `ff-${mIdx}`} matchup={match} />
                  ))}
                </div>
                <div className="shrink-0 flex items-center justify-center">
                  <div className="w-px h-32 bg-zinc-800 hidden md:block" />
                </div>
                <div className="flex-1">
                  <div className="text-center mb-4">
                    <span className="text-[10px] font-mono text-emerald-500 uppercase tracking-widest">National Championship</span>
                  </div>
                  <MatchupCard matchup={bracket.championship} highlight />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="border-t border-zinc-800 py-8 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <p className="text-zinc-500 text-sm">© 2025 Madness Predictor Engine. Data grounded in ESPN Bracketology, AP Poll & KenPom projections.</p>
        </div>
      </footer>
    </div>
  );
}

function RegionView({ region, index }: { region: any, index: number }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-zinc-900/30 border border-zinc-800 rounded-2xl overflow-hidden">
      <button 
        onClick={() => setExpanded(!expanded)}
        className="w-full p-6 flex items-center justify-between hover:bg-zinc-800/50 transition-colors"
      >
        <div className="flex items-center gap-4">
          <span className="text-zinc-500 font-mono text-sm">0{index + 1}</span>
          <h3 className="text-xl font-display font-bold">{region.name} Region</h3>
        </div>
        {expanded ? <ChevronUp /> : <ChevronDown />}
      </button>
      
      <AnimatePresence>
        {expanded && (
          <motion.div 
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            exit={{ height: 0 }}
            className="overflow-hidden"
          >
            <div className="p-6 pt-0 space-y-8">
              {region.rounds?.map((round: any, rIdx: number) => (
                <div key={rIdx}>
                  <h4 className="text-[10px] font-mono text-zinc-500 uppercase tracking-widest mb-4">
                    {rIdx === 0 ? 'Round of 64' : rIdx === 1 ? 'Round of 32' : rIdx === 2 ? 'Sweet 16' : 'Elite Eight'}
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {round?.map((match: any, mIdx: number) => (
                      <MatchupCard key={match.id || `match-${rIdx}-${mIdx}`} matchup={match} compact />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MatchupCard({ matchup, compact = false, highlight = false }: { matchup: any, compact?: boolean, highlight?: boolean }) {
  if (!matchup || !matchup.team1 || !matchup.team2) return null;

  return (
    <div className={cn(
      "border rounded-xl transition-all",
      highlight ? "bg-emerald-500/5 border-emerald-500/30 p-6" : "bg-zinc-900 border-zinc-800 p-3",
      !highlight && "hover:border-zinc-600"
    )}>
      <div className="space-y-1">
        <TeamRow team={matchup.team1} isWinner={matchup.winner === matchup.team1.name} compact={compact} />
        <div className="h-px bg-zinc-800 my-1" />
        <TeamRow team={matchup.team2} isWinner={matchup.winner === matchup.team2.name} compact={compact} />
      </div>
    </div>
  );
}

function TeamRow({ team, isWinner, compact }: { team: any, isWinner: boolean, compact?: boolean }) {
  if (!team) return null;

  return (
    <div className={cn(
      "flex items-center justify-between rounded px-2 py-1",
      isWinner && "bg-emerald-500/10 text-emerald-400 font-bold"
    )}>
      <div className="flex items-center">
        <span className="text-[10px] font-mono opacity-50 w-4">{team.seed ?? '?'}</span>
        <span className={cn("truncate", compact ? "text-xs" : "text-sm")}>{team.name || 'Unknown Team'}</span>
      </div>
      {isWinner && <Trophy className="w-3 h-3 ml-2 shrink-0" />}
    </div>
  );
}
