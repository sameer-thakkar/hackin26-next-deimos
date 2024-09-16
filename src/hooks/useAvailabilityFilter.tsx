import { useEffect, useMemo,useState } from 'react';
import dayjs from 'dayjs';

import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';

type AvailabilityFilters = 'all' | 'today' | 'tomorrow';

interface ApiResponse {
	data: Record<number, { dates: Record<string, any> }>;
}

/**
 * Filters availability data based on the provided product IDs, date range, and filter type.
 * Uses DayJS for date manipulation.
 *
 * @param {number[]} productIds - An array of product IDs to filter availability for.
 * @param {string} fromDate - The start date for availability filter in 'YYYY-MM-DD' format.
 * @param {string} toDate - The end date for availability filter in 'YYYY-MM-DD' format.
 * @param {AvailabilityFilters} [filter='all'] - The type of filter to apply (e.g., 'all', 'today', 'tomorrow').
 *
 * @returns {number[]} An array of filtered availability objects.
 */
const useAvailabilityFilter = (
	productIds: number[],
	fromDate: string,
	toDate: string,
	filter: AvailabilityFilters = 'all',
) => {
	const [fetchingData, setFetchingData] = useState(true);
	const [apiData, setApiData] = useState<ApiResponse | null>(null);
	const [availableProductIds, setAvailableProductIds] = useState<number[]>(
		[],
	);
	const [availableFilters, setAvailableFilters] = useState<
		AvailabilityFilters[]
	>([]);

	// Fetch the API data only once on mount
	useEffect(() => {
		const fetchAvailability = async () => {
			try {
				const params = new URLSearchParams({
					'tour-group-ids': productIds.join(','),
					'from-date': fromDate,
					'to-date': toDate,
				}).toString();

				const url = `${getApiBaseUrl()}/api/v7/tour-groups/calendar?${params}`;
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
	}, []); // Empty dependency array ensures this effect runs only once

	// Memoize the filtered product IDs based on the current filter
	const filteredProductIds = useMemo(() => {
		if (!apiData) return [];

		const today = dayjs().format('YYYY-MM-DD');
		const tomorrow = dayjs().add(1, 'day').format('YYYY-MM-DD');

		let availableToday = false;
		let availableTomorrow = false;
		let availableOnAnyDate = false;

		const filteredIds: number[] = [];

		productIds.forEach(productId => {
			const productData = apiData.data[productId];
			if (productData) {
				const { dates } = productData;

				const isAvailableToday =
					dates[today] && dates[today].availableTourIds;
				const hasToursToday =
					isAvailableToday &&
					dates[today].availableTourIds.length > 0;

				const isAvailableTomorrow =
					dates[tomorrow] && dates[tomorrow].availableTourIds;
				const hasToursTomorrow =
					isAvailableTomorrow &&
					dates[tomorrow].availableTourIds.length > 0;

				const availableOnAnyOtherDate = Object.keys(dates).some(
					date => {
						const dateData = dates[date];
						const hasAvailableTours =
							dateData && dateData.availableTourIds;
						return (
							hasAvailableTours &&
							dateData.availableTourIds.length > 0
						);
					},
				);

				if (hasToursToday) {
					availableToday = true;
				}

				if (hasToursTomorrow) {
					availableTomorrow = true;
				}

				if (availableOnAnyOtherDate) {
					availableOnAnyDate = true;
				}

				if (filter === 'all' && availableOnAnyOtherDate) {
					filteredIds.push(productId);
				} else if (filter === 'today' && hasToursToday) {
					filteredIds.push(productId);
				} else if (filter === 'tomorrow' && hasToursTomorrow) {
					filteredIds.push(productId);
				}
			}
		});

		// Determine available filters based on availability
		const filters: AvailabilityFilters[] = [];

		if (availableOnAnyDate) filters.push('all');
		if (availableToday) filters.push('today');
		if (availableTomorrow) filters.push('tomorrow');

		setAvailableFilters(filters);

		return filteredIds;
	}, [apiData, filter, productIds]);

	// Update availableProductIds when filteredProductIds changes
	useEffect(() => {
		setAvailableProductIds(filteredProductIds);
	}, [filteredProductIds]);

	return { availableProductIds, availableFilters, fetchingData };
};

export default useAvailabilityFilter;
