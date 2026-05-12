import { useMemo } from 'react';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import { PageSection } from '@headout/espeon/components/common/PageSection';
import {
	AboutPoiSection as EspeonAboutPoiSection,
	type TAboutPoiSectionStrings,
} from '@headout/espeon/components/PoiComponents/AboutPoiSection';

import { AboutPoiSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/aboutPoiSection/components/AboutPoiSectionSkeletonWrapper';
import {
	getAboutPoiSectionHeading,
	getAboutPoiSectionStrings,
} from 'Containers/common/collectionsPage/components/aboutPoiSection/intlAdapter';
import { pageSectionOverrideStyles } from 'Containers/common/collectionsPage/components/aboutPoiSection/styles';
import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { trackSectionViews } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import type { TAboutPoiSectionProps } from './types';
import { extractAboutPoiData } from './utils';

export const AboutPoiSection = ({
	collectionId,
	fetchRef,
}: TAboutPoiSectionProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const intl = useIntlAdapter();
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	// Get collection from zustand store
	const collection = useZStore(
		state => state.collections[collectionId],
		shallow,
	);

	// Extract about POI data from collection and POIs
	const aboutPoiData = useMemo(() => {
		return extractAboutPoiData(collection, pois);
	}, [collection, pois]);

	// Generate heading from POI name
	const heading = useMemo(() => {
		const poiName = pois[0]?.name;
		return getAboutPoiSectionHeading(intl, poiName);
	}, [intl, pois]);

	const sectionOverrideStyles = pageSectionOverrideStyles.raw();

	const trackAboutPoiView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.ABOUT_POI,
		);
	}, []);

	const aboutPoiSectionStrings: TAboutPoiSectionStrings = useMemo(
		() => getAboutPoiSectionStrings(intl),
		[intl],
	);

	if (loading) {
		return <AboutPoiSectionSkeletonWrapper isMobile={isMobile} />;
	}

	if (!aboutPoiData) {
		return null;
	}

	return (
		<PageSection
			title={heading}
			showHeading={!!heading}
			trackingContext={{
				onSectionViewed: trackAboutPoiView,
			}}
			data-qa-marker='qaid-about-poi-section'
			data-qa-marker-title='qaid-heading-2'
			overrideStyles={sectionOverrideStyles}
		>
			<EspeonAboutPoiSection
				description={aboutPoiData.description}
				personaTags={aboutPoiData.personaTags}
				quickInfoPoints={aboutPoiData.quickInfoPoints}
				strings={aboutPoiSectionStrings}
			/>
		</PageSection>
	);
};
