import { ActionTypes } from 'Actions/actions';

export const searchResults = (state = {}, action) => {
	switch (action.type) {
		case ActionTypes.REQUEST_SEARCH_RESULTS: {
			const {
				query,
				cityCode,
				nextPageUrl,
				productOnly,
				isWorldWideSearch,
			} = action;
			const type = !productOnly ? 'collections' : 'products';
			if (nextPageUrl) {
				return {
					...state,
					[query]: {
						...state[query],
						[!isWorldWideSearch && cityCode ? cityCode : 'WORLD']: {
							...state[query][
								!isWorldWideSearch && cityCode
									? cityCode
									: 'WORLD'
							],
							results: {
								...state?.[query][
									!isWorldWideSearch && cityCode
										? cityCode
										: 'WORLD'
								]?.['results'],
								[type]: {
									...state?.[query]?.[
										!isWorldWideSearch && cityCode
											? cityCode
											: 'WORLD'
									]?.['results']?.[type],
									isFetching: true,
								},
							},
						},
					},
				};
			}
			const prevProducts =
				state.searchResults?.[query]?.[
					!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
				].results.products;

			const prevCollections =
				state.searchResults?.[query]?.[
					!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
				].results.collections;

			const results = {
				products: { hits: [], isFetching: true, ...prevProducts },
				collections: {
					hits: [],
					isFetching: true,
					...prevCollections,
				},
			};
			return {
				...state,
				[query]: {
					...state[query],
					[!isWorldWideSearch && cityCode ? cityCode : 'WORLD']: {
						...state?.[query]?.[
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
						],
						results: {
							...state?.[query]?.[
								!isWorldWideSearch && cityCode
									? cityCode
									: 'WORLD'
							]?.['results'],
							...results,
							[type]: {
								...results[type],
								...state?.[query]?.[
									!isWorldWideSearch && cityCode
										? cityCode
										: 'WORLD'
								]?.['results']?.[type],
								isFetching: true,
							},
						},
					},
				},
			};
		}
		case ActionTypes.RECEIVE_SEARCH_RESULTS: {
			const {
				query,
				cityCode,
				results,
				nHits,
				tHits,
				nextPageUrl,
				productOnly,
				showMore,
				isWorldWideSearch,
			} = action;
			const fResults = (
				showMore
					? state?.[query]?.[
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
					  ]?.results?.[productOnly ? 'products' : 'collections']
							?.hits || []
					: []
			).concat(results);
			const finalNumHits =
				(showMore
					? state?.[query]?.[
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
					  ]?.results?.[productOnly ? 'products' : 'collections']
							?.nHits || 0
					: 0) + nHits;
			const mockContainer = {
				nHits: finalNumHits,
				tHits,
				nextPageUrl,
				isFetching: false,
			};
			const resultsMap = {
				...mockContainer,
				hits: fResults,
			};
			if (!productOnly) {
				return {
					...state,
					[query]: {
						...state?.[query],
						[!isWorldWideSearch && cityCode ? cityCode : 'WORLD']: {
							...state?.[query]?.[
								!isWorldWideSearch && cityCode
									? cityCode
									: 'WORLD'
							],
							results: {
								...state?.[query]?.[
									!isWorldWideSearch && cityCode
										? cityCode
										: 'WORLD'
								]?.['results'],
								collections: resultsMap,
							},
						},
					},
				};
			}
			return {
				...state,
				[query]: {
					...state?.[query],
					[!isWorldWideSearch && cityCode ? cityCode : 'WORLD']: {
						...state?.[query]?.[
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD'
						],
						results: {
							...state?.[query]?.[
								!isWorldWideSearch && cityCode
									? cityCode
									: 'WORLD'
							]?.['results'],
							products: resultsMap,
						},
					},
				},
			};
		}
		default:
			return state;
	}
};
