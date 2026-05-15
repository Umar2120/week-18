import { useEffect, useState } from 'react';
import { ANALYTICS_API_PATH } from '../routes/api';
import { AnalyticsResponse } from '../models/analytics';

export function useAnalyticsData() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    async function loadAnalytics() {
      setLoading(true);
      setError(null);

      try {
        const response = await fetch(ANALYTICS_API_PATH);
        if (!response.ok) throw new Error('Failed to load analytics');

        const data: AnalyticsResponse = await response.json();
        if (!isActive) return;

        setAnalytics(data);
      } catch (err) {
        if (!isActive) return;
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        if (isActive) setLoading(false);
      }
    }

    loadAnalytics();

    return () => {
      isActive = false;
    };
  }, []);

  return { analytics, loading, error };
}
