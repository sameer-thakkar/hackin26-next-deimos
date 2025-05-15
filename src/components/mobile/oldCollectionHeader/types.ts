import type { SystemStyleObject } from '@headout/pixie/types';

import type { TOperatingSchedule } from 'Components/desktop/operatingHoursTable/type';

export interface TRatingsInfo {
	averageRating: number;
	ratingsCount: number;
}

export interface TOldCollectionHeaderProps {
	collectionDisplayName: string;
	subtext?: string;
	ratingsInfo?: TRatingsInfo;
	operatingSchedules?: TOperatingSchedule[];
	recommendedDuration?: string;
	poiName?: string;
	lang: string;
	stylesOverride?: {
		root?: SystemStyleObject;
	};
}

export interface TCollectionRatingProps {
	showCollectionRating: boolean;
	ratingsInfo?: TRatingsInfo;
}
