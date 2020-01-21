import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import ProductCardComp from './productCardComponent';

/**
 *
 * @author pulkit
 */

class ProductCardInfiniteScroll extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		className: PropTypes.string,
		showCityName: PropTypes.bool.isRequired,
		threshold: PropTypes.number,
		nextPageUrl: PropTypes.string,
		nServerRenderedImages: PropTypes.number,
	};

	componentDidMount() {
		this.attachListeners();
	}

	mapProductIdToProps = (productId, index) => {
		const { showCityName, nServerRenderedImages } = this.props;
		const renderImageInServer = index < (nServerRenderedImages || 0);
		return { id: productId, showCityName, renderImageInServer };
	};
	render() {
		const ProductCard = ProductCardComp;
		const productCardComps = this.props.productIds
			.map(this.mapProductIdToProps)
			.map(props => <ProductCard {...props} key={props.id} />)
			.toArray();
		return (
			<div
				className={`product-list-infinite-wrapper ${this.props
					.className || ''}`}
			>
				<div className='infinite-vertical-list'>{productCardComps}</div>
			</div>
		);
	}
}

export default ProductCardInfiniteScroll;
