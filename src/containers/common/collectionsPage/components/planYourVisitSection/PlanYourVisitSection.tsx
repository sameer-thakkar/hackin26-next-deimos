import { useMemo } from 'react';
import { useSelector } from 'react-redux';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import type { TTabData } from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';
import { PlanYourVisitSection as EspeonPlanYourVisitSection } from '@headout/espeon/components/PoiComponents/PlanYourVisitSection';

import { PlanYourVisitSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/planYourVisitSection/components/PlanYourVisitSectionSkeletonWrapper';
import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import { createTabsConfig } from './constants';
import { pageSectionOverrideStyles } from './styles';
import type { TPlanYourVisitSectionProps, TPoiData } from './types';

export const PlanYourVisitSection = ({
	collectionId,
	heading,
	isMobile = false,
	fetchRef,
}: TPlanYourVisitSectionProps) => {
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	const sectionOverrideStyles = pageSectionOverrideStyles.raw();

	const trackPlanYourVisitView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.PLAN_YOUR_VISIT,
		);
	}, []);

	// Extract data from first POI
	const poiData: TPoiData | null = useMemo(() => {
		if (!pois || pois.length === 0) return null;

		const poi = pois[0];

		return {
			transportationOptions:
				poi.content?.data?.transportationOptions || [],
			amenities: poi.content?.data?.amenities || [],
			accessibility: poi.content?.data?.accessibility || [],
			itemRestrictions: poi.content?.data?.itemRestrictions || [],
			clothingRestrictions: poi.content?.data?.clothingRestrictions || [],
			guestRestrictions: poi.content?.data?.guestRestrictions || [],
			entrances: poi.content?.data?.entrances || [],
			timingNotes: poi.content?.data?.timingNotes,
			poiOpSchedules: poi.operatingSchedules,
			location: poi.location,
			poiName: poi.name || '',
		};
	}, [pois]);

	// Build tabs configuration
	const tabs = useMemo(
		() => (poiData ? createTabsConfig(poiData, isMobile) : []),
		// eslint-disable-next-line react-hooks/exhaustive-deps -- lang triggers re-evaluation of translated strings inside createTabsConfig
		[poiData, isMobile, lang],
	);

	const validTabs = useMemo(
		() => tabs.filter((tab: TTabData) => tab.isValid),
		[tabs],
	);

	const handleTabChange = (_index: number, tabLabel: string) => {
		scheduleIdleTask(() =>
			trackEvent({
				eventName: ANALYTICS_EVENTS.PLAN_YOUR_VISIT_TAB_VIEWED,
				[ANALYTICS_PROPERTIES.SECTION]: tabLabel,
			}),
		);
	};

	if (loading) {
		return <PlanYourVisitSectionSkeletonWrapper isMobile={isMobile} />;
	}

	if (!validTabs.length) {
		return null;
	}

	return (
		<PageSection
			title={heading}
			showHeading={!!heading}
			trackingContext={{
				onSectionViewed: trackPlanYourVisitView,
			}}
			data-qa-marker='qaid-plan-your-visit-section'
			data-qa-marker-title='qaid-heading-2'
			overrideStyles={sectionOverrideStyles}
		>
			<EspeonPlanYourVisitSection
				tabs={validTabs}
				isMobile={isMobile}
				onTabChange={handleTabChange}
			/>
		</PageSection>
	);
};
