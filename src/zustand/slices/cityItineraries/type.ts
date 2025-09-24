export type TCityItinerariesState = {
	itineraries: {
		[cityCode: string]: {
			[days: string]: string;
		};
	};
};

export type TCityItinerariesActions = {
	addItineraries: (
		cityCode: string,
		itineraries: { [days: string]: string },
	) => void;
};

export type TCityItinerariesSlice = TCityItinerariesState &
	TCityItinerariesActions;
