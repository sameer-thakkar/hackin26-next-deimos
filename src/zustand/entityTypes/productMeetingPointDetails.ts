export type TProductMeetingPointDetailsCoordinates = {
	latitude: number;
	longitude: number;
};

export type TProductMeetingPointDetailsDetails = {
	addressLine1: string | null;
	addressLine2: string | null;
	city?: string | null;
	country?: string | null;
	zip?: string | null;
	landmark?: string | null;
};

export type TProductMeetingPointDetailsType =
	| 'MAP_WITH_RADIUS'
	| 'MAP_WITH_LOCATION'
	| 'COPY_MESSAGE';

export type TProductMeetingPointDetailsLocation = {
	coordinates: TProductMeetingPointDetailsCoordinates;
	address: TProductMeetingPointDetailsDetails;
	radius: number;
	placeId?: string | null;
};

export type TProductMeetingPointDetailsDisplayConfig = {
	showSection: boolean;
	type: TProductMeetingPointDetailsType;
};

export type TProductMeetingPointDetails = {
	displayConfig: TProductMeetingPointDetailsDisplayConfig;
	location?: TProductMeetingPointDetailsLocation;
	localisedCopy?: string;
};
