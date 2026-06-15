import { useCallback, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';
import type { TCollection } from 'Zustand/entityTypes/collection';
import { shallow } from 'zustand/shallow';
import { COLLECTION_STORE_KEYS } from 'Zustand/slices/collectionList';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box } from '@headout/eevee';
import { CollectionBasicInfoCard } from '@headout/espeon/components/CollectionBasicInfoCard';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import {
	Swiper,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';
import { NavigationButtons } from '@headout/espeon/components/common/NavigationButtons';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import { useSwiperArrows } from '@headout/espeon/hooks/useSwiperArrows';
import { token } from '@headout/pixie/tokens';

import { useAppSelector } from 'Hooks/useAppSelector';
import { useFetchQuery } from 'Hooks/useFetchQuery';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { scheduleIdleTask } from 'Utils/deferUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	isBot,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	COLLECTION_PAGE,
} from 'Constants/analytics';

import { SimilarCollectionsSectionSkeleton } from './components/SimilarCollectionsSectionSkeleton';
import {
	collectionCardOverrideStyles,
	pageSectionHeadingRightElementStyles,
	pageSectionOverrideStyles,
	similarCollectionsSectionStyles,
	swiperOverrideStyles,
} from './styles';
import type { TSimilarCollectionsSectionProps } from './types';

export const SimilarCollectionsSection = ({
	collectionId,
	heading,
	isMobile = false,
	secondaryCityCode,
}: TSimilarCollectionsSectionProps) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(getCurrentLanguageCode);
	const currencyCode = useAppSelector(getCurrentCurrency);
	const isBotRequest = useAppSelector(isBot);
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const router = useRouter();
	const { onSlideChanged, showLeftArrow, showRightArrow } = useSwiperArrows();
	const currenciesMap = useAppSelector(getCurrenciesMap);

	const currencyList = useMemo(
		() => Object.keys(currenciesMap).map(key => currenciesMap[key]),
		[currenciesMap],
	);

	// Get collection IDs from store
	const collectionIds = useZStore(
		state =>
			state.collectionList[COLLECTION_STORE_KEYS.SIMILAR_COLLECTIONS]?.[
				collectionId
			],
	);

	// Get dataLoaded flag from store
	const dataLoaded = useZStore(
		state =>
			state.collectionListDataLoaded[
				`${COLLECTION_STORE_KEYS.SIMILAR_COLLECTIONS}:${collectionId}`
			] ?? false,
	);

	const limitedCollectionIds = useMemo(
		() => collectionIds?.slice(0, 10) ?? [],
		[collectionIds],
	);

	// Get collections from store
	const collectionsArray = useZStore(
		state =>
			limitedCollectionIds
				.map((id: string) => state.collections[id])
				.filter(Boolean)
				.filter(collection => collection.id !== Number(collectionId)),
		shallow,
	);

	const loadSimilarCollectionsByCollectionId = useZStore(
		state => state.loadSimilarCollectionsByCollectionId,
	);

	const { loading, error } = useFetchQuery(
		[collectionId, lang, currencyCode, secondaryCityCode ?? ''],
		() =>
			loadSimilarCollectionsByCollectionId({
				collectionId,
				language: lang,
				currency: currencyCode,
				limit: 10,
				secondaryCityCode,
			}),
		{ enabled: !isBotRequest && !dataLoaded },
	);

	const trackSimilarCollectionsView = useMemo(() => {
		return trackSectionViews(
			ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			COLLECTION_PAGE.SIMILAR_THINGS_TO_DO,
		);
	}, []);

	const handleCardClick = useCallback(
		(collection: TCollection, index: number) => {
			const { urlSlug, id, displayName } = collection;
			scheduleIdleTask(() =>
				trackEvent({
					eventName: ANALYTICS_EVENTS.COLLECTION_CARD_CLICKED,
					[ANALYTICS_PROPERTIES.SECTION]:
						COLLECTION_PAGE.SIMILAR_THINGS_TO_DO,
					[ANALYTICS_PROPERTIES.COLLECTION_ID]: id,
					[ANALYTICS_PROPERTIES.COLLECTION_NAME]: displayName,
					[ANALYTICS_PROPERTIES.RANKING]: index + 1,
				}),
			);
			if (!urlSlug) return;
			if (isMobile) {
				router.push(urlSlug);
			} else {
				window.open(urlSlug, '_blank');
			}
		},
		[isMobile, router],
	);

	const rightSectionStyles = pageSectionHeadingRightElementStyles();
	const styles = similarCollectionsSectionStyles();

	const PageSectionHeadingRightElement = useMemo(() => {
		const handlePrevSlide = () => {
			swiperRef.current?.prevSlide();
		};
		const handleNextSlide = () => {
			swiperRef.current?.nextSlide();
		};

		return (
			<Box className={rightSectionStyles.root}>
				<Conditional if={!isMobile}>
					<NavigationButtons
						disableLeftArrow={!showLeftArrow}
						disableRightArrow={!showRightArrow}
						prevSlide={handlePrevSlide}
						nextSlide={handleNextSlide}
						size='large'
					/>
				</Conditional>
			</Box>
		);
	}, [showLeftArrow, showRightArrow, rightSectionStyles.root, isMobile]);

	if (loading || !dataLoaded) {
		return <SimilarCollectionsSectionSkeleton isMobile={isMobile} />;
	}

	if (error || !collectionsArray?.length) {
		return null;
	}

	return (
		<Box as='section' className={styles.bgContainer}>
			<PageSection
				title={heading}
				trackingContext={{
					onSectionViewed: trackSimilarCollectionsView,
				}}
				data-qa-marker='qaid-similar-collections-section'
				data-qa-marker-title='qaid-heading-2'
				overrideStyles={pageSectionOverrideStyles}
				headingRightElement={PageSectionHeadingRightElement}
			>
				<Swiper
					slidesToShow={isMobile ? 2.4 : 6}
					slidesToScrollBy={isMobile ? 1 : 6}
					nextPrevControls='hide'
					isMobile={isMobile}
					swiperRef={swiperRef}
					onSlideChanged={onSlideChanged}
					slideFocusable={false}
					slideOverrideStyles={swiperOverrideStyles.slide}
					rootOverrideStyles={swiperOverrideStyles.root}
					wrapperOverrideStyles={swiperOverrideStyles.wrapper}
					slideGap={token('spacing.space.16')}
					{...(isMobile && {
						slideWidth: 'variable',
						scrollEdgeInset: token('spacing.space.16'),
					})}
				>
					{collectionsArray.map((collection, index) => (
						<Box key={collection.id} className={styles.slide}>
							<CollectionBasicInfoCard
								collection={collection}
								currencyList={currencyList}
								lang={lang}
								showRating={isMobile}
								onClick={() =>
									handleCardClick(collection, index)
								}
								pricePrefix={intl.t('FROM')}
								isBot={isBotRequest}
								overrideStyles={collectionCardOverrideStyles}
							/>
						</Box>
					))}
				</Swiper>
			</PageSection>
		</Box>
	);
};
