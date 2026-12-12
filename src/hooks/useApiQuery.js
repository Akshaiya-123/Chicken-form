"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Reusable query hook for paginated/filtered API endpoints.
 * Keeps loading, error, data, and pagination metadata uniform across all screens.
 */
export function useApiQuery(fetcher, initialParams = {}, options = {}) {
  const { enabled = true, initialData = null } = options;
  const [params, setParams] = useState(initialParams);
  const [data, setData] = useState(initialData);
  const [meta, setMeta] = useState(null);
  const [isLoading, setIsLoading] = useState(Boolean(enabled));
  const [error, setError] = useState(null);
  const fetcherRef = useRef(fetcher);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const execute = useCallback(
    async (overrideParams) => {
      const effectiveParams = overrideParams ?? params;
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current(effectiveParams);
        setData(result?.data ?? result ?? initialData);
        setMeta(result?.meta ?? null);
        return result;
      } catch (err) {
        setError(err?.message || "Failed to load data from server.");
        return null;
      } finally {
        setIsLoading(false);
      }
    },
    [params, initialData]
  );

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    (async () => {
      await Promise.resolve();
      if (cancelled) return;
      setIsLoading(true);
      setError(null);
      try {
        const result = await fetcherRef.current(params);
        if (cancelled) return;
        setData(result?.data ?? result ?? initialData);
        setMeta(result?.meta ?? null);
      } catch (err) {
        if (!cancelled) {
          setError(err?.message || "Failed to load data from server.");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [enabled, params, initialData]);

  const updateParams = useCallback((patch) => {
    setParams((prev) => ({
      ...prev,
      ...(typeof patch === "function" ? patch(prev) : patch),
    }));
  }, []);

  return {
    data,
    meta,
    params,
    setParams: updateParams,
    isLoading,
    error,
    refetch: execute,
  };
}
