type TGenerateSearchAnnouncementParams = {
	showCloseByCities: boolean;
	closeByCities?: any[];
	showRecentSearches: boolean;
	recentCitySearches?: any[];
	universalInputValue: string;
	noResultsFound: boolean;
	combinedSearchResults: any[];
	maxResults: number;
};

/**
 * Generates an accessibility announcement for screen readers based on search state
 * @param params - Object containing search state parameters
 * @returns Announcement string for screen readers
 */
export const generateSearchAnnouncement = ({
	showCloseByCities,
	closeByCities,
	showRecentSearches,
	recentCitySearches,
	universalInputValue,
	noResultsFound,
	combinedSearchResults,
	maxResults,
}: TGenerateSearchAnnouncementParams): string => {
	let announcement = '';

	if (showCloseByCities) {
		const count = Math.min(closeByCities?.length || 0, 3);
		announcement = `${count} nearby ${
			count === 1 ? 'city' : 'cities'
		} available.`;
	}
	if (showRecentSearches) {
		const count = Math.min(recentCitySearches?.length || 0, 5);
		announcement += `${count} recent ${
			count === 1 ? 'search' : 'searches'
		} shown.`;
	}
	if (universalInputValue) {
		announcement = '';
		if (noResultsFound) {
			announcement += `No search results found for ${universalInputValue}.`;
		} else if (combinedSearchResults.length > 0) {
			const count = Math.min(combinedSearchResults.length, maxResults);
			announcement += `${count} search ${
				count === 1 ? 'result' : 'results'
			} found for ${universalInputValue}.`;
		}
	}

	return announcement;
};
