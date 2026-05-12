import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import {
	WhyVisitSection as EspeonWhyVisitSection,
	WhyVisitSectionSkeleton,
} from '@headout/espeon/components/PoiComponents/WhyVisitSection';

import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackSectionViews } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import type { TWhyVisitSectionProps } from './types';

export const WhyVisitSection = ({
	collectionId,
	isMobile = false,
	fetchRef,
}: TWhyVisitSectionProps) => {
	const intl = useIntlAdapter();
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	const trackWhyVisitView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.WHY_VISIT,
		);
	}, []);

	// Extract top reasons to visit from all POIs
	const reasonsList = useMemo(() => {
		const allReasons: { heading: string; description: string }[] = [];

		pois.forEach(poi => {
			const topReasonsToVisits = poi.content?.data?.topReasonsToVisits;
			if (topReasonsToVisits && Array.isArray(topReasonsToVisits)) {
				topReasonsToVisits.forEach(reason => {
					if (reason?.heading && reason?.description) {
						allReasons.push({
							heading: reason.heading,
							description: reason.description,
						});
					}
				});
			}
		});

		return allReasons;
	}, [pois]);

	// Generate heading from POI name
	const heading = useMemo(() => {
		const poiName = pois[0]?.name;
		return poiName
			? intl.formatMessage('WHY_VISIT_POI_NAME', poiName)
			: undefined;
	}, [intl, pois]);

	if (loading) {
		return <WhyVisitSectionSkeleton isMobile={isMobile} cardCount={3} />;
	}

	if (!reasonsList?.length || !heading) {
		return null;
	}

	return (
		<TrackScrollIntoView callback={trackWhyVisitView}>
			<Box as='section'>
				<EspeonWhyVisitSection
					title={heading}
					reasonsList={reasonsList}
					isMobile={isMobile}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};
