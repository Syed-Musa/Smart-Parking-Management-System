import { useCallback, useEffect, useRef, useState } from "react";
import { getApiErrorMessage } from "@/utils/apiError";

/**
 * Generic data-fetching hook for API calls via the service layer.
 *
 * @param {() => Promise<any>} fetcher
 * @param {{ immediate?: boolean, refreshInterval?: number, errorMessage?: string, keepPreviousData?: boolean }} options
 */
export function useApi(fetcher, options = {}) {
  const {
    immediate = true,
    refreshInterval = 0,
    errorMessage = "Request failed",
    keepPreviousData = true,
  } = options;

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;

  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(immediate);
  const [isValidating, setIsValidating] = useState(false);

  const execute = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) {
        setIsLoading(true);
      } else {
        setIsValidating(true);
      }
      setError(null);

      try {
        const result = await fetcherRef.current();
        setData(result);
        return result;
      } catch (err) {
        const message = getApiErrorMessage(err, errorMessage);
        setError(message);
        if (!keepPreviousData || !silent) {
          setData(null);
        }
        throw err;
      } finally {
        setIsLoading(false);
        setIsValidating(false);
      }
    },
    [errorMessage, keepPreviousData]
  );

  const refresh = useCallback(() => execute({ silent: Boolean(data) }), [execute, data]);

  useEffect(() => {
    if (!immediate) return undefined;

    execute();

    if (refreshInterval > 0) {
      const intervalId = setInterval(() => {
        execute({ silent: true });
      }, refreshInterval);
      return () => clearInterval(intervalId);
    }

    return undefined;
  }, [immediate, refreshInterval, execute]);

  return {
    data,
    error,
    isLoading,
    isValidating,
    isRefreshing: isValidating,
    refresh,
    mutate: setData,
  };
}
