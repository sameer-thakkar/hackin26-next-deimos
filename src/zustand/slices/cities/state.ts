import type { TStateCreator } from 'Zustand/type';

import type { TCitiesSliceState } from './types';

export const citiesStoreState: TStateCreator<TCitiesSliceState> = () => ({
	cities: {},
});
