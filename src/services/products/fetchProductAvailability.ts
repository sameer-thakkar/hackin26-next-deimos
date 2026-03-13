import fetch from 'Utils/fetchWrapper';
import { getApiBaseUrl } from 'Utils/urlUtils';

export type TAvailabilityApiResponse = {
	data: Record<
		number,
		{ dates: Record<string, { availableTourIds: number[] }> }
	>;
};

export type TFetchAvailabilityParams = {
	tourGroupIds: number[];
	fromDate: string; // YYYY-MM-DD format
	toDate: string; // YYYY-MM-DD format
};

/**
 * Fetches availability data for a list of tour group IDs within a date range.
 *
 * @param {TFetchAvailabilityParams} params - Parameters for the API call
 * @returns {Promise<TAvailabilityApiResponse>} - The availability data from the API
 *
 * @example
 * const data = await fetchProductAvailability({
 *   tourGroupIds: [1234, 5678],
 *   fromDate: '2024-01-01',
 *   toDate: '2024-01-02'
 * });
 */
export const fetchProductAvailability = async ({
	tourGroupIds,
	fromDate,
	toDate,
}: TFetchAvailabilityParams): Promise<TAvailabilityApiResponse> => {
	const params = new URLSearchParams({
		'tour-group-ids': tourGroupIds.join(','),
		'from-date': fromDate,
		'to-date': toDate,
	}).toString();

	const url = `${getApiBaseUrl()}/api/v7/tour-groups/calendar?${params}`;
	const response = await fetch(url);
	return response.json();
};
