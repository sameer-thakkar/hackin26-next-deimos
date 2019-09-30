import React from 'react';
import Link from 'next/link';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import Gen from 'Utils/gen';
import { isAffiliate } from 'Utils/conciergeUtils';
import EmbedSvg from '../core/common/embedSVG';
import Price from './price';
import ProductUtils from 'Utils/productUtils';
import StateUtils from 'Utils/stateUtils';
import LazyImage from '../core/common/lazyImage';
import WishlistHeart from '../desktop/wishlistHeart';
import { strings } from 'Constants/strings';
import LSpan from '../core/common/localizedTags/localizedSpan';

class ProductCardComponentElements extends React.PureComponent {
	constructor(props) {
		super(props);
		this.svg = require('Static/svg/feed-page.svg');
	}

	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang } = this.props;
		const clickUrl = ProductUtils.getProductCardClickUrl({
			productCard,
			paramLang,
		});
		window.open(clickUrl, '_blank');
		return false;
	};

	componentName = 'product-card';

	render() {
		const { city, productCard, paramLang, cookies, className } = this.props;
		const cityName =
			city && this.props.showCityName ? city.get('displayName') : '';
		const {
			id,
			name,
			imageUrl,
			listingPrice,
			averageRating,
			reviewCount,
			promotionLabel,
			primaryCategory,
		} = productCard;
		const {
			finalPrice,
			originalPrice,
			cashbackValue,
			cashbackType,
			bestDiscount,
			currencyCode,
			otherPricesExist,
		} = listingPrice || {};
		const { displayName: primaryCategoryDisplayName } = primaryCategory;
		const newArrivalClass = !averageRating ? 'new-arrival' : '';
		const productUrl = ProductUtils.getProductCardClickUrl({
			productCard,
			paramLang,
		});
		const cashbackRibbon =
			cashbackValue > 0 && !isAffiliate(cookies) ? (
				<div className='ribbon-label'>
					{cashbackType === 'PERCENTAGE' ? (
						`${cashbackValue}%`
					) : (
						<Price
							className='core-font-size-reset'
							currencyCode={currencyCode}
							amount={cashbackValue}
						/>
					)}
					{' CASHBACK'}
				</div>
			) : (
				''
			);
		const promotionRibbon =
			promotionLabel && !isAffiliate(cookies) ? (
				<div className='ribbon-label'>{promotionLabel}</div>
			) : (
				''
			);
		return (
			<div
				className={`product-card-v2-wrapper ${className || ''} ${
					cityName ? '' : 'no-city-name'
				}`}
				itemProp='offers'
				itemScope
				itemType='https://schema.org/Offer'
				onClick={this.handleClick}
			>
				<meta itemProp='url' content={productUrl} />
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={`https:${imageUrl}`} />
				<div
					className='product-card'
					itemScope
					itemType='https://schema.org/Product'
				>
					<meta itemProp='price' content={finalPrice} />
					<meta itemProp='priceCurrency' content={currencyCode} />
					<meta itemProp='url' content={productUrl} />
					{promotionRibbon || cashbackRibbon}
					<div className='product-image-wrapper'>
						<LazyImage
							className='product-image'
							alt={name}
							url={imageUrl}
							width={336}
							height={210}
							render={false}
						/>
					</div>
					<div className='product-content-wrapper'>
						{cityName ? (
							<div className='city-title'>
								<span>{cityName}</span>
							</div>
						) : (
							<div className='category-name'>
								{Gen.truncateWithEllipsis({
									text: primaryCategoryDisplayName,
									limit: 40,
								})}
							</div>
						)}
						<Link
							className='product-title block'
							href={productUrl}
							onClick={this.handleClick}
						>
							{Gen.truncateWithEllipsis({
								text: name,
								limit: 68,
							})}
						</Link>
						<div className='product-detail'>
							<div className='product-detail-left'>
								{bestDiscount >= 3 ? (
									<div className='product-discount-wrapper'>
										<EmbedSvg
											path={this.svg}
											className='discount-svg'
											symbolID='discount'
										/>
										<div className='product-discount'>
											<span>
												upto {bestDiscount}% off
											</span>
										</div>
									</div>
								) : null}
								<div className='product-review-wrapper'>
									<div
										className={`product-card-rating-wrapper ${newArrivalClass}`}
									>
										{averageRating ? (
											<div className='product-rating'>
												<span>
													{averageRating.toFixed(1)}
												</span>
											</div>
										) : null}
										<EmbedSvg
											path={this.svg}
											className='star-svg'
											symbolID='star'
										/>
									</div>
									<div className='product-review-count'>
										<LSpan>
											{averageRating
												? `(${strings.formatString(
														strings.PRODUCT_CARD
															.PREVIEW_COUNT,
														reviewCount,
												  )})`
												: strings.CMN_NEWLY_ARRIVED}
										</LSpan>
									</div>
								</div>
							</div>
							<div className='product-detail-right'>
								{otherPricesExist ? (
									<div className='product-from-text'>
										<LSpan>{strings.CMN_FROM}</LSpan>
									</div>
								) : null}
								<div className='product-cut-price'>
									<Price
										currencyCode={currencyCode}
										amount={
											originalPrice > finalPrice
												? originalPrice
												: null
										}
									/>
								</div>
								<div className='product-price'>
									<Price
										currencyCode={currencyCode}
										amount={finalPrice}
									/>
								</div>
							</div>
						</div>
					</div>
					<WishlistHeart productId={id} strokeSymbolId='stroke' />
				</div>
			</div>
		);
	}
}

ProductCardComponentElements.propTypes = {
	productCard: PropTypes.object,
	city: PropTypes.object.isRequired, // NOTE: this is specific to this product card, irrespective of current city
	showCityName: PropTypes.bool.isRequired,
	className: PropTypes.string,
	paramLang: PropTypes.string,
	renderImageInServer: PropTypes.bool,
	cookies: PropTypes.instanceOf(Cookies).isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const productCard = StateUtils.getProductCard(state, ownProps.id);
	const cityCode = productCard.get('cityCode');
	const city = StateUtils.getCity(state, cityCode);
	return {
		productCard,
		city,
		paramLang: ownProps.lang,
	};
};

const ProductCardComponent = withCookies(
	withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
);

ProductCardComponent.propTypes = {
	id: PropTypes.number.isRequired,
	showCityName: PropTypes.bool.isRequired,
	className: PropTypes.string,
	renderImageInServer: PropTypes.bool,
};

export default ProductCardComponent;
