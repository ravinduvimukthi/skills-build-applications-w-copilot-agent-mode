import { CapabilityCard } from './CapabilityCard.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: Ranking[] };

export default function Leaderboard() {
  return (
    <CapabilityCard<LeaderboardResponse>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      renderSuccess={({ leaderboard }) => leaderboard.length === 0
        ? <p>No leaderboard rankings</p>
        : <ul className="list-group">{leaderboard.map((ranking) => <li className="list-group-item" key={`${ranking.rank}-${ranking.teamName}`}>
          <h3 className="h5">{ranking.teamName}</h3>
          <p>Total points: {ranking.totalPoints}</p>
          <p>Rank: {ranking.rank}</p>
        </li>)}</ul>}
    />
  );
}
