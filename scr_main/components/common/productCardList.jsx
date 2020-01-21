import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import ProductCard from './productCardComponent';
import CircularList from './circularList';
import ArrowButtonList from './arrowButtonList';
import DummyProductCard from './dummyProductCard';

class ProductCardList extends React.PureComponent {
	onNextClick = () => {
		if (this.nextCallback) {
			this.nextCallback();
		}
	};

	onPrevClick = () => {
		if (this.prevCallback) {
			this.prevCallback();
		}
	};

	getProductCardList() {
		const {
			productIds,
			renderImagesInServer,
			elementsToSlide,
			elementsToShow,
			className,
			showCityName,
			lang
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
					<ProductCard
						lang={lang}
						{...props}
						key={productId}
						renderImageInServer={renderImage}
					/>
				);
			})
			.toArray(); // circular list expects children as array;
		if (!productCardComponents.length) {
			productCardComponents = [1, 2, 3, 4].map(i => (
				<DummyProductCard key={i} position={i} />
			));
		}
		const settings = {
			className: `product-card-list ${className || ''}`,
			elementsToSlide,
			elementsToShow,
			registerNext: this.registerNextCallback,
			registerPrev: this.registerPrevCallback,
		};
		const hideArrows = productCardComponents.length <= elementsToShow;
		return (
			<div
				className={`product-card-list-wrapper ${
					hideArrows ? 'hide-arrows' : ''
				}`}
			>
				<ArrowButtonList
					onPrev={this.onPrevClick}
					onNext={this.onNextClick}
				>
					<CircularList {...settings}>
						{productCardComponents}
					</CircularList>
				</ArrowButtonList>
			</div>
		);
	}

	registerNextCallback = func => {
		this.nextCallback = func;
	};

	registerPrevCallback = func => {
		this.prevCallback = func;
	};

	render() {
		return this.getProductCardList();
	}
}

ProductCardList.propTypes = {
	productIds: PropTypes.instanceOf(List).isRequired,
	className: PropTypes.string,
	showCityName: PropTypes.bool.isRequired,
	listNameInAnalytics: PropTypes.string.isRequired,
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
