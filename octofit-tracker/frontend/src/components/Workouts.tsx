import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = {
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
};
type SuggestionsResponse = { suggestions: Suggestion[] };

export default function Workouts() {
  return (
    <CapabilityCard<SuggestionsResponse>
      title="Workout suggestions"
      description="Recommend workouts from activity patterns."
      path={`/api/workouts/suggestions/${encodeURIComponent('mona@example.com')}`}
      renderSuccess={({ suggestions }) => suggestions.length === 0
        ? <p>No workout suggestions</p>
        : <ul className="list-group">{suggestions.map((suggestion) => <li className="list-group-item" key={suggestion.title}>
          <h3 className="h5">{suggestion.title}</h3>
          <p>Focus: {suggestion.focus}</p>
          <p>Duration: {suggestion.minutes} minutes</p>
          <p>Difficulty: {suggestion.difficulty}</p>
          <p>Reason: {suggestion.reason}</p>
        </li>)}</ul>}
    />
  );
}
