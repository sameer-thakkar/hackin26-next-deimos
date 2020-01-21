import React from 'react';
import PropTypes from 'prop-types';
import { List } from 'immutable';
import { Link } from 'react-router';
import ProductCardComp from './productCardComponent';
import DummyProductCard from 'Components/common/dummyProductCard';
import wrapWithOnVisible from 'Components/core/common/wrapWithOnVisible';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

class ProductCardGrid extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
		showMoreText: PropTypes.string,
		showMoreLink: PropTypes.string,
		className: PropTypes.string,
		showCityName: PropTypes.bool.isRequired,
		horizontal: PropTypes.bool,
	};

	onContainerMount = el => {
		this.container = el;
		if (this.container)
			this.onMountListeners.forEach(listener => listener(el));
		this.onMountListeners = [];
	};

	onMountListeners = [];

	registerOnMountListener = onMountListener => {
		if (this.container) {
			onMountListener(this.container);
		} else {
			this.onMountListeners.push(onMountListener);
		}
	};

	ProductCard = wrapWithOnVisible(ProductCardComp, {
		percent: -20,
		className: 'product-card-on-visible',
		registerOnContainerMount: this.props.horizontal
			? this.registerOnMountListener
			: null,
		horizontal: this.props.horizontal,
	});

	mapProductIdToProps = productId => {
		const { showCityName } = this.props;
		const renderImageInServer = true;
		return { id: productId, showCityName, renderImageInServer };
	};

	render() {
		const {
			productIds,
			showMoreLink,
			className,
			showMoreText,
		} = this.props;
		const ProductCard = this.ProductCard;
		let productCardComps = productIds
			.map(this.mapProductIdToProps)
			.map(props => <ProductCard key={props.id} {...props} />);
		if (productCardComps.size === 0) {
			productCardComps = [0, 1].map(i => (
				<DummyProductCard key={i} position={i} />
			));
		}
		const viewAllLink = showMoreLink ? (
			<Link className='show-more' to={showMoreLink}>
				<LSpan>{showMoreText}</LSpan>
			</Link>
		) : (
			''
		);
		return (
			<div className={`product-list-wrapper ${className || ''}`}>
				<div
					ref={el => {
						this.onContainerMount(el);
					}}
					className='product-grid-wrapper'
				>
					{productCardComps}
				</div>
				{viewAllLink}
			</div>
		);
	}
}

export default ProductCardGrid;
