import { memo, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import VerticalCollectionCardSkeleton from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/components/verticalCollectionsSkeleton';
import { useActiveCard } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/hooks/useActiveCard';
import { useCollectionVisibility } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/hooks/useCollectionVisibility';
import { useContainerVisible } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/hooks/useContainerVisible';
import { useFetchCollectionProducts } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/hooks/useFetchCollectionProducts';
import { verticalCollectionsCardsStyles } from 'Components/mobile/topAttractionSectionV2/components/verticalCollectionsCards/styles';
import type { TCollectionsArray } from 'Components/mobile/topAttractionSectionV2/types';

import { createSanitisedIdentifer } from 'Utils/gen';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const TrackableViewportCta = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-attractions-trackable-cta" */
			'Components/mobile/topAttractionSectionV2/components/trackableViewportCta'
		),
);

const VerticalCollectionCard = dynamic(
	() =>
		import(
			/* webpackChunkName: "mobile-attractions-vertical-collection-card" */
			'Components/mobile/topAttractionSectionV2/components/verticalCollectionCard'
		),
);

const VerticalCollectionCards = ({
	filteredCollections,
	cityCode,
	lang,
	allPlacesToVisitURL,
}: {
	filteredCollections: TCollectionsArray;
	cityCode: string;
	lang: string;
	allPlacesToVisitURL: string;
}) => {
	const styles = verticalCollectionsCardsStyles();
	const collectionsWrapperRef = useRef<HTMLDivElement>(null);
	const showMoreCtaRef = useRef<HTMLButtonElement>(null);
	const sectionHeading = strings.TOP_10_TRENDING_THINGS_TO_DO;
	const areCardsVisible = useContainerVisible(collectionsWrapperRef);

	const totalCollections = useMemo(
		() => filteredCollections?.length ?? 0,
		[filteredCollections],
	);

	const {
		visibleCollectionsCnt,
		isSeeAllLabelVisible,
		ctaLabel,
		handleShowMoreClick,
		hideCta,
	} = useCollectionVisibility(
		totalCollections,
		cityCode,
		lang,
		allPlacesToVisitURL,
	);

	const { activeCardIndex, handleCollectionCardClick } = useActiveCard();

	const { isFetching: isFetchingProducts } =
		useFetchCollectionProducts(filteredCollections);

	return (
		<div
			ref={collectionsWrapperRef}
			className={styles.verticalCarousel}
			data-qa-marker='qaid-vertical-collections-carousel-wrapper'
		>
			<RenderOneOf
				positionalConditions={[isFetchingProducts, !isFetchingProducts]}
			>
				<div
					className={styles.skeletonContainer}
					data-qa-marker='qaid-vertical-collections-carousel-skeleton-container'
				>
					{Array(4)
						.fill(null)
						.map((_, index) => (
							<VerticalCollectionCardSkeleton
								rank={index}
								key={index}
							/>
						))}
				</div>
				{filteredCollections
					?.slice(0, visibleCollectionsCnt)
					?.map((collection: any, index: number) => (
						<div
							key={collection.id}
							data-qa-marker='qaid-vertical-collections-carousel-card-wrapper'
						>
							<VerticalCollectionCard
								index={index}
								lang={lang}
								collectionInfo={collection}
								parentIdentifier={createSanitisedIdentifer(
									sectionHeading,
								)}
								variant='top-attraction'
								handleCardClick={event =>
									handleCollectionCardClick(event, index)
								}
								isExperienceCardsVisible={
									index === activeCardIndex
								}
							/>
						</div>
					))}
			</RenderOneOf>

			<Conditional
				if={!hideCta && areCardsVisible && totalCollections > 0}
			>
				<TrackableViewportCta
					ctaRef={showMoreCtaRef}
					trackEventsData={{
						cityCode,
						lang,
						eventName: isSeeAllLabelVisible
							? ANALYTICS_EVENTS.SEE_ALL_COLLECTIONS_CTA_VIEWED
							: ANALYTICS_EVENTS.SEE_MORE_COLLECTIONS_CTA_VIEWED,
					}}
				>
					<button
						ref={showMoreCtaRef}
						onClick={handleShowMoreClick}
						className={styles.seeAllCta}
						data-qa-marker='qaid-vertical-collections-carousel-see-all-button'
					>
						{ctaLabel}
					</button>
				</TrackableViewportCta>
			</Conditional>
		</div>
	);
};

export default memo(VerticalCollectionCards);
