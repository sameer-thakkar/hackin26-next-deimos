export type TItineraryActionParam = {
	response: TItineraryResponse;
	id: number;
};

type TItineraryResponse = {
	itineraries: Record<string, any>[];
};
