import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot: string; members: string[] };
type TeamsResponse = { teams: Team[] };

export default function Teams() {
  return (
    <CapabilityCard<TeamsResponse>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      renderSuccess={({ teams }) => teams.length === 0
        ? <p>No teams yet</p>
        : <ul className="list-group">{teams.map((team, index) => <li className="list-group-item" key={`${team.name}-${index}`}>
          <h3 className="h5">{team.name}</h3>
          <p>Mascot: {team.mascot}</p>
          <p>Members: {team.members.length > 0 ? team.members.join(', ') : 'None yet'}</p>
        </li>)}</ul>}
    />
  );
}
