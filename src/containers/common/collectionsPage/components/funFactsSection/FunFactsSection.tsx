import { useMemo } from 'react';

import { Box } from '@headout/eevee';
import { FunFactsSection as EspeonFunFactsSection } from '@headout/espeon/components/PoiComponents/FunFactsSection';

import { FunFactsSectionSkeletonWrapper } from 'Containers/common/collectionsPage/components/funFactsSection/components/FunFactsSectionSkeletonWrapper';
import { usePoisByCollectionId } from 'Containers/common/collectionsPage/hooks/usePoisByCollectionId';

import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';

import { trackSectionViews } from 'Utils/analytics';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, COLLECTION_PAGE } from 'Constants/analytics';

import { funFactsSectionStyles } from './styles';
import type { TFunFactsSectionProps } from './types';

export const FunFactsSection = ({
	collectionId,
	heading,
	isMobile = false,
	fetchRef,
}: TFunFactsSectionProps) => {
	const intl = useIntlAdapter();
	const { pois, loading } = usePoisByCollectionId({
		collectionId,
		content: true,
		location: true,
		operatingSchedules: true,
		fetchRef,
	});

	const styles = funFactsSectionStyles();

	const trackFunFactsView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.DID_YOU_KNOW,
		);
	}, []);

	// Extract fun facts from all POIs
	const funFactsList = useMemo(() => {
		const allFacts: string[] = [];

		pois.forEach(poi => {
			const facts = poi.content?.data?.facts;
			if (facts && Array.isArray(facts)) {
				facts.forEach(fact => {
					if (fact?.content) {
						allFacts.push(fact.content);
					}
				});
			}
		});

		return allFacts;
	}, [pois]);

	if (loading) {
		return (
			<FunFactsSectionSkeletonWrapper isMobile={isMobile} cardCount={3} />
		);
	}

	if (!funFactsList?.length) {
		return null;
	}

	return (
		<TrackScrollIntoView callback={trackFunFactsView}>
			<Box as='section' className={styles.root}>
				<EspeonFunFactsSection
					title={heading}
					funFacts={funFactsList}
					isMobile={isMobile}
					seeMoreLabel={intl.t('SEE_MORE')}
				/>
			</Box>
		</TrackScrollIntoView>
	);
};
