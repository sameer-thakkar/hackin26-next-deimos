import React from 'react';
import styled from 'styled-components';

import DummyProductCard from 'Components/common/dummyProductCard';
import ProductCardComponent from 'Components/common/productCardComponent';

import { Swiper } from './customSwiper';

const ListWrapper = styled.div`
	width: calc(100% + 2.4rem);
	height: 100%;
	overflow: visible;
	margin-top: 2rem;
	transform: translateX(-1.15rem);
`;

type OwnProps = {
	showCityName?: boolean;
	renderImagesInServer?: boolean;
	elementsToShow?: number;
	elementsToSlide?: number;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof ProductCardList.defaultProps;

// @ts-expect-error TS(7022): 'ProductCardList' implicitly has type 'any' becaus... Remove this comment to see the full error message
const ProductCardList = ({
	productIds = [],
	elementsToShow = 4,
	elementsToSlide = 4,
	showCityName,
}: Props) => {
	const cardClassName = productIds.length
		? 'product-card-v2'
		: 'dummy-product-card';
	let productCardComponents = productIds.map((productId: any, index: any) => {
		const props = {
			id: productId,
			className: cardClassName,
			showCityName,
		};
		return (
			<ProductCardComponent
				{...props}
				isProductPage={true}
				key={productId}
				cardIndex={index}
			/>
		);
	});
	// lateral list expects children as array;
	if (!productCardComponents.length) {
		productCardComponents = [1, 2, 3, 4].map(i => (
			<DummyProductCard key={i} />
		));
	}

	return (
		<ListWrapper>
			<Swiper
				nextPrevControls='show'
				slidesToShow={elementsToShow}
				slidesToScrollBy={elementsToSlide || elementsToShow - 1}
				nextPrevControlPosX='-0.6rem'
				nextPrevControlPosY='10rem'
			>
				{productCardComponents}
			</Swiper>
		</ListWrapper>
	);
};

ProductCardList.defaultProps = {
	productIds: [],
	renderImagesInServer: false,
	elementsToShow: 4,
	elementsToSlide: 4,
};

export default ProductCardList;
