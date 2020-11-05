import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import ProductCardComponent from 'Components/common/productCardComponent';
import wrapWithOnVisible from 'Components/common/wrapWithOnVisible';
import OnVisible from 'Components/common/onVisible';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';

class ProductCardInfiniteScroll extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		loadMore: PropTypes.func.isRequired,
		className: PropTypes.string,
		showCityName: PropTypes.bool.isRequired,
		threshold: PropTypes.number,
		nextPageUrl: PropTypes.string,
		imagesInView: PropTypes.number,
	};

	constructor(...args) {
		super(...args);
		this.state = { visible: false };
		this.ProductCard = wrapWithOnVisible(ProductCardComponent, {
			percent: -20,
			className: 'product-card-on-visible',
		});
	}

	onVisibilityChange = visible => {
		this.setState({ visible });
		if (visible) {
			this.loadMore();
		}
	};

	getProductCardsHTML = () => {
		const ProductCard = this.ProductCard;
		return this.props.productIds
			.map(this.mapProductIdToProps)
			.map(props => <ProductCard {...props} key={props.id} />);
	};

	mapProductIdToProps = (productId, index) => {
		const { showCityName, imagesInView } = this.props;
		const renderImageInServer = index < (imagesInView || 0);
		return {
			id: productId,
			showCityName,
			renderImageInServer,
			fullWidthCard: true,
		};
	};

	loadMore = () => {
		const { nextPageUrl } = this.props;
		if (nextPageUrl) {
			this.props.loadMore();
		}
	};

	render() {
		const { nextPageUrl, className } = this.props;
		const productCardComps = this.getProductCardsHTML();
		const loadMoreDiv =
			nextPageUrl && !this.state.visible ? (
				<OnVisible onChange={this.onVisibilityChange}>
					<div className='loading-indicator'>
						{' '}
						<LSpan>{strings.CMN_LOADING}</LSpan>
					</div>
				</OnVisible>
			) : null;
		return (
			<div className={`product-list-infinite-wrapper ${className || ''}`}>
				<div className='infinite-vertical-list'>{productCardComps}</div>
				{loadMoreDiv}
			</div>
		);
	}
}

export default ProductCardInfiniteScroll;
