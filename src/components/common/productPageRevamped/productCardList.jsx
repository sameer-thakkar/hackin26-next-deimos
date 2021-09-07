import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import styled from 'styled-components';
import ProductCardComponent from 'Components/common/productCardComponent';
import LateralCarousel from 'Components/common/lateralCarousel';
import DummyProductCard from 'Components/common/dummyProductCard';

const ListWrapper = styled.div`
	width: 120em;
	margin-top: 2rem;
`;

class ProductCardList extends React.Component {
	render() {
		const {
			productIds,
			renderImagesInServer,
			elementsToShow,
			className,
			showCityName,
		} = this.props;
		const cardClassName = productIds.size
			? 'product-card-v2'
			: 'dummy-product-card';
		let productCardComponents = productIds
			.map((productId, index) => {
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
			})
			.toArray(); // lateral list expects children as array;
		if (!productCardComponents.length) {
			productCardComponents = [1, 2, 3, 4].map(i => (
				<DummyProductCard key={i} position={i} />
			));
		}
		const settings = {
			className: `product-card-list ${className || ''}`,
			elementsToSlide: elementsToShow - 1,
			elementsToShow,
			registerNext: this.registerNextCallback,
			registerPrev: this.registerPrevCallback,
		};

		return (
			<ListWrapper>
				<LateralCarousel {...settings}>
					{productCardComponents}
				</LateralCarousel>
			</ListWrapper>
		);
	}
}

ProductCardList.propTypes = {
	productIds: PropTypes.instanceOf(List),
	className: PropTypes.string,
	showCityName: PropTypes.bool,
	listNameInAnalytics: PropTypes.string,
	renderImagesInServer: PropTypes.bool,
	elementsToShow: PropTypes.number,
	elementsToSlide: PropTypes.number,
};

ProductCardList.defaultProps = {
	productIds: new List(),
	renderImagesInServer: false,
	elementsToShow: 4,
	elementsToSlide: 4,
};

export default ProductCardList;
