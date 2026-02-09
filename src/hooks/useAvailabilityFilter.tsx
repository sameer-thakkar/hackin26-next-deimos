import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';

import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';

type AvailabilityFilters = 'all' | 'today' | 'tomorrow';

interface ApiResponse {
	data: Record<
		number,
		{ dates: Record<string, { availableTourIds: number[] }> }
	>;
}

/**
 * Filters availability data based on the provided product IDs, date range, and filter type.
 * Uses DayJS for date manipulation.
 *
 * @param {number[]} productIds - An array of product IDs to filter availability for.
 * @param {string} fromDate - The start date for availability filter in 'YYYY-MM-DD' format.
 * @param {string} toDate - The end date for availability filter in 'YYYY-MM-DD' format.
 * @param {AvailabilityFilters} [filter='all'] - The type of filter to apply (e.g., 'all', 'today', 'tomorrow').
 * @param {boolean} isBot - Whether the request is from a bot. If true, it returns productIds directly.
 *
 * @returns {object} - { availableProductIds, availableFilters, fetchingData }
 */
const useAvailabilityFilter = (
	productIds: number[],
	fromDate: string,
	toDate: string,
	filter: AvailabilityFilters = 'all',
	isBot: boolean = false,
) => {
	const [fetchingData, setFetchingData] = useState(true);
	const [apiData, setApiData] = useState<ApiResponse | null>(null);
	const [availableProductIds, setAvailableProductIds] = useState<number[]>(
		[],
	);
	const [availableFilters, setAvailableFilters] = useState<
		AvailabilityFilters[]
	>(['all']);

	// Fetch the API data only once on mount, unless it's a bot
	useEffect(() => {
		const fetchAvailability = async () => {
			if (isBot) {
				setAvailableProductIds(productIds);
				setFetchingData(false);
				return;
			}

			try {
				const params = new URLSearchParams({
					'tour-group-ids': productIds.join(','),
					'from-date': fromDate,
					'to-date': toDate,
				}).toString();

				const url = `${getApiBaseUrl()}/api/v8/tour-groups/calendar?${params}`;
				const response = await fetch(url);
				const data: ApiResponse = await response.json();

				setApiData(data);
			} catch (error) {
				// eslint-disable-next-line no-console
				console.error('Error fetching availability:', error);
			} finally {
				setFetchingData(false);
			}
		};

		fetchAvailability();
	}, [isBot, productIds, fromDate, toDate]);

	// Memoize the filtered product IDs based on the current filter
	const filteredProductIds = useMemo(() => {
		if (!apiData || isBot) return productIds;

		const today = dayjs().format('YYYY-MM-DD');
		const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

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
		const filters: AvailabilityFilters[] = ['all'];
		if (availableToday) filters.push('today');
		if (availableTomorrow) filters.push('tomorrow');

		setAvailableFilters(filters);

		return filteredIds;
	}, [apiData, filter, productIds, isBot]);

	// Update availableProductIds when filteredProductIds changes
	useEffect(() => {
		setAvailableProductIds(filteredProductIds);
	}, [filteredProductIds]);

	return { availableProductIds, availableFilters, fetchingData };
};

export default useAvailabilityFilter;
