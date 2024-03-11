import {
	POIActions,
	receivePOIInfoByCollectionId,
	receivePOIInfoById,
	receivePOIInfoByTgId,
	requestPOIInfoByCollectionId,
	requestPOIInfoById,
	requestPOIInfoByTgId,
} from 'Actions/poi';
import { TPoi, TReduxState } from 'ReduxTypes/poi';

const initialState: TReduxState = {
	byId: {},
	byCollectionId: {},
	byTgId: {},
	isFetching: { byId: {}, byTgId: {}, byCollectionId: {} },
};

export const poiStore = (
	state = initialState,
	{
		payload,
		type,
	}:
		| ReturnType<typeof requestPOIInfoById>
		| ReturnType<typeof receivePOIInfoById>
		| ReturnType<typeof requestPOIInfoByTgId>
		| ReturnType<typeof receivePOIInfoByTgId>
		| ReturnType<typeof requestPOIInfoByCollectionId>
		| ReturnType<typeof receivePOIInfoByCollectionId>,
): TReduxState => {
	switch (type) {
		case POIActions.REQUEST_POI_INFO_BY_ID: {
			const { id } = payload;
			return {
				...state,
				isFetching: {
					...state.isFetching,
					byId: {
						...state.isFetching.byId,
						[id]: true,
					},
				},
			};
		}

		case POIActions.REQUEST_POI_INFO_BY_TGID: {
			const { tgid } = payload;
			return {
				...state,
				isFetching: {
					...state.isFetching,
					byTgId: {
						...state.isFetching.byTgId,
						[tgid]: true,
					},
				},
			};
		}

		case POIActions.REQUEST_POI_INFO_BY_COLLECTION_ID: {
			const { collectionId } = payload;
			return {
				...state,
				isFetching: {
					...state.isFetching,
					byCollectionId: {
						...state.isFetching.byCollectionId,
						[collectionId]: true,
					},
				},
			};
		}

		case POIActions.RECEIVE_POI_INFO_BY_ID: {
			const { id, response } = payload;
			if (!response?.poi) return state;

			return {
				...state,
				byId: {
					...state.byId,
					[id]: response.poi,
				},
				isFetching: {
					...state.isFetching,
					byId: {
						...state.isFetching.byId,
						[id]: false,
					},
				},
			};
		}

		case POIActions.RECEIVE_POI_INFO_BY_TGID: {
			const { tgid, response } = payload;
			const poiObj: Record<number, TPoi> = {};
			response.pois?.forEach(poiItem => (poiObj[poiItem.id] = poiItem));
			return {
				...state,
				byId: {
					...state.byId,
					...poiObj,
				},
				byTgId: {
					...state.byTgId,
					[tgid]: Object.keys(poiObj).map(key => Number(key)),
				},
				isFetching: {
					...state.isFetching,
					byTgId: {
						...state.isFetching.byTgId,
						[tgid]: false,
					},
				},
			};
		}

		case POIActions.RECEIVE_POI_INFO_BY_COLLECTION_ID: {
			const { collectionId, response } = payload;
			const poiObj: Record<number, TPoi> = {};
			response.pois?.forEach(poiItem => (poiObj[poiItem.id] = poiItem));
			return {
				...state,
				byId: {
					...state.byId,
					...poiObj,
				},
				byCollectionId: {
					...state.byCollectionId,
					[collectionId]: Object.keys(poiObj).map(key => Number(key)),
				},
				isFetching: {
					...state.isFetching,
					byCollectionId: {
						...state.isFetching.byCollectionId,
						[collectionId]: false,
					},
				},
			};
		}

		default:
			return state;
	}
};
