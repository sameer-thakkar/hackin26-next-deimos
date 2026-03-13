import { useEffect, useState } from 'react';

/**
 * A custom React hook that provides data fetching capabilities with loading and error states.
 *
 * This hook manages the lifecycle of asynchronous data fetching operations, providing
 * automatic state management for loading, success, and error scenarios. It supports
 * conditional fetching and re-fetching when dependencies change.
 *
 * @template T - The type of data returned by the fetcher function
 *
 * @param {unknown[]} key - An array of dependencies that trigger a re-fetch when changed.
 *                          Similar to useEffect dependencies, any change in this array
 *                          will cause the fetcher to be called again.
 *
 * @param {() => Promise<T>} fetcher - An async function that returns a Promise resolving
 *                                    to the data of type T. This function is called
 *                                    whenever the hook needs to fetch data.
 *
 * @param {Object} [options] - Optional configuration object
 * @param {boolean} [options.enabled=true] - Whether the fetch operation should be enabled.
 *                                          When false, the hook won't execute the fetcher
 *                                          and will set loading to false.
 *
 * @returns {Object} An object containing the fetch state:
 * @returns {T | null | undefined} returns.data - The fetched data. Initially null,
 *                                               becomes the resolved value on success,
 *                                               or undefined on error.
 * @returns {Error | null} returns.error - Any error that occurred during fetching.
 *                                        null when no error or when loading.
 * @returns {boolean} returns.loading - Whether a fetch operation is currently in progress.
 *                                     Initially true (if enabled), false when complete.
 *
 * @example
 * ```tsx
 * // Basic usage
 * const { data, error, loading } = useFetchQuery(
 *   ['user', userId],
 *   () => fetchUserById(userId)
 * );
 *
 * // Conditional fetching
 * const { data, error, loading } = useFetchQuery(
 *   ['posts', userId],
 *   () => fetchUserPosts(userId),
 *   { enabled: !!userId }
 * );
 *
 * if (loading) return <Spinner />;
 * if (error) return <Error message={error.message} />;
 * return <UserProfile user={data} />;
 * ```
 *
 * @note The hook will automatically re-fetch data when any value in the key array changes.
 * @note If enabled is false, the hook will not fetch data and loading will be false.
 * @note The hook does not implement caching - each call will execute the fetcher function.
 */
export function useFetchQuery<T>(
	key: unknown[],
	fetcher: () => Promise<T>,
	options?: { enabled?: boolean },
) {
	const [data, setData] = useState<T | null | undefined>(null);
	const [error, setError] = useState<Error | null>(null);
	const [loading, setLoading] = useState(options?.enabled ?? true);

	useEffect(() => {
		if (!options?.enabled) {
			setLoading(false);
			return;
		}

		setLoading(true);
		setError(null);
		fetcher()
			.then(res => {
				setData(res);
				setLoading(false);
			})
			.catch(err => {
				import(
					/* webpackChunkName: "coralogix-log" */ 'Utils/coralogix/log'
				).then(({ sendCoralogixLog }) => {
					sendCoralogixLog({
						title: `useFetchQuery error: ${
							err?.message || 'Unknown error'
						}`,
						severity: 'ERROR',
						methodName: 'useFetchQuery',
						metaData: {
							key,
							error: {
								message: err?.message,
								stack: err?.stack,
							},
						},
					});
				});
				setError(err);
				setLoading(false);
			});
	}, [...key, options?.enabled]);

	return { data, error, loading };
}
