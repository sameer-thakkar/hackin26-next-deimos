import type { TPoi } from 'Zustand/entityTypes/poi';

export type TPoiSliceState = {
	pois: {
		[id: number]: TPoi;
	};
	poiIdsByCollectionId: {
		[collectionId: string]: number[];
	};
	poiIdsByTourgroupId: {
		[tourgroupId: string]: number[];
	};
	poiDataLoadedByCollectionId: Record<string, boolean>;
	poiDataLoadedByTourgroupId: Record<string, boolean>;
};

export type TPoiSliceActions = {
	addPoi: (poi: TPoi) => void;
	addPois: (pois: TPoi[]) => void;
	addPoisByCollectionId: (collectionId: string, pois: TPoi[]) => void;
	addPoisByTourgroupId: (tourgroupId: string, pois: TPoi[]) => void;
	setPoiDataLoadedByCollectionId: (
		collectionId: string,
		loaded: boolean,
	) => void;
	setPoiDataLoadedByTourgroupId: (
		tourgroupId: string,
		loaded: boolean,
	) => void;
};

export type TPoiSliceLoaders = {
	loadPoiById: (params: {
		poiId: string;
		language: string;
		content?: boolean;
		location?: boolean;
		operatingSchedules?: boolean;
	}) => Promise<void>;

	loadPoisByTourgroupId: (params: {
		tourgroupId: string;
		language: string;
		content?: boolean;
		location?: boolean;
		operatingSchedules?: boolean;
	}) => Promise<void>;

	loadPoisByCollectionId: (params: {
		collectionId: string;
		language: string;
		content?: boolean;
		location?: boolean;
		operatingSchedules?: boolean;
	}) => Promise<void>;
};

export type TPoiSlice = TPoiSliceState & TPoiSliceActions & TPoiSliceLoaders;
