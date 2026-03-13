import type { TStateCreator } from 'Zustand/type';

import type { TNearByCitiesSliceState } from './types';

export const nearByCitiesStoreState: TStateCreator<
	TNearByCitiesSliceState
> = () => ({
	nearByCities: {},
	nearByCitiesDataLoaded: {},
});
