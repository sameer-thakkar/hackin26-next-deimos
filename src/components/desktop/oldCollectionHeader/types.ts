import type { TRatingsInfo } from 'Components/common/collectionRating/types';
import type { TOperatingSchedule } from 'Components/desktop/operatingHoursTable/type';

import { type Videos } from 'ReduxTypes/collection';

export interface TOldCollectionHeaderProps {
	collectionDisplayName: string;
	subtext?: string;
	heroImageUrl: string;
	videos?: Videos;
	ratingsInfo?: TRatingsInfo;
	operatingSchedules?: TOperatingSchedule[];
	recommendedDuration?: string;
	poiName?: string;
	lang: string;
}
