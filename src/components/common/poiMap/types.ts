export type TTransportationOption = {
	modeOfTransport: string;
	nearestStop: string;
	nearestStopLatitude: number;
	nearestStopLongitude: number;
	distanceOfStopFromPoi: number;
	walkingTimeFromStopToPoi: number;
	description: string;
};
export type TPoiLocation = {
	address: string;
	city: string;
	country: string;
	postalCode: string;
	latitude: number;
	longitude: number;
};

export type TPoiMapProps = {
	transportationOptions: TTransportationOption[];
	location: TPoiLocation;
	poiName: string;
};
export type TTOptions = {
	[k: string]: {
		icon: JSX.Element;
		heading: string;
		key: string;
		pinUrl: string;
		enHeading: string;
	};
};
