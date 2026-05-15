import type { ReactElement, ReactNode, SVGProps } from 'react';

import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

export enum ProductDescriptor {
	GUIDED_TOUR = 'GUIDED_TOUR',
	OPERATING_HOURS = 'OPERATING_HOURS',
	FREE_CANCELLATION = 'FREE_CANCELLATION',
	EXTENDED_VALIDITY = 'EXTENDED_VALIDITY',
	FLEXIBLE_DURATION = 'FLEXIBLE_DURATION',
	DURATION = 'DURATION',
	AUDIO_GUIDE = 'AUDIO_GUIDE',
	MEALS_INCLUDED = 'MEALS_INCLUDED',
	TRANSFERS = 'TRANSFERS',
	HOTEL_PICKUP = 'HOTEL_PICKUP',
	FLEXIBLE_CANCELLATION = 'FLEXIBLE_CANCELLATION',
	GROUP_SIZE = 'GROUP_SIZE',
	BOOK_NOW_PAY_LATER = 'BOOK_NOW_PAY_LATER',
	DEX_AUDIO_GUIDE = 'DEX_AUDIO_GUIDE',
	AGE_LIMIT = 'AGE_LIMIT',
}

export type TComboDaySchedule = {
	poiName: string;
	operatingDaySchedules: TOperatingDaySchedule[];
};

export type TOperatingHoursTableInfo = {
	isCombo: boolean;
	daySchedules: TOperatingDaySchedule[] | TComboDaySchedule[];
};

export type TProductDescriptor = {
	code: ProductDescriptor;
	name: string;
	displayName?: string;
	description?: string;
	iconUrl?: string;
};

export type TProductOperatingScheduleInfo = {
	closestOpenDate: string;
	openingTime: string;
	closingTime: string;
	status: EProductOperatingScheduleStatus;
};

export enum EProductOperatingScheduleStatus {
	OPEN = 'OPEN',
	OPENS_ON = 'OPENS_ON',
	CLOSED = 'CLOSED',
}

export type TLongDescriptorData = {
	icon: React.ReactNode;
	label: string;
	labelColor?: string;
	subtext?: ReactNode;
	boldSubtext?: boolean;
	actionLabel?: string;
	action?: () => void;
	reversedColumn?: boolean;
	code?: string;
};

export type TDescriptorIconProps = {
	iconUrl?: string;
	fallbackIcon: (props: SVGProps<SVGSVGElement>) => ReactElement;
};
