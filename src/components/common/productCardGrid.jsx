import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { List, Map } from 'immutable';
import ProductCard from './productCardComponent';
import DummyProductCard from './dummyProductCard';
import { getMergedQueryParams } from 'Utils/urlUtils';
import { strings } from 'Constants/strings';

class ProductCardGrid extends React.PureComponent {
	static propTypes = {
		location: PropTypes.object.isRequired,
		productIds: PropTypes.instanceOf(List).isRequired,
		limit: PropTypes.number,
		offset: PropTypes.number,
		nextOffset: PropTypes.number,
		prevOffset: PropTypes.number,
		showMoreItem: PropTypes.node,
		showMoreText: PropTypes.string,
		showMoreClickCallback: PropTypes.func,
		className: PropTypes.string,
		showCityName: PropTypes.bool.isRequired,
		showShowMore: PropTypes.bool,
		isLoading: PropTypes.bool,
		listNameInAnalytics: PropTypes.string,
	};

	getProductCards() {
		const {
			productIds: inputProductIds,
			showMoreItem,
			isLoading,
		} = this.props;
		const limit = this.props.limit || inputProductIds.size;
		const productIds = inputProductIds.slice(0, limit);
		const className = productIds.size
			? 'product-card-v2'
			: 'dummy-product-card';
		let productCardComponents = productIds.map((productId, i) => {
			const props = {
				id: productId,
				className,
				showCityName: this.props.showCityName,
			};
			return (
				<ProductCard
					key={productId}
					cardIndex={i}
					{...props}
					renderImageInServer={true}
				/>
			);
		});
		if (isLoading) {
			const dummyProductCards = [1, 2, 3, 4].map(i => (
				<DummyProductCard key={i} position={i} />
			));
			productCardComponents = productCardComponents.concat(
				dummyProductCards,
			);
		} else if (showMoreItem && inputProductIds.size > limit) {
			productCardComponents = productCardComponents.concat(
				React.cloneElement(showMoreItem, { key: 'view-all' }),
			);
		}
		return productCardComponents;
	}

	render() {
		const {
			location,
			nextOffset,
			prevOffset,
			className,
			showMoreItem,
		} = this.props;
		const { pathname, href } = location;
		const nextPageQueryMap = new Map({ offset: nextOffset });
		const prevPageQueryMap = new Map({ offset: prevOffset });
		const nextPageQueryPath = getMergedQueryParams(
			location,
			nextPageQueryMap,
		);
		const prevPageQueryPath = getMergedQueryParams(
			location,
			prevPageQueryMap,
		);
		return (
			<div className={`product-list-wrapper ${className || ''}`}>
				<div className='product-grid-wrapper'>
					{this.getProductCards()}
				</div>
				{showMoreItem ? null : (
					<div className='display-flex'>
						{prevOffset !== null && prevOffset >= 0 ? (
							<Link
								as={`${href}?${prevPageQueryPath}`}
								href={`${href}?${prevPageQueryPath}`}
							>
								<a className='block'>
									<div className='show-more'>
										<span>{strings.PREVIOUS}</span>
									</div>
								</a>
							</Link>
						) : null}
						{nextOffset !== null && nextOffset > 0 ? (
							<Link
								as={`${href}?${nextPageQueryPath}`}
								href={`${href}?${nextPageQueryPath}`}
							>
								<a className='block'>
									<div className='show-more'>
										<span>{strings.NEXT}</span>
									</div>
								</a>
							</Link>
						) : null}
					</div>
				)}
			</div>
		);
	}
}

export default ProductCardGrid;
