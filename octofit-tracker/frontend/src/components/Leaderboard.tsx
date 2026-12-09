import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Ranking = { teamName: string; totalPoints: number; rank: number };
type LeaderboardResponse = { leaderboard: Ranking[] };

export default function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState<Ranking[]>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<LeaderboardResponse>('/api/leaderboard')
      .then(({ leaderboard: responseLeaderboard }) => {
        if (active) setLeaderboard(responseLeaderboard);
      })
      .catch((cause: unknown) => {
        if (active) {
          const message = cause instanceof Error ? cause.message : String(cause);
          setError(`Unable to load Leaderboard: ${message}`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="card h-100">
      <div className="card-body">
        <h2 className="h4">Leaderboard</h2>
        <p>Compare team point totals.</p>
        {error ? <p role="alert">{error}</p> : loading ? <p role="status">Loading...</p> : leaderboard?.length === 0
          ? <p>No leaderboard rankings</p>
          : leaderboard && <ul className="list-group">{leaderboard.map((ranking) => <li className="list-group-item" key={`${ranking.rank}-${ranking.teamName}`}>
          <h3 className="h5">{ranking.teamName}</h3>
          <p>Total points: {ranking.totalPoints}</p>
          <p>Rank: {ranking.rank}</p>
        </li>)}</ul>}
      </div>
    </section>
  );
}
