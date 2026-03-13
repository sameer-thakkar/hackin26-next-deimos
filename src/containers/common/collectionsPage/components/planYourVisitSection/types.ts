import type { MutableRefObject } from 'react';
import type {
	TContentItem,
	TContentItemWithImage,
	TContentItemWithPlaceholder,
	TPoiLocation,
	TPoiOperatingSchedule,
	TPoiTransportation,
} from 'Zustand/entityTypes/poi';

export type TPlanYourVisitSectionProps = {
	/** Collection ID to fetch POI data from */
	collectionId: string;
	/** Section heading to display */
	heading?: string;
	/** Whether component is in mobile view */
	isMobile?: boolean;
	/** Optional fetch ref to prevent duplicate fetches */
	fetchRef?: MutableRefObject<boolean>;
};

export type TPoiData = {
	transportationOptions: TPoiTransportation[];
	amenities: TContentItem[];
	accessibility: TContentItem[];
	itemRestrictions: TContentItem[];
	clothingRestrictions: TContentItem[];
	guestRestrictions: TContentItemWithPlaceholder[];
	entrances: TContentItemWithImage[];
	timingNotes?: string;
	poiOpSchedules: TPoiOperatingSchedule[];
	location: TPoiLocation;
	poiName: string;
};
