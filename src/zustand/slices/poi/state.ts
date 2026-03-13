import type { TStateCreator } from 'Zustand/type';

import type { TPoiSliceState } from './types';

export const poiStoreState: TStateCreator<TPoiSliceState> = () => ({
	pois: {},
	poiIdsByCollectionId: {},
	poiIdsByTourgroupId: {},
	poiDataLoadedByCollectionId: {},
	poiDataLoadedByTourgroupId: {},
});
