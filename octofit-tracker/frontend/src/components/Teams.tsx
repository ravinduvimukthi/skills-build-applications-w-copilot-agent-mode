import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Team = { name: string; mascot: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  const [teams, setTeams] = useState<Team[]>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<TeamsResponse>('/api/teams')
      .then(({ teams: responseTeams }) => {
        if (active) setTeams(responseTeams);
      })
      .catch((cause: unknown) => {
        if (active) {
          const message = cause instanceof Error ? cause.message : String(cause);
          setError(`Unable to load Teams: ${message}`);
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
        <h2 className="h4">Teams</h2>
        <p>Manage teams and members.</p>
        {error ? <p role="alert">{error}</p> : loading ? <p role="status">Loading...</p> : teams?.length === 0
          ? <p>No teams yet</p>
          : teams && <ul className="list-group">{teams.map((team, index) => <li className="list-group-item" key={`${team.name}-${index}`}>
          <h3 className="h5">{team.name}</h3>
          <p>Mascot: {team.mascot}</p>
          <p>Members: {team.members.length > 0 ? team.members.join(', ') : 'None yet'}</p>
        </li>)}</ul>}
      </div>
    </section>
  );
}
