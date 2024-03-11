export type TPropertiesSelectionState = {
	TRIP_TYPE: 'ONE_WAY' | 'ROUND_TRIP';
	DIRECTION: 'FROM_AIRPORT' | 'TO_AIRPORT';
	TERMINAL: string | null;
	DESTINATION: string | null;
	AIRPORT: string | null;
	TIER: string | null;
};
