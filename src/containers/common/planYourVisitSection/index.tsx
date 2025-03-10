import React, { useEffect, useRef, useState } from 'react';

import PoiMap from 'Components/common/poiMap';
import AmenitiesPanel from 'Components/common/poiTabPanels/amenities';
import EntrancesPanel from 'Components/common/poiTabPanels/entrances';
import RestrictionsPanel from 'Components/common/poiTabPanels/restrictions';
import TimingsPanel from 'Components/common/poiTabPanels/timings';
import { Tab, TabPanel, Tabs } from 'Components/common/tabs';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';
import { strings } from 'Constants/strings';

import { StyledContainer, StyledTab, StyledTabsContainer } from './styles';
import { type TPlanYourVisitSectionProps } from './types';

const PlanYourVisitSection = ({
	transportationOptions,
	amenities,
	accessibility,
	itemRestrictions,
	clothingRestrictions,
	guestRestrictions,
	entrances,
	timingNotes,
	poiOpSchedules,
	location,
	poiName,
	isPopupItem = false,
}: TPlanYourVisitSectionProps) => {
	const [activeTab, setActiveTab] = useState<number>(0);

	const ref = useRef<HTMLDivElement | null>(null);
	const isOnScreen = useOnScreen({ ref });
	const [isViewedEventTracked, setIsViewedEventTracked] = useState(false);

	useEffect(() => {
		if (!isViewedEventTracked && isOnScreen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: COLLECTION_PAGE.PLAN_YOUR_VISIT,
			});
			setIsViewedEventTracked(true);
		}
	}, [isOnScreen, isViewedEventTracked]);

	const TABS_DATA = [
		{
			value: 0,
			label: strings.GETTING_THERE,
			enLabel: COLLECTION_PAGE.GETTING_THERE_TAB,
			isValid: transportationOptions?.length > 0 && !!location,
			tabPanel: (
				<PoiMap
					poiName={poiName}
					location={location}
					transportationOptions={transportationOptions}
				/>
			),
		},
		{
			value: 1,
			label: strings.ENTRANCES,
			enLabel: COLLECTION_PAGE.ENTRANCES_TAB,
			isValid: entrances?.length > 0,
			tabPanel: <EntrancesPanel data={entrances} />,
		},
		{
			value: 2,
			label: strings.TIMINGS,
			enLabel: COLLECTION_PAGE.TIMINGS_TAB,
			isValid: poiOpSchedules && poiOpSchedules?.length > 0,
			tabPanel: (
				<TimingsPanel
					{...(poiOpSchedules && {
						data: {
							id: 'oh-table',
							name: poiName,
							operatingSchedules: poiOpSchedules,
						},
					})}
					description={timingNotes}
				/>
			),
		},
		{
			value: 3,
			label: strings.AMENITIES,
			enLabel: COLLECTION_PAGE.AMENITIES_TAB,
			isValid: amenities?.length > 0,
			tabPanel: (
				<AmenitiesPanel
					variant='blue'
					data={amenities}
					isPopupItem={isPopupItem}
				/>
			),
		},
		{
			value: 4,
			label: strings.ACCESSIBILITY,
			enLabel: COLLECTION_PAGE.ACCESSIBILITY_TAB,
			isValid: accessibility?.length > 0,
			tabPanel: (
				<AmenitiesPanel
					variant='purps'
					data={accessibility}
					isPopupItem={isPopupItem}
				/>
			),
		},
		{
			value: 5,
			label: strings.RESCTRICTED_ITEMS,
			enLabel: COLLECTION_PAGE.RESCTRICTED_ITEMS_TAB,
			isValid: itemRestrictions?.length > 0,
			tabPanel: <RestrictionsPanel data={itemRestrictions} />,
		},
		{
			value: 6,
			label: strings.GUEST_GUIDELINES,
			enLabel: COLLECTION_PAGE.GUEST_GUIDELINES_TAB,
			isValid: guestRestrictions?.length > 0,
			tabPanel: <RestrictionsPanel data={guestRestrictions} />,
		},
		{
			value: 7,
			label: strings.DRESS_CODE,
			enLabel: COLLECTION_PAGE.DRESS_CODE_TAB,
			isValid: clothingRestrictions?.length > 0,
			tabPanel: (
				<RestrictionsPanel
					heading={strings.NOT_ALLOWED}
					data={clothingRestrictions}
				/>
			),
		},
	];

	const filteredTabs = TABS_DATA.filter(tab => tab.isValid);
	const handleClick = (index: number) => {
		setActiveTab(index);
	};
	useEffect(() => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.PLAN_YOUR_VISIT_TAB_VIEWED,
			Section: filteredTabs[activeTab]?.enLabel,
		});
	}, [activeTab]);

	return (
		<StyledContainer ref={ref}>
			<StyledTabsContainer>
				<Tabs selectedTab={activeTab}>
					{filteredTabs?.map((tab, index) => (
						<Tab
							key={index}
							value={index}
							onClick={() => handleClick(index)}
						>
							<StyledTab
								className={index === 0 ? 'p-0' : ''}
								active={activeTab === index}
							>
								{tab.label}
							</StyledTab>
						</Tab>
					))}
				</Tabs>
			</StyledTabsContainer>

			{filteredTabs?.map((tab, index) => (
				<TabPanel
					key={index}
					active={activeTab === index}
					className='plan-your-visit-tab-panel'
				>
					{tab.tabPanel}
				</TabPanel>
			))}
		</StyledContainer>
	);
};

export default PlanYourVisitSection;
