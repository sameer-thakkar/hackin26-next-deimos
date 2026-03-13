import React from 'react';

import type { TTabData } from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';
import {
	AmenitiesPanel,
	EntrancesPanel,
	PoiMap,
	RestrictionsPanel,
} from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';

import { TimingsPanelWrapper } from 'Containers/common/collectionsPage/components/planYourVisitSection/components/TimingsPanelWrapper';

import { trackEvent } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import type { TPoiData } from './types';

export const TAB_VALUES = {
	GETTING_THERE: 0,
	ENTRANCES: 1,
	TIMINGS: 2,
	AMENITIES: 3,
	ACCESSIBILITY: 4,
	RESTRICTED_ITEMS: 5,
	GUEST_GUIDELINES: 6,
	DRESS_CODE: 7,
} as const;

export const OPERATING_HOURS_TABLE_ID = 'oh-table';

/**
 * Factory function to create tabs configuration based on POI data
 */
export const createTabsConfig = (
	poiData: TPoiData,
	isMobile = false,
): TTabData[] => {
	return [
		{
			value: TAB_VALUES.GETTING_THERE,
			label: strings.GETTING_THERE,
			enLabel: COLLECTION_PAGE.GETTING_THERE_TAB,
			isValid:
				!!poiData.transportationOptions?.length && !!poiData.location,
			tabPanel: (
				<PoiMap
					poiName={poiData.poiName}
					location={poiData.location}
					transportationOptions={poiData.transportationOptions}
					addressLabel={strings.ADDRESS}
					busStopLabel={strings.NEAREST_BUS_STOP}
					metroStationLabel={strings.NEAREST_METRO_STATION}
					tramStationLabel={strings.NEAREST_TRAM_STATION}
					trainStationLabel={strings.NEAREST_TRAIN_STATION}
					parkingLabel={strings.NEAREST_PARKING}
					trackingContext={{
						onMapPinHighlighted: ({ ranking, pinType }) => {
							scheduleIdleTask(() =>
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.MAP_PIN_HIGHLIGHTED,
									[ANALYTICS_PROPERTIES.RANKING]: ranking,
									[ANALYTICS_PROPERTIES.PIN_TYPE]: pinType,
								}),
							);
						},
						onMapLinkClicked: ({ ranking, pinType }) => {
							scheduleIdleTask(() =>
								trackEvent({
									eventName:
										ANALYTICS_EVENTS.MAP_LINK_CLICKED,
									[ANALYTICS_PROPERTIES.RANKING]: ranking,
									[ANALYTICS_PROPERTIES.PIN_TYPE]: pinType,
								}),
							);
						},
					}}
				/>
			),
		},
		{
			value: TAB_VALUES.ENTRANCES,
			label: strings.ENTRANCES,
			enLabel: COLLECTION_PAGE.ENTRANCES_TAB,
			isValid: !!poiData.entrances?.length,
			tabPanel: <EntrancesPanel data={poiData.entrances} />,
		},
		{
			value: TAB_VALUES.TIMINGS,
			label: strings.TIMINGS,
			enLabel: COLLECTION_PAGE.TIMINGS_TAB,
			isValid: !!poiData.poiOpSchedules?.length,
			tabPanel: (
				<TimingsPanelWrapper
					{...(poiData.poiOpSchedules && {
						data: {
							id: OPERATING_HOURS_TABLE_ID,
							name: poiData.poiName,
							operatingSchedules: poiData.poiOpSchedules as any,
						},
					})}
					description={poiData.timingNotes}
				/>
			),
		},
		{
			value: TAB_VALUES.AMENITIES,
			label: strings.AMENITIES,
			enLabel: COLLECTION_PAGE.AMENITIES_TAB,
			isValid: !!poiData.amenities?.length,
			tabPanel: (
				<AmenitiesPanel
					variant='blue'
					data={poiData.amenities}
					isMobile={isMobile}
					seeMoreLabel={strings.SEE_MORE}
				/>
			),
		},
		{
			value: TAB_VALUES.ACCESSIBILITY,
			label: strings.ACCESSIBILITY,
			enLabel: COLLECTION_PAGE.ACCESSIBILITY_TAB,
			isValid: !!poiData.accessibility?.length,
			tabPanel: (
				<AmenitiesPanel
					variant='purps'
					data={poiData.accessibility}
					isMobile={isMobile}
					seeMoreLabel={strings.SEE_MORE}
				/>
			),
		},
		{
			value: TAB_VALUES.RESTRICTED_ITEMS,
			label: strings.RESTRICTED_ITEMS,
			enLabel: COLLECTION_PAGE.RESTRICTED_ITEMS_TAB,
			isValid: !!poiData.itemRestrictions?.length,
			tabPanel: <RestrictionsPanel data={poiData.itemRestrictions} />,
		},
		{
			value: TAB_VALUES.GUEST_GUIDELINES,
			label: strings.GUEST_GUIDELINES,
			enLabel: COLLECTION_PAGE.GUEST_GUIDELINES_TAB,
			isValid: !!poiData.guestRestrictions?.length,
			tabPanel: <RestrictionsPanel data={poiData.guestRestrictions} />,
		},
		{
			value: TAB_VALUES.DRESS_CODE,
			label: strings.DRESS_CODE,
			enLabel: COLLECTION_PAGE.DRESS_CODE_TAB,
			isValid: !!poiData.clothingRestrictions?.length,
			tabPanel: (
				<RestrictionsPanel
					heading={strings.NOT_ALLOWED}
					data={poiData.clothingRestrictions}
				/>
			),
		},
	];
};
