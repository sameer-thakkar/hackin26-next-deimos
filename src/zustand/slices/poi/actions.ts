import type { TPoi } from 'Zustand/entityTypes/poi';
import type { TStateCreator } from 'Zustand/type';

import type { TPoiSliceActions } from './types';

export const poiStoreActions: TStateCreator<TPoiSliceActions> = set => ({
	addPoi: (poi: TPoi) =>
		set(state => {
			state.pois[poi.id] = poi;
		}),

	addPois: (pois: TPoi[]) =>
		set(state => {
			pois.forEach(poi => {
				state.pois[poi.id] = poi;
			});
		}),

	addPoisByCollectionId: (collectionId: string, pois: TPoi[]) =>
		set(state => {
			const poiIds: number[] = [];
			pois.forEach(poi => {
				state.pois[poi.id] = poi;
				poiIds.push(poi.id);
			});
			state.poiIdsByCollectionId[collectionId] = poiIds;
		}),

	addPoisByTourgroupId: (tourgroupId: string, pois: TPoi[]) =>
		set(state => {
			const poiIds: number[] = [];
			pois.forEach(poi => {
				state.pois[poi.id] = poi;
				poiIds.push(poi.id);
			});
			state.poiIdsByTourgroupId[tourgroupId] = poiIds;
		}),

	setPoiDataLoadedByCollectionId: (collectionId: string, loaded: boolean) =>
		set(state => {
			state.poiDataLoadedByCollectionId[collectionId] = loaded;
		}),

	setPoiDataLoadedByTourgroupId: (tourgroupId: string, loaded: boolean) =>
		set(state => {
			state.poiDataLoadedByTourgroupId[tourgroupId] = loaded;
		}),
});
