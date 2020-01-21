import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import Price from 'Components/common/price';
import Image from '../common/image';
import ProductUtils from 'Utils/productUtils';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

/* eslint-disable max-len */
class ProductCardComponentElements extends React.PureComponent {
	getStarSvg() {
		return (
			<svg version='1.1' viewBox='0 0 475.075 475.075'>
				<path
					d='M475.075,186.573c0-7.043-5.328-11.42-15.992-13.135L315.766,152.6L251.529,22.694c-3.614-7.804-8.281-11.704-13.99-11.704
						c-5.708,0-10.372,3.9-13.989,11.704L159.31,152.6L15.986,173.438C5.33,175.153,0,179.53,0,186.573c0,3.999,2.38,8.567,7.139,13.706
						l103.924,101.068L86.51,444.096c-0.381,2.666-0.57,4.575-0.57,5.712c0,3.997,0.998,7.374,2.996,10.136
						c1.997,2.766,4.993,4.142,8.992,4.142c3.428,0,7.233-1.137,11.42-3.423l128.188-67.386l128.197,67.386
						c4.004,2.286,7.81,3.423,11.416,3.423c3.819,0,6.715-1.376,8.713-4.142c1.992-2.758,2.991-6.139,2.991-10.136
						c0-2.471-0.096-4.374-0.287-5.712l-24.555-142.749l103.637-101.068C472.604,195.33,475.075,190.76,475.075,186.573z'
				/>
			</svg>
		);
	}

	render() {
		const {
			productCard,
			city,
			className,
			showCityName,
			clickTarget,
		} = this.props;
		const {
			id,
			name,
			callToAction,
			listingPrice,
			imageUrl,
			primaryCategory,
			reviewCount,
			averageRating,
		} = productCard;
		const { displayName: cityDisplayName } = city;
		const { displayName: primaryCategoryDisplayName } = primaryCategory;
		const { originalPrice, finalPrice, currencyCode, otherPricesExist } =
			listingPrice || {};
		const numRatings = reviewCount;
		const clickUrl = ProductUtils.getProductCardClickAmpUrl(productCard);
		return (
			<div
				className='category-card-link-wrapper horizontal'
				itemScope
				itemType='https://schema.org/Product'
			>
				<meta
					itemProp='url'
					content={`${UrlUtils.getBaseUrl()}${clickUrl}`}
				/>
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={`https:${imageUrl}`} />
				<div
					className={`product-card-wrapper ${className || ''} ${
						showCityName ? '' : 'no-city-name'
					}`}
					itemProp='offers'
					itemScope
					itemType='https://schema.org/Offer'
				>
					<meta
						itemProp='availability'
						content='http://schema.org/InStock'
					/>
					<meta itemProp='price' content={finalPrice} />
					<meta itemProp='sku' content={id} />
					<meta
						itemProp='category'
						content={`${cityDisplayName} > ${primaryCategoryDisplayName}`}
					/>
					<meta itemProp='priceCurrency' content={currencyCode} />
					<meta
						itemProp='url'
						content={`${UrlUtils.getBaseUrl()}${clickUrl}`}
					/>
					<div className='product-card'>
						<Link
							className='block'
							to={clickUrl}
							target={clickTarget}
						>
							<Image
								className='product-image'
								alt={name}
								url={imageUrl}
								width={355}
								height={178}
								layout='responsive'
							/>
							<div className='product-content-wrapper'>
								{showCityName ? (
									<div className='city-title'>
										<span>{cityDisplayName}</span>
									</div>
								) : null}
								<div className='product-category-title'>
									{primaryCategoryDisplayName}
								</div>
								<div className='product-details-left'>
									<div className='product-title'>{name}</div>
									<div className='product-review'>
										{numRatings > 1 ? (
											<span className='product-review-rating'>
												{averageRating.toFixed(1)}
											</span>
										) : null}
										{this.getStarSvg()}
										<span className='total-reviews'>
											{numRatings > 1
												? `(${numRatings} Ratings)`
												: 'Newly Arrived'}
										</span>
									</div>
									<div className='product-cta-container'>
										<span className='product-cta'>
											{callToAction}
										</span>
									</div>
								</div>
								<div className='product-details-right'>
									{otherPricesExist ? (
										<div className='product-from-text'>
											<LSpan>{strings.CMN_FROM}</LSpan>
										</div>
									) : null}
									{originalPrice > finalPrice ? (
										<Price
											className='product-cut-price'
											currencyCode={currencyCode}
											amount={originalPrice}
										/>
									) : null}
									<Price
										className='product-price'
										currencyCode={currencyCode}
										amount={finalPrice}
									/>
								</div>
							</div>
						</Link>
					</div>
				</div>
			</div>
		);
	}
}
/* eslint-enable max-len */

ProductCardComponentElements.propTypes = {
	className: PropTypes.string,
	productCard: PropTypes.object.isRequired,
	city: PropTypes.object.isRequired,
	showCityName: PropTypes.bool,
	clickTarget: PropTypes.oneOf(['_blank', '_self']),
};

ProductCardComponentElements.defaultProps = {
	clickTarget: '_self',
};
const mapStateToProps = (state, ownProps) => {
	const productCard = StateUtils.getProductCard(state, ownProps.id);
	const cityCode = productCard.get('cityCode');
	const city = StateUtils.getCity(state, cityCode);
	return {
		productCard,
		city,
	};
};

const ProductCardComponent = connect(mapStateToProps)(
	ProductCardComponentElements,
);

ProductCardComponent.propTypes = {
	id: PropTypes.number.isRequired,
	showCityName: PropTypes.bool.isRequired,
	className: PropTypes.string,
};

export default ProductCardComponent;
