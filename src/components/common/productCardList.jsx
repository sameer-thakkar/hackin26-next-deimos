import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import DummyProductCard from 'Components/common/dummyProductCard';
import LateralCarousel from 'Components/common/lateralCarousel';
import ProductCardComponent from 'Components/common/productCardComponent';

const ListWrapper = styled.div`
	width: 120em;
	margin-top: 2rem;
`;

const ProductCardList = ({
	productIds,
	renderImagesInServer,
	elementsToShow,
	className,
	showCityName,
}) => {
	const cardClassName = productIds.length
		? 'product-card-v2'
		: 'dummy-product-card';
	let productCardComponents = productIds.map((productId, index) => {
		const props = {
			id: productId,
			className: cardClassName,
			showCityName,
		};
		const renderImage = renderImagesInServer && index < 4;
		return (
			<ProductCardComponent
				{...props}
				isProductPage={true}
				key={productId}
				cardIndex={index}
				renderImageInServer={renderImage}
			/>
		);
	}); // lateral list expects children as array;
	if (!productCardComponents.length) {
		productCardComponents = [1, 2, 3, 4].map(i => (
			<DummyProductCard key={i} position={i} />
		));
	}
	const settings = {
		className: `product-card-list ${className || ''}`,
		elementsToSlide: elementsToShow - 1,
		elementsToShow,
	};

	return (
		<ListWrapper>
			<LateralCarousel {...settings}>
				{productCardComponents}
			</LateralCarousel>
		</ListWrapper>
	);
};

ProductCardList.propTypes = {
	className: PropTypes.string,
	showCityName: PropTypes.bool,
	listNameInAnalytics: PropTypes.string,
	renderImagesInServer: PropTypes.bool,
	elementsToShow: PropTypes.number,
	elementsToSlide: PropTypes.number,
};

ProductCardList.defaultProps = {
	productIds: [],
	renderImagesInServer: false,
	elementsToShow: 4,
	elementsToSlide: 4,
};

export default ProductCardList;
