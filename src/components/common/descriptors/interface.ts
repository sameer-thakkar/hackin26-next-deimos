import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

export enum ProductDescriptors {
	OPERATING_HOURS = 'OPERATING_HOURS',
	FREE_CANCELLATION = 'FREE_CANCELLATION',
	EXTENDED_VALIDITY = 'EXTENDED_VALIDITY',
	FLEXIBLE_DURATION = 'FLEXIBLE_DURATION',
	DURATION = 'DURATION',
	AUDIO_GUIDE = 'AUDIO_GUIDE',
	MEALS_INCLUDED = 'MEALS_INCLUDED',
}

export type TComboDaySchedule = {
	poiName: string;
	operatingDaySchedules: TOperatingDaySchedule[];
};

export type TOperatingHoursTableInfo = {
	isCombo: boolean;
	daySchedules: TOperatingDaySchedule[] | TComboDaySchedule[];
};

export type ProductDescriptor = {
	code: ProductDescriptors;
	name: string;
};
