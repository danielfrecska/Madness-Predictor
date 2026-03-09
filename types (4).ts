export interface Team {
  name: string;
  seed: number;
  region?: string;
}

export interface Matchup {
  id: string;
  team1: Team;
  team2: Team;
  winner?: string; // Team name
  score1?: number;
  score2?: number;
}

export interface BracketData {
  regions: {
    name: string;
    rounds: Matchup[][]; // rounds[0] = round of 64, rounds[1] = round of 32, etc.
  }[];
  finalFour: Matchup[];
  championship: Matchup;
  winner: string;
}

export interface UserPreferences {
  kenpomWeight: number; // 0 to 100
  riskTolerance: 'low' | 'medium' | 'high';
  underratedConference: string;
  cinderellaFactor: number; // 0 to 100
}
