import { ActionTypes } from 'Actions/actions';

export const receiveSearchResults = ({
	query,
	cityCode,
	results,
	nHits,
	tHits,
	nextPageUrl,
	productOnly,
	showMore,
	isWorldWideSearch,
}: any) => ({
	query,
	cityCode,
	results,
	nHits,
	tHits,
	nextPageUrl,
	productOnly,
	showMore,
	isWorldWideSearch,
	type: ActionTypes.RECEIVE_SEARCH_RESULTS,
});

export const requestSearchResults = ({
	query,
	cityCode,
	nextPageUrl,
	productOnly,
	isWorldWideSearch,
}: any) => ({
	query,
	cityCode,
	nextPageUrl,
	productOnly,
	isWorldWideSearch,
	type: ActionTypes.REQUEST_SEARCH_RESULTS,
});
