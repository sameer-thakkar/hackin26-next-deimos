import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import { ProTipsSection as EspeonProTipsSection } from '@headout/espeon/components/PoiComponents/ProTipsSection';

import { ProTipsSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/proTipsSection/components/ProTipsSectionSkeletonWrapper';
import { proTipsSectionStyles } from 'Containers/common/collectionsPage/components/proTipsSection/styles';
import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackSectionViews } from 'Utils/analytics';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import type { TProTipsSectionProps } from './types';

export const ProTipsSection = ({
	collectionId,
	heading,
	isMobile = false,
	fetchRef,
}: TProTipsSectionProps) => {
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	const styles = proTipsSectionStyles();

	const trackProTipsView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.PRO_TIPS,
		);
	}, []);

	// Extract visiting tips from all POIs
	const tipsList = useMemo(() => {
		const allTips: { content: string }[] = [];

		pois.forEach(poi => {
			const visitingTips = poi.content?.data?.visitingTips;
			if (visitingTips && Array.isArray(visitingTips)) {
				visitingTips.forEach(tip => {
					if (tip?.content) {
						allTips.push({ content: tip.content });
					}
				});
			}
		});

		return allTips;
	}, [pois]);

	if (loading) {
		return (
			<ProTipsSectionSkeletonWrapper isMobile={isMobile} cardCount={3} />
		);
	}

	if (!tipsList?.length) {
		return null;
	}

	return (
		<TrackScrollIntoView callback={trackProTipsView}>
			<Box as='section' data-section='pro-tips' className={styles.root}>
				<EspeonProTipsSection
					title={heading}
					tips={tipsList}
					isMobile={isMobile}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};
