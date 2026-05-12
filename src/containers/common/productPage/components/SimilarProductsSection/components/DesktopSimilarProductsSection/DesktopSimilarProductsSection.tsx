import { memo, useRef } from 'react';
import dynamic from 'next/dynamic';

import { Box } from '@headout/eevee';
import type { TSwiperRefActions } from '@headout/espeon/components/common/CustomSwiper';

import { QA_MARKERS } from 'Containers/common/productPage/components/SimilarProductsSection/constants';

import Conditional from 'Components/common/conditional';
import FeedSectionHeader from 'Components/common/feedSectionHeader';
import NavigationButtons from 'Components/desktop/navigationButtons';

import { useSwiperArrows } from 'Hooks/useSwiperArrows';

import { desktopSectionContainerStyles, desktopWrapperStyles } from './styles';
import type { TDesktopSimilarProductsSectionProps } from './types';

const ProductCardList = dynamic(
	() =>
		import(
			/* webpackChunkName: 'ProductCardList' */ 'Components/common/productCardList'
		),
);

export const DesktopSimilarProductsSection = memo(
	({
		parentIdentifier,
		similarExperiencesTitle,
		similarProductIds,
	}: TDesktopSimilarProductsSectionProps) => {
		const productCarouselRef = useRef<TSwiperRefActions>(null);
		const { showLeftArrow, showRightArrow, onSlideChanged } =
			useSwiperArrows();

		return (
			<Box
				as='div'
				className={desktopSectionContainerStyles}
				data-qa-marker={QA_MARKERS.SIMILAR_PRODUCTS}
			>
				<Box as='div' className={desktopWrapperStyles}>
					<FeedSectionHeader
						headingType='h2'
						title={similarExperiencesTitle}
					>
						<Conditional if={similarProductIds.length > 4}>
							<NavigationButtons
								showLeftArrow={showLeftArrow}
								showRightArrow={showRightArrow}
								prevSlide={
									productCarouselRef.current?.prevSlide
								}
								nextSlide={
									productCarouselRef.current?.nextSlide
								}
							/>
						</Conditional>
					</FeedSectionHeader>
					<ProductCardList
						productIds={similarProductIds}
						showCityName={false}
						elementsToShow={4}
						elementsToSlide={2}
						productCarouselRef={productCarouselRef}
						onSlideChanged={onSlideChanged}
						parentIdentifier={parentIdentifier}
					/>
				</Box>
			</Box>
		);
	},
);

DesktopSimilarProductsSection.displayName = 'DesktopSimilarProductsSection';
