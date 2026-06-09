import { useEffect, useMemo, useRef } from 'react';
import { useRouter } from 'next/router';

import { Box, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import {
	Swiper,
	type TSwiperProps,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';
import { EImageFetchPriority } from '@headout/espeon/components/common/Image';
import { NavigationButtons } from '@headout/espeon/components/common/NavigationButtons';
import { VerticalProductCard } from '@headout/espeon/components/VerticalProductCard';
import { getLanguage } from '@headout/espeon/constants/localisation';
import { useSwiperArrows } from '@headout/espeon/hooks/useSwiperArrows';
import type { TProductCard } from '@headout/espeon/types';

import {
	childCollectionSectionStylesRecipe,
	swiperWrapperOverrideStyles,
	verticalProductCardPosterOverrideStyles,
	verticalProductCardRootOverrideStyles,
} from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection/styles';
import type { TChildCollectionSectionProps } from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection/types';
import {
	CHILD_COLLECTION_SECTION_DEFAULT_LIMIT,
	CHILD_COLLECTION_SECTION_PREFETCH_THRESHOLD,
	CHILD_COLLECTION_SECTION_SLIDES_TO_SCROLL_BY,
	CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW,
	QAID_CHILD_COLLECTION_SECTION_TITLE,
} from 'Containers/common/entertainmentCollectionPage/constants';
import { useSectionProducts } from 'Containers/common/entertainmentCollectionPage/hooks/useSectionProducts';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import { ChildCollectionSectionSkeleton } from './ChildCollectionSectionSkeleton';

export const ChildCollectionSection = ({
	collectionId,
	sectionMetadata,
	isMobile = false,
	lang,
	rank,
}: TChildCollectionSectionProps) => {
	const intl = useIntlAdapter();
	const router = useRouter();
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const containerRef = useRef<HTMLDivElement | null>(null);
	const currenciesMap = useAppSelector(state => getCurrenciesMap(state));
	const { displayName: title } = sectionMetadata;
	const isFirstView = useOnScreen({
		ref: containerRef,
		disconnectAfterOneIntersection: true,
	});

	// Fetch products from Zustand store with pagination support using useSectionProducts
	const {
		productList,
		isLoading,
		hasError,
		isEmpty,
		prefetch,
		shouldPrefetch,
	} = useSectionProducts(sectionMetadata, collectionId, {
		pageSize: CHILD_COLLECTION_SECTION_DEFAULT_LIMIT,
		prefetchThreshold: CHILD_COLLECTION_SECTION_PREFETCH_THRESHOLD,
	});

	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	// Handle slide change and prefetch logic
	const handleSlideChange = (props: TSwiperSlideChangedCbProps) => {
		onSlideChanged(props);

		// Check if we should prefetch the next page (silent background fetch)
		// Use index if available, otherwise default to 0
		const currentIndex = props.index ?? 0;
		const slidesToShow = isMobile
			? CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.mobile
			: CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.desktop;

		if (shouldPrefetch(currentIndex, slidesToShow)) {
			prefetch();
		}
	};

	const swiperOptions: Omit<TSwiperProps, 'children'> = {
		slidesToShow: isMobile
			? CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.mobile
			: CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.desktop,
		slidesToScrollBy: CHILD_COLLECTION_SECTION_SLIDES_TO_SCROLL_BY,
		isMobile,
		nextPrevControls: 'hide',
		onSlideChanged: handleSlideChange,
		variant: { consumer: 'entertainmentCollectionCarousel' },
		wrapperOverrideStyles: swiperWrapperOverrideStyles,
		swiperRef,
		...(isMobile && {
			disableSnap: true,
		}),
		...(!isMobile && {
			slidesToShow: CHILD_COLLECTION_SECTION_SLIDES_TO_SHOW.desktop,
		}),
	};

	const handleProductCardClick = ({ urlSlug }: TProductCard) => {
		if (!urlSlug) return;

		if (!isMobile) {
			window.open(urlSlug, '_blank');
		} else {
			router.push(urlSlug);
		}
	};

	useEffect(() => {
		if (!isFirstView) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: title,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
		});
	}, [isFirstView, title, rank]);

	const pricingLabels = useMemo(() => {
		return {
			from: intl.t('FROM'),
			offPercentage: intl.t('HOHO.OFF_PERCENT'),
			cashbackText: intl.t('GET_CASHBACK'),
		};
	}, [intl]);

	const labels = useMemo(() => {
		return {
			NEW: intl.t('CMN_NEW'),
			OPENING_ON: intl.t('ENTERTAINMENT_COLLECTIONS.OPENING_ON'),
		};
	}, [intl]);

	if (hasError || isEmpty) return null;

	const shouldShowNavigationButtons =
		!isMobile && productList?.length > swiperOptions.slidesToShow!;

	const styles = childCollectionSectionStylesRecipe();

	return (
		<Box className={styles.root} ref={containerRef as any}>
			<Box className={styles.titleContainer}>
				<Text
					as='h3'
					textStyle={isMobile ? 'heading.regular' : 'display.xs'}
					color='semantic.text.grey.2'
					data-qa-marker={QAID_CHILD_COLLECTION_SECTION_TITLE}
				>
					{title}
				</Text>
				<Conditional if={shouldShowNavigationButtons}>
					<NavigationButtons
						disableLeftArrow={!showLeftArrow}
						disableRightArrow={!showRightArrow}
						size='large'
						prevSlide={() => swiperRef.current?.prevSlide()}
						nextSlide={() => swiperRef.current?.nextSlide()}
					/>
				</Conditional>
			</Box>
			<Conditional if={isLoading}>
				<ChildCollectionSectionSkeleton
					showTitle={false}
					isMobile={isMobile}
				/>
			</Conditional>
			<Conditional if={!isLoading && !!productList?.length}>
				<Swiper {...swiperOptions}>
					{productList?.map(productCard => (
						<VerticalProductCard
							key={`verticalProductCard-${productCard.id}`}
							product={productCard}
							lang={getLanguage(lang)}
							pricingLabels={pricingLabels}
							labels={labels}
							overrideStyles={{
								root: verticalProductCardRootOverrideStyles,
								poster: verticalProductCardPosterOverrideStyles,
							}}
							isMobile={isMobile}
							currenciesMap={currenciesMap}
							onClick={handleProductCardClick}
							imagePriority={EImageFetchPriority.Low}
						/>
					))}
				</Swiper>
			</Conditional>
		</Box>
	);
};
