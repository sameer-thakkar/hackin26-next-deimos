export type TOperatingCloseDay = {
	dayOfWeek: string;
	openingTime: null;
	closingTime: null;
	lastEntryTime: null;
	closed: true;
};

export type TOperatingOpenDay = {
	dayOfWeek: string;
	openingTime: string;
	closingTime: string;
	lastEntryTime: string;
	closed: false;
};

export type TOperatingSchedule = {
	startDate: string;
	endDate: string;
	scheduleName: string;
	operatingDaySchedules: Array<TOperatingDaySchedule>;
};

export type TOperatingDaySchedule = TOperatingOpenDay | TOperatingCloseDay;

export type TOperatingHoursSchedule = {
	startDate: string;
	endDate: string;
	scheduleName: string;
	operatingDaySchedules: TOperatingDaySchedule[];
};
export type TPoiData = {
	id: string;
	name: string;
	operatingSchedules: TOperatingHoursSchedule[];
	holidays?: string[];
	freeEntryDays?: string[];
};
export type TProps = {
	data: TPoiData;
	timezone?: string;
	lang?: string;
};
