export type SeatmapDateTimeSelectionDrawerProps = {
	isOpen: boolean;
	autoSelectTimeSlots?: boolean;
	fetchPricingOnDateChange?: boolean;
	handleToggle: () => void;
	id?: string | number;
	routeToBookingFlow?: boolean;
	openCalendarFirst?: boolean;
	highlightSelectedTimeSlot?: boolean;
};
