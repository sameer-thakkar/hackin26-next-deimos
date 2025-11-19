import type { TProductMeetingPointDetails } from 'Zustand/entityTypes/productMeetingPointDetails';

export type TProductMeetingPointDetailsSliceState = {
	productMeetingPointDetails: TProductMeetingPointDetailsMap;
};

export type TProductMeetingPointDetailsSliceActions = {
	setProductMeetingPointDetails: (
		productMeetingPointDetails: TProductMeetingPointDetailsMap,
	) => void;
	addProductMeetingPointDetails: (
		productId: string,
		productMeetingPointDetails: TProductMeetingPointDetails,
	) => void;
};

export type TProductMeetingPointDetailsSliceLoaders = {
	loadProductMeetingPointDetails: (
		productId: string,
		language?: string,
	) => Promise<void>;
};

export type TProductMeetingPointDetailsSlice =
	TProductMeetingPointDetailsSliceState &
		TProductMeetingPointDetailsSliceActions &
		TProductMeetingPointDetailsSliceLoaders;

export type TProductMeetingPointDetailsMap = {
	[id: string]: TProductMeetingPointDetails;
};
