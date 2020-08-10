import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import withCookies from 'HOC/withCookies';
import { truncateWithEllipsis } from 'Utils/gen';
import EmbedSvg from './embedSVG';
import Price from './price';
import {
	getProductCardClickUrl,
	isDigitalExperienceProductCard as isDigitalExperienceProductCardfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { getProductCard, getCity } from 'Utils/stateUtils';
import LazyImage from './lazyImage';
import WishlistHeart from '../desktop/wishlistHeart';
import { strings } from 'Constants/strings';
import LSpan from './localizedTags/localizedSpan';
import FeedPageSvg from 'Static/svg/feed-page.svg';
import { trackEvent } from 'Utils/analytics';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import SafeFlag from 'Components/common/safeFlag';
import FloatingRibbon from 'Components/common/productCardRibbon';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import RenderOneOf from 'Components/common/renderOneOf';

class ProductCardComponentElements extends React.Component {
	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang } = this.props;
		this.sendAnalyticsEvent();
		const clickUrl = getProductCardClickUrl({
			productCard,
			paramLang,
		});
		window.open(clickUrl, '_blank');
		return false;
	};

	sendAnalyticsEvent = () => {
		const {
			productCard: { id },
			cardIndex,
			listType,
		} = this.props;
		trackEvent({
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			Position: cardIndex,
			'Div Type': listType,
		});
	};

	componentName = 'product-card';

	render() {
		const { city, productCard, paramLang, className } = this.props;
		const cityName =
			city && this.props.showCityName ? city.get('displayName') : '';
		const {
			id,
			name,
			imageUrl,
			listingPrice,
			averageRating,
			reviewCount,
			primaryCategory,
			cancellationPolicy,
			allTags,
			minDuration,
		} = productCard;
		const hasFreeCancellation = cancellationPolicy
			? cancellationPolicy.get('cancellable')
			: false;
		const {
			finalPrice,
			originalPrice,
			bestDiscount,
			currencyCode,
			otherPricesExist,
		} = listingPrice || {};
		const { displayName: primaryCategoryDisplayName } = primaryCategory;
		const newArrivalClass = !averageRating ? 'new-arrival' : '';
		const productUrl = getProductCardClickUrl({
			productCard,
			paramLang,
		});
		const isDigitalExperienceProductCard = isDigitalExperienceProductCardfromProductUtils(
			productCard,
		);
		const duration = formatDurationToHoursMinutes(minDuration);
		return (
			<div
				className={`product-card-v2-wrapper ${className || ''} ${
					cityName ? '' : 'no-city-name'
				}`}
				itemProp='product'
				itemScope
				itemType='https://schema.org/Product'
				onClick={this.handleClick}
			>
				<meta itemProp='url' content={productUrl} />
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={`https:${imageUrl}`} />
				<div className='product-card'>
					<RenderOneOf
						positionalConditions={[
							isSafetyDetailsExists(allTags),
							isDigitalExperienceProductCard && duration,
						]}
					>
						<SafeFlag isProductCard />
						<FloatingRibbon
							string={duration}
							iconSymbolID={'timer-clock'}
						/>
						<FreeCancellationRibbon
							hasFreeCancellation={hasFreeCancellation}
						/>
					</RenderOneOf>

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
								{truncateWithEllipsis({
									text: primaryCategoryDisplayName,
									limit: 40,
								})}
							</div>
						)}
						<Link prefetch={false} href={productUrl}>
							<a
								className='product-title block'
								onClick={this.handleClick}
							>
								{truncateWithEllipsis({
									text: name,
									limit: 68,
								})}
							</a>
						</Link>
						<div className='product-detail'>
							<div className='product-detail-left'>
								{bestDiscount >= 3 ? (
									<div className='product-discount-wrapper'>
										<EmbedSvg
											path={FeedPageSvg}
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
								<div
									className='product-review-wrapper'
									{...(averageRating && {
										itemProp: 'aggregateRating',
										itemScope: true,
										itemType:
											'https://schema.org/AggregateRating',
									})}
								>
									<div
										className={`product-card-rating-wrapper ${newArrivalClass}`}
									>
										{averageRating ? (
											<div className='product-rating'>
												<span itemProp='ratingValue'>
													{averageRating.toFixed(1)}
												</span>
											</div>
										) : null}
										<EmbedSvg
											path={FeedPageSvg}
											className='star-svg'
											symbolID='star'
										/>
									</div>
									<div className='product-review-count'>
										<LSpan>
											{averageRating ? (
												<>
													<meta
														itemProp='ratingCount'
														content={reviewCount}
													/>
													{strings.formatString(
														strings.PRODUCT_CARD
															.PREVIEW_COUNT,
														reviewCount,
													)}
												</>
											) : (
												strings.CMN_NEWLY_ARRIVED
											)}
										</LSpan>
									</div>
								</div>
							</div>
							<div
								className='product-detail-right'
								itemScope
								itemProp='offers'
								itemType='https://schema.org/Offer'
							>
								<meta itemProp='price' content={finalPrice} />
								<meta
									itemProp='priceCurrency'
									content={currencyCode}
								/>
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
	cookies: PropTypes.object,
};

const mapStateToProps = (state, ownProps) => {
	const { id, router } = ownProps;
	const productCard = getProductCard(state, id);
	const cityCode = productCard.get('cityCode');
	const city = getCity(state, cityCode);
	const paramLang = router.query.lang;
	return {
		productCard,
		city,
		paramLang,
	};
};

const ProductCardComponent = withCookies(
	withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
);

export default ProductCardComponent;
