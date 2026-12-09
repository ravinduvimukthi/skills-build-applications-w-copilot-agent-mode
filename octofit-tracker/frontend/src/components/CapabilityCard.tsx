import { type ReactNode, useEffect, useState } from 'react';
import { getJson } from '../api/client.js';

type Props<T> = {
  title: string;
  description: string;
  path: string;
  renderSuccess?: (data: T) => ReactNode;
};
export function CapabilityCard<T = unknown>({ title, description, path, renderSuccess }: Props<T>) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<T>();

  useEffect(() => {
    let active = true;
    getJson<T>(path)
      .then((response) => {
        if (active) setData(response);
      })
      .catch((cause: unknown) => {
        if (active) {
          const message = cause instanceof Error ? cause.message : String(cause);
          setError(`Unable to load ${title}: ${message}`);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [path, title]);

  return <section className="card h-100"><div className="card-body"><h2 className="h4">{title}</h2><p>{description}</p>{error ? <p role="alert">{error}</p> : loading ? <p role="status">Loading...</p> : renderSuccess && data !== undefined ? renderSuccess(data) : <p role="status">Implementation pending</p>}</div></section>;
}
