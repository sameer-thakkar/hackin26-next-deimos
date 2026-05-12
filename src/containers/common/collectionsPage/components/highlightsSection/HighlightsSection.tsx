import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import type { THighlight } from '@headout/espeon/components/PoiComponents/HighlightsSection';
import { HighlightsSection as EspeonHighlightsSection } from '@headout/espeon/components/PoiComponents/HighlightsSection';

import { HighlightsSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/highlightsSection/components/HighlightsSectionSkeletonWrapper';
import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackSectionViews } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import { highlightsSectionStyles } from './styles';
import type { THighlightsSectionProps } from './types';

export const HighlightsSection = ({
	collectionId,
	heading,
	isMobile = false,
	fetchRef,
}: THighlightsSectionProps) => {
	const intl = useIntlAdapter();
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	const styles = highlightsSectionStyles();

	const trackHighlightsView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.HIGHLIGHTS,
		);
	}, []);

	// Extract highlights from all POIs
	const highlightsList = useMemo(() => {
		const allHighlights: THighlight[] = [];

		pois.forEach(poi => {
			const highlights = poi.content?.data?.attractionAndMustSeeFeatures;
			if (highlights && Array.isArray(highlights)) {
				highlights.forEach(highlight => {
					if (highlight?.imageUrl) {
						allHighlights.push(highlight);
					}
				});
			}
		});

		return allHighlights;
	}, [pois]);

	if (loading) {
		return (
			<HighlightsSectionSkeletonWrapper
				isMobile={isMobile}
				cardCount={3}
			/>
		);
	}

	if (!highlightsList?.length) {
		return null;
	}

	return (
		<TrackScrollIntoView callback={trackHighlightsView}>
			<Box as='section' className={styles.root}>
				<EspeonHighlightsSection
					title={heading}
					highlights={highlightsList}
					isMobile={isMobile}
					seeMoreLabel={intl.t('SEE_MORE')}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};
