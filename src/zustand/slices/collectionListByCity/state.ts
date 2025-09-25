import type { TStateCreator } from 'Zustand/type';

import type {
	TCollectionListByCity,
	TCollectionListByCitySliceState,
} from './type';

export const collectionListStoreState: TStateCreator<
	TCollectionListByCitySliceState
> = () => ({
	collectionListByCity: {} as TCollectionListByCity,
});
