import type { Dispatch, SetStateAction } from 'react';

import type { TOperatingSchedule } from 'Components/desktop/operatingHoursTable/type';

export type TOperatingHourTagProps = {
	operatingSchedules: TOperatingSchedule[];
	poiName: string;
	recommendedDuration?: string;
	lang?: string;
};

export type TOperatingHourTableProps = Omit<
	TOperatingHourTagProps,
	'operatingSchedules'
> & {
	showOhTable: boolean;
	setShowOhTable: Dispatch<SetStateAction<boolean>>;
	timeZone: string;
	operatingDaySchedules: any;
};
