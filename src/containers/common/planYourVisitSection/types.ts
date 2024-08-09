import type {
	TPoiLocation,
	TTransportationOption,
} from 'Components/common/poiMap/types';
import {
	TAmenities,
	TEntrances,
	TRestrictions,
} from 'Components/common/poiTabPanels/types';
import { TOperatingHoursSchedule } from 'Components/desktop/operatingHoursTable/type';

export type TPlanYourVisitSectionProps = {
	transportationOptions: TTransportationOption[];
	amenities: TAmenities[];
	accessibility: TAmenities[];
	itemRestrictions: TRestrictions[];
	clothingRestrictions: TRestrictions[];
	guestRestrictions: TRestrictions[];
	entrances: TEntrances[];
	timingNotes?: string;
	poiOpSchedules?: TOperatingHoursSchedule[];
	location: TPoiLocation;
	poiName: string;
};
