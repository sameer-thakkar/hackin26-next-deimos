import { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import {
	type TSwiperProps,
	type TSwiperRefActions,
} from '@headout/espeon/components/common/CustomSwiper';
import { VerticalProductCard } from '@headout/espeon/components/VerticalProductCard';
import { useSwiperArrows } from '@headout/espeon/hooks/useSwiperArrows';
import type { TProductCard } from '@headout/espeon/types';
import { tranformProductListResponseToProductCard } from '@headout/espeon/utils/product';

import {
	childCollectionSectionStylesRecipe,
	swiperWrapperOverrideStyles,
	verticalProductCardRootOverrideStyles,
} from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection/styles';
import type { TChildCollectionSectionProps } from 'Containers/common/entertainmentCollectionPage/components/childCollectionSection/types';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent } from 'Utils/analytics';
import { getCurrenciesMap, getProductCard } from 'Utils/stateUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { strings } from 'Constants/strings';

const NavigationButtons = dynamic(() =>
	import(
		/* webpackChunkName: "NavigationButtons" */ '@headout/espeon/components/common/NavigationButtons'
	).then(mod => mod.NavigationButtons),
);

const Swiper = dynamic(() =>
	import(
		/* webpackChunkName: "Swiper" */ '@headout/espeon/components/common/CustomSwiper'
	).then(mod => mod.Swiper),
);

const ChildCollectionSection = ({
	sectionData,
	isMobile = false,
	lang,
	rank,
}: TChildCollectionSectionProps) => {
	const router = useRouter();
	const swiperRef = useRef<TSwiperRefActions | null>(null);
	const containerRef = useRef<HTMLDivElement | null>(null);
	const currenciesMap = useSelector(state => getCurrenciesMap(state));
	const { title, tourGroups } = sectionData;
	const isFirstView = useOnScreen({
		ref: containerRef,
		disconnectAfterOneIntersection: true,
	});

	const productCardsData = useSelector(state => {
		return tourGroups.map(({ id }) => {
			const productData = getProductCard(state, id); // TODO: change this to getProductCardV2 when api is migrated
			return tranformProductListResponseToProductCard(productData, lang);
		});
	});
	const { showLeftArrow, showRightArrow, onSlideChanged } = useSwiperArrows();

	const swiperOptions: Omit<TSwiperProps, 'children'> = {
		slidesToShow: isMobile ? 2 : 6,
		slidesToScrollBy: 6,
		isMobile,
		nextPrevControls: 'hide',
		onSlideChanged,
		variant: { consumer: 'entertainmentCollectionCarousel' },
		wrapperOverrideStyles: swiperWrapperOverrideStyles,
		swiperRef,
		...(isMobile && {
			disableSnap: true,
		}),
	};

	const handleProductCardClick = (product: TProductCard) => {
		const url = product.urlSlug ? product.urlSlug : `/tour/${product.id}`;
		if (!isMobile) {
			window.open(url, '_blank');
		} else {
			router.push(url);
		}
	};

	useEffect(() => {
		if (!isFirstView) return;

		trackEvent({
			eventName: ANALYTICS_EVENTS.COLLECTION_PAGE_SECTION_VIEWED,
			[ANALYTICS_PROPERTIES.SECTION]: title,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
		});
	}, [isFirstView]);

	const shouldShowNavigationButtons =
		!isMobile && productCardsData?.length > swiperOptions.slidesToShow!;

	const styles = childCollectionSectionStylesRecipe();

	return (
		<div className={styles.root} ref={containerRef}>
			<div className={styles.titleContainer}>
				<Text
					as='h3'
					textStyle={isMobile ? 'heading.regular' : 'display.xs'}
					color='semantic.text.grey.2'
				>
					{title}
				</Text>
				<Conditional if={shouldShowNavigationButtons}>
					<NavigationButtons
						showLeftArrow={showLeftArrow}
						showRightArrow={showRightArrow}
						size='large'
						prevSlide={swiperRef.current?.prevSlide}
						nextSlide={swiperRef.current?.nextSlide}
					/>
				</Conditional>
			</div>
			<Conditional if={!!productCardsData?.length}>
				<Swiper {...swiperOptions}>
					{productCardsData?.map(productCard => (
						<VerticalProductCard
							key={`verticalProductCard-${productCard.id}`}
							product={productCard}
							lang={lang}
							pricingLabels={{
								from: strings.FROM,
								offPercentage: strings.HOHO.OFF_PERCENT,
								cashbackText: strings.GET_CASHBACK,
								priceVariesByGroupSize:
									strings.PRICE_VARIES_BY_GROUP_SIZE,
							}}
							labels={{
								NEW: strings.CMN_NEW,
								OPENING_ON:
									strings.ENTERTAINMENT_COLLECTIONS
										.OPENING_ON,
							}}
							overrideStyles={{
								root: verticalProductCardRootOverrideStyles,
							}}
							isMobile={isMobile}
							currenciesMap={currenciesMap}
							onClick={handleProductCardClick}
						/>
					))}
				</Swiper>
			</Conditional>
		</div>
	);
};

export default ChildCollectionSection;
