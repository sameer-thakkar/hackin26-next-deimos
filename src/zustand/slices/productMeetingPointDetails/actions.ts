import type { TProductMeetingPointDetails } from 'Zustand/entityTypes/productMeetingPointDetails';
import type { TStateCreator } from 'Zustand/type';

import type {
	TProductMeetingPointDetailsMap,
	TProductMeetingPointDetailsSliceActions,
} from './type';

export const productMeetingPointDetailsStoreActions: TStateCreator<
	TProductMeetingPointDetailsSliceActions
> = set => ({
	setProductMeetingPointDetails: (
		productMeetingPointDetails: TProductMeetingPointDetailsMap,
	) => set({ productMeetingPointDetails }),
	addProductMeetingPointDetails: (
		productId: string,
		productMeetingPointDetails: TProductMeetingPointDetails,
	) =>
		set(state => {
			state.productMeetingPointDetails[productId] =
				productMeetingPointDetails;
		}),
});
