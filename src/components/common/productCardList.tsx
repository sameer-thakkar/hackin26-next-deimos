import React from 'react';
import styled from 'styled-components';

import DummyProductCard from 'Components/common/dummyProductCard';
import LateralCarousel from 'Components/common/lateralCarousel';
import ProductCardComponent from 'Components/common/productCardComponent';

const ListWrapper = styled.div`
	width: 120em;
	margin-top: 2rem;
`;

type OwnProps = {
	className?: string;
	showCityName?: boolean;
	listNameInAnalytics?: string;
	renderImagesInServer?: boolean;
	elementsToShow?: number;
	elementsToSlide?: number;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof ProductCardList.defaultProps;

// @ts-expect-error TS(7022): 'ProductCardList' implicitly has type 'any' becaus... Remove this comment to see the full error message
const ProductCardList = ({
	productIds = [],
	renderImagesInServer = false,
	elementsToShow = 4,
	elementsToSlide = 4,
	className,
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
		const renderImage = renderImagesInServer && index < 4;
		return (
			<ProductCardComponent
				{...props}
				// @ts-expect-error TS(2769): No overload matches this call.
				isProductPage={true}
				key={productId}
				cardIndex={index}
				renderImageInServer={renderImage}
			/>
		);
	});
	// lateral list expects children as array;
	if (!productCardComponents.length) {
		productCardComponents = [1, 2, 3, 4].map(i => (
			<DummyProductCard key={i} />
		));
	}
	const settings = {
		className: `product-card-list ${className || ''}`,
		elementsToSlide: elementsToSlide || elementsToShow - 1,
		elementsToShow,
	};

	return (
		<ListWrapper>
			<LateralCarousel buttonsFromTop={'10.6rem'} {...settings}>
				{productCardComponents}
			</LateralCarousel>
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
