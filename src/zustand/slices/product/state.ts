import type { TStateCreator } from 'Zustand/type';

import type { TProducts, TProductSliceState } from './type';

export const productStoreState: TStateCreator<TProductSliceState> = () => ({
	products: {} as TProducts,
});
