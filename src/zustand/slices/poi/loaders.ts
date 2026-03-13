import { fetchPoiInfoByCollection } from 'Services/poi/fetchPoiInfoByCollection';
import { fetchPoiInfoById } from 'Services/poi/fetchPoiInfoById';
import { fetchPoiInfoByTourgroup } from 'Services/poi/fetchPoiInfoByTourgroup';
import type { TStateCreator } from 'Zustand/type';

import type { TPoiSliceLoaders } from './types';

export const poiStoreLoaders: TStateCreator<TPoiSliceLoaders> = (_, get) => ({
	loadPoiById: async ({
		poiId,
		language,
		content,
		location,
		operatingSchedules,
	}) => {
		const data = await fetchPoiInfoById({
			poiId,
			language,
			content,
			location,
			operatingSchedules,
		});

		const { poi } = data;

		if (poi) {
			const { addPoi } = get();
			addPoi(poi);
		}
	},

	loadPoisByTourgroupId: async ({
		tourgroupId,
		language,
		content,
		location,
		operatingSchedules,
	}) => {
		try {
			const data = await fetchPoiInfoByTourgroup({
				tourgroupId,
				language,
				content,
				location,
				operatingSchedules,
			});

			const { pois } = data;
			const { addPoisByTourgroupId, setPoiDataLoadedByTourgroupId } =
				get();

			if (pois && pois.length > 0) {
				addPoisByTourgroupId(tourgroupId, pois);
			}
			setPoiDataLoadedByTourgroupId(tourgroupId, true);
		} catch (err) {
			get().setPoiDataLoadedByTourgroupId(tourgroupId, true);
			throw err;
		}
	},

	loadPoisByCollectionId: async ({
		collectionId,
		language,
		content,
		location,
		operatingSchedules,
	}) => {
		const { addPoisByCollectionId, setPoiDataLoadedByCollectionId } = get();
		try {
			const data = await fetchPoiInfoByCollection({
				collectionId,
				language,
				content,
				location,
				operatingSchedules,
			});

			addPoisByCollectionId(collectionId, data?.pois ?? []);
			setPoiDataLoadedByCollectionId(collectionId, true);
		} catch (err) {
			addPoisByCollectionId(collectionId, []);
			setPoiDataLoadedByCollectionId(collectionId, true);
			throw err;
		}
	},
});
