import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
type ActivitiesResponse = { activities: Activity[] };

export default function Activities() {
  return (
    <CapabilityCard<ActivitiesResponse>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      renderSuccess={({ activities }) => activities.length === 0
        ? <p>No activities yet.</p>
        : <ul className="list-group">{activities.map((activity, index) => <li className="list-group-item" key={`${activity.type}-${index}`}>
          <strong>{activity.type}</strong> - {activity.minutes} minutes - {activity.points} points
        </li>)}</ul>}
    />
  );
}
