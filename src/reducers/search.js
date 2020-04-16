import { List, Map } from 'immutable';
import { ActionTypes } from 'Actions/actions';

export const searchResults = (state = new Map({}), action) => {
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
				return state
					.mergeIn([query, cityCode], new Map({}))
					.setIn(
						[
							query,
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
							'results',
							type,
							'isFetching',
						],
						true,
					);
			}
			const results = new Map({
				products: new Map({ hits: new List() }),
				collections: new Map({ hits: new List() }),
			});
			return state
				.mergeDeepIn(
					[
						query,
						!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
					],
					new Map({
						results,
					}),
				)
				.setIn(
					[
						query,
						!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
						'results',
						type,
						'isFetching',
					],
					true,
				);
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
			const fResults = (showMore
				? state.getIn([
						query,
						!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
						'results',
						productOnly ? 'products' : 'collections',
						'hits',
				  ]) || new List()
				: new List()
			).push(...results);
			const finalNumHits =
				(showMore
					? state.getIn([
							query,
							!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
							'results',
							productOnly ? 'products' : 'collections',
							'nHits',
					  ]) || 0
					: 0) + nHits;
			const mockContainer = new Map({
				nHits: finalNumHits,
				tHits,
				nextPageUrl,
				isFetching: false,
			});
			const resultsMap = mockContainer.set('hits', fResults);
			if (!productOnly) {
				return state.setIn(
					[
						query,
						!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
						'results',
						'collections',
					],
					resultsMap,
				);
			}
			return state.setIn(
				[
					query,
					!isWorldWideSearch && cityCode ? cityCode : 'WORLD',
					'results',
					'products',
				],
				resultsMap,
			);
		}
		default:
			return state;
	}
};
