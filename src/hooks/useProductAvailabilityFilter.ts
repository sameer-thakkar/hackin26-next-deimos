import { useEffect, useMemo, useState } from 'react';
import {
	fetchProductAvailability,
	type TAvailabilityApiResponse,
} from 'Services/products/fetchProductAvailability';

import { getCurrentDate } from '@headout/espeon/utils/date';

export type TAvailabilityFilter = 'all' | 'today' | 'tomorrow';

/**
 * Get tomorrow's date in YYYY-MM-DD format
 */
const getTomorrowDate = (): string => {
	const now = new Date();
	now.setDate(now.getDate() + 1);
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, '0');
	const day = String(now.getDate()).padStart(2, '0');
	return `${year}-${month}-${day}`;
};

/**
 * Custom hook for filtering products by availability.
 * Fetches availability data from API and filters the product list based on the selected filter.
 *
 * @param {number[]} productIds - Array of product IDs to check availability for
 * @param {TAvailabilityFilter} [filter='all'] - The type of filter to apply ('all', 'today', or 'tomorrow')
 * @param {boolean} [enabled=true] - Whether to fetch availability data (e.g., disable for bots/SSR)
 *
 * @returns {object} - { filteredProductIds, availableFilters, isLoading }
 * @returns {number[]} filteredProductIds - Array of product IDs that match the filter criteria
 * @returns {TAvailabilityFilter[]} availableFilters - Array of filters that have available products
 * @returns {boolean} isLoading - Whether the availability data is being fetched
 *
 * @example
 * const { filteredProductIds, availableFilters, isLoading } = useProductAvailabilityFilter(
 *   [1234, 5678, 9101],
 *   'today',
 *   !isBot
 * );
 */
export const useProductAvailabilityFilter = (
	productIds: number[],
	filter: TAvailabilityFilter = 'all',
	enabled: boolean = true,
) => {
	const [isLoading, setIsLoading] = useState(enabled);
	const [apiData, setApiData] = useState<TAvailabilityApiResponse | null>(
		null,
	);

	// Fetch the API data only once when productIds are available
	useEffect(() => {
		const fetchAvailability = async () => {
			if (!enabled || productIds.length === 0) {
				setIsLoading(false);
				return;
			}

			try {
				const today = getCurrentDate();
				const tomorrow = getTomorrowDate();

				const data = await fetchProductAvailability({
					tourGroupIds: productIds,
					fromDate: today,
					toDate: tomorrow,
				});

				setApiData(data);
			} catch (error) {
				// eslint-disable-next-line no-console
				console.error('Error fetching availability:', error);
			} finally {
				setIsLoading(false);
			}
		};

		fetchAvailability();
	}, [enabled, productIds]); // Only refetch if enabled state or productIds length changes

	// Memoize the filtered product IDs and available filters
	const { filteredProductIds, availableFilters } = useMemo(() => {
		if (!apiData || !enabled || productIds.length === 0) {
			return {
				filteredProductIds: productIds,
				availableFilters: ['all'] as TAvailabilityFilter[],
			};
		}

		const today = getCurrentDate();
		const tomorrow = getTomorrowDate();

		let availableToday = false;
		let availableTomorrow = false;

		const filteredIds: number[] = [];

		productIds.forEach(productId => {
			const productData = apiData.data[productId];
			if (productData) {
				const { dates } = productData;

				const hasToursToday =
					dates[today] && dates[today].availableTourIds.length > 0;
				const hasToursTomorrow =
					dates[tomorrow] &&
					dates[tomorrow].availableTourIds.length > 0;

				if (hasToursToday) availableToday = true;
				if (hasToursTomorrow) availableTomorrow = true;

				if (filter === 'today' && hasToursToday) {
					filteredIds.push(productId);
				} else if (filter === 'tomorrow' && hasToursTomorrow) {
					filteredIds.push(productId);
				} else if (filter === 'all') {
					filteredIds.push(productId);
				}
			}
		});

		// Determine available filters based on the availability
		const filters: TAvailabilityFilter[] = ['all'];
		if (availableToday) filters.push('today');
		if (availableTomorrow) filters.push('tomorrow');

		return {
			filteredProductIds: filteredIds,
			availableFilters: filters,
		};
	}, [apiData, filter, productIds, enabled]);

	return { filteredProductIds, availableFilters, isLoading };
};
