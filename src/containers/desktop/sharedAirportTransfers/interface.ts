export type TPropertiesSelectionState = {
	TRIP_TYPE: 'ONE_WAY' | 'ROUND_TRIP';
	DIRECTION:
		| 'FROM_AIRPORT'
		| 'TO_AIRPORT'
		| 'FROM_SOURCE_TO_DESTINATION'
		| 'TO_SOURCE_FROM_DESTINATION';
	TERMINAL: string | null;
	DESTINATION: string | null;
	AIRPORT: string | null;
	TIER: string | null;
	FROM_SOURCE: string | null;
	TO_DESTINATION: string | null;
};
