import type { MutableRefObject } from 'react';
import React from 'react';
import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import {
	Swiper,
	type TSwiperRefActions,
	type TSwiperSlideChangedCbProps,
} from '@headout/espeon/components/common/CustomSwiper';

import LazyComponent from 'Components/common/lazyComponent';
import { ProductCardComponentV2 } from 'Components/common/productCardComponent';

import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';

import RenderOneOf from './renderOneOf';

const DummyProductCard = dynamic(
	() => import('Components/common/dummyProductCard'),
);
const ProductCardComponent = dynamic(
	() => import('Components/common/productCardComponent'),
);

const ListWrapper = styled.div`
	width: calc(100% + 1.5rem);
	height: 100%;
	overflow: visible;
	margin-top: 1.25rem;
	transform: translateX(-0.75rem);
`;

type OwnProps = {
	productIds: any[];
	showCityName?: boolean;
	renderImagesInServer?: boolean;
	elementsToShow?: number;
	elementsToSlide?: number;
	productCarouselRef?: MutableRefObject<TSwiperRefActions | null>;
	onSlideChanged?: (args: Omit<TSwiperSlideChangedCbProps, 'index'>) => void;
	parentIdentifier: string;
	arrowIconTopPosition?: string;
	sectionDataPayload?: Record<string, any>;
	customHandleClick?: () => void;
	ariaListLabel?: string;
	useProductCardV2?: boolean;
};

const ProductCardList = ({
	productIds = [],
	elementsToShow = 4,
	elementsToSlide = 4,
	showCityName,
	productCarouselRef,
	onSlideChanged,
	parentIdentifier = 'product-card-list',
	arrowIconTopPosition = '50%',
	sectionDataPayload = {},
	customHandleClick,
	ariaListLabel,
	useProductCardV2 = false,
}: OwnProps) => {
	const isMobile = !PlatformUtils.isDesktop();
	const cardClassName = productIds.length
		? 'product-card-v2'
		: 'dummy-product-card';
	let productCardComponents = productIds.map((productId: any, index: any) => {
		const props = {
			id: productId,
			className: cardClassName,
			showCityName,
		};
		const shouldLazyLoad = !PlatformUtils.isDesktop()
			? index > 3
			: index > 7;
		return (
			<LazyComponent
				target={shouldLazyLoad ? 'USER' : 'NONE'}
				key={productId}
			>
				<RenderOneOf
					positionalConditions={[!useProductCardV2, useProductCardV2]}
				>
					<ProductCardComponent
						{...props}
						isProductPage={true}
						cardIndex={index}
						parentIdentifier={parentIdentifier}
						sectionDataPayload={sectionDataPayload}
						customHandleClick={customHandleClick}
					/>
					<ProductCardComponentV2
						{...props}
						isProductPage={true}
						cardIndex={index}
						parentIdentifier={parentIdentifier}
						sectionDataPayload={sectionDataPayload}
						customHandleClick={customHandleClick}
					/>
				</RenderOneOf>
			</LazyComponent>
		);
	});
	// lateral list expects children as array;
	if (!productCardComponents.length) {
		productCardComponents = [1, 2, 3, 4].map(i => (
			<DummyProductCard key={i} />
		));
	}

	const handleSwiperArrowClick = (direction: 'forward' | 'backward') => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CAROUSEL.CHEVRON_CLICKED,
			[ANALYTICS_PROPERTIES.DIRECTION]:
				capitalizeOnlyFirstLetter(direction),
			...sectionDataPayload,
		});
	};

	return (
		<ListWrapper>
			<Swiper
				swiperRef={productCarouselRef}
				nextPrevControls={
					productCarouselRef && onSlideChanged ? 'hide' : 'show'
				}
				slidesToShow={elementsToShow}
				slidesToScrollBy={elementsToSlide || elementsToShow - 1}
				onSlideChanged={onSlideChanged}
				nextPrevControlPosX={'-0.8rem'}
				nextPrevControlPosY={arrowIconTopPosition}
				isMobile={isMobile}
				onChevronClick={handleSwiperArrowClick}
				ariaLabel={ariaListLabel}
				slideFocusable={false}
			>
				{productCardComponents}
			</Swiper>
		</ListWrapper>
	);
};

export default ProductCardList;
