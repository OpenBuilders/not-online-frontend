import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getRadarCount, RADAR_FRESH_FOR } from '@/api/radar';

const RADAR_COUNT_QUERY_KEY = ['radar', 'count'] as const;

/** The actual number of listings and places currently returned by Radar's API. */
export function useRadarCount(): number {
  const { data } = useQuery({
    queryKey: RADAR_COUNT_QUERY_KEY,
    queryFn: getRadarCount,
    staleTime: RADAR_FRESH_FOR,
  });
  const target = data?.total ?? 0;
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!data || target === 0) return;

    const step = Math.max(1, Math.round(target / 40));
    const id = setInterval(() => {
      setCount((current) => {
        const next = current > target ? target : Math.min(target, current + step);
        if (next === target) clearInterval(id);
        return next;
      });
    }, 28);
    return () => clearInterval(id);
  }, [data, target]);

  return data && target > 0 ? count : 0;
}
