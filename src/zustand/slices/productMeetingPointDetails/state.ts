import type { TStateCreator } from 'Zustand/type';

import type {
	TProductMeetingPointDetailsMap,
	TProductMeetingPointDetailsSliceState,
} from './type';

export const productMeetingPointDetailsStoreState: TStateCreator<
	TProductMeetingPointDetailsSliceState
> = () => ({
	productMeetingPointDetails: {} as TProductMeetingPointDetailsMap,
});
