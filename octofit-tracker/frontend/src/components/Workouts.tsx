import { useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Suggestion = {
  title: string;
  focus: string;
  minutes: number;
  difficulty: string;
  reason: string;
};
type SuggestionsResponse = { suggestions: Suggestion[] };

export default function Workouts() {
  const [suggestions, setSuggestions] = useState<Suggestion[]>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getJson<SuggestionsResponse>('/api/workouts/suggestions/mona%40example.com')
      .then(({ suggestions: responseSuggestions }) => {
        if (active) setSuggestions(responseSuggestions);
      })
      .catch((cause: unknown) => {
        if (active) {
          const message = cause instanceof Error ? cause.message : String(cause);
          setError(`Unable to load Workout suggestions: ${message}`);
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
        <h2 className="h4">Workout suggestions</h2>
        <p>Recommend workouts from activity patterns.</p>
        {error ? <p role="alert">{error}</p> : loading ? <p role="status">Loading...</p> : suggestions?.length === 0
          ? <p>No workout suggestions</p>
          : suggestions && <ul className="list-group">{suggestions.map((suggestion) => <li className="list-group-item" key={suggestion.title}>
          <h3 className="h5">{suggestion.title}</h3>
          <p>Focus: {suggestion.focus}</p>
          <p>Duration: {suggestion.minutes} minutes</p>
          <p>Difficulty: {suggestion.difficulty}</p>
          <p>Reason: {suggestion.reason}</p>
        </li>)}</ul>}
      </div>
    </section>
  );
}
