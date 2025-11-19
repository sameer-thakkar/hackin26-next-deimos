import type { TStateCreator } from 'Zustand/type';

import { productMeetingPointDetailsStoreActions } from './actions';
import { productMeetingPointDetailsStoreLoaders } from './loaders';
import { productMeetingPointDetailsStoreState } from './state';
import type { TProductMeetingPointDetailsSlice } from './type';

/**
 * ProductMeetingPointDetails slice for Zustand store that manages product meeting point details state and actions.
 * Stores the product meeting point details by ID.
 */
export const productMeetingPointDetailsSlice: TStateCreator<
	TProductMeetingPointDetailsSlice
> = (set, get, store) => ({
	...productMeetingPointDetailsStoreState(set, get, store),
	...productMeetingPointDetailsStoreActions(set, get, store),
	...productMeetingPointDetailsStoreLoaders(set, get, store),
});
