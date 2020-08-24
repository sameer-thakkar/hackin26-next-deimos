import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import { getProductCard, getCity } from 'Utils/stateUtils';
import Price from '../common/price';
import {
	getProductCardClickUrl,
	isDigitalExperienceProductCard as isDigitalExperienceProductCardfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { MIDAS_PRODUCT_IMAGE_SIZE } from 'Constants/constants';
import { truncateWithEllipsis } from 'Utils/gen';
import Star from '../common/star';
import Rating from '../common/rating';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import LazyImage from 'Components/common/lazyImage';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import SafeFlag from 'Components/common/safeFlag';
import FloatingRibbon from 'Components/common/productCardRibbon';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import RenderOneOf from 'Components/common/renderOneOf';
import withAmp from 'HOC/withAmp';

class ProductCardComponentElements extends React.Component {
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

	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang } = this.props;
		const clickUrl = getProductCardClickUrl({
			productCard,
			paramLang,
			withBase: false,
		});
		window.open(clickUrl, '_self');
		return false;
	};

	render() {
		const {
			productCard,
			city,
			className,
			showCityName,
			paramLang,
			amp,
		} = this.props;
		const {
			name,
			listingPrice,
			imageUrl,
			primaryCategory,
			reviewCount,
			averageRating,
			cancellationPolicy,
			allTags,
			minDuration,
		} = productCard;
		const hasFreeCancellation = cancellationPolicy
			? cancellationPolicy.get('cancellable')
			: false;
		const { displayName: cityDisplayName } = city;
		const { displayName: primaryCategoryDisplayName } = primaryCategory;
		const {
			originalPrice,
			finalPrice,
			bestDiscount,
			currencyCode,
			otherPricesExist,
		} = listingPrice || {};
		const numRatings = reviewCount;
		let clickUrl = getProductCardClickUrl({
			productCard,
			paramLang,
			withBase: false,
		});
		const isDigitalExperienceProductCard = isDigitalExperienceProductCardfromProductUtils(
			productCard,
		);
		const duration = formatDurationToHoursMinutes(minDuration);
		if (amp) {
			clickUrl = `${clickUrl}?amp=1`;
		}
		return (
			<div
				className='category-card-link-wrapper block'
				onClick={amp ? null : this.handleClick}
				on={amp ? `tap:AMP.navigateTo(url="${clickUrl}")` : null}
				role={amp ? 'button' : null}
				tabIndex={amp ? '0' : null}
				itemScope
				itemType='https://schema.org/Product'
			>
				<meta itemProp='url' content={clickUrl} />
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
					<meta itemProp='price' content={finalPrice} />
					<meta itemProp='priceCurrency' content={currencyCode} />
					<meta itemProp='url' content={clickUrl} />
					<div className='product-card'>
						<RenderOneOf
							positionalConditions={[
								isSafetyDetailsExists(allTags),
								isDigitalExperienceProductCard && duration,
							]}
						>
							<SafeFlag isMobile isProductCard />
							<FloatingRibbon
								string={duration}
								iconSymbolID={'timer-clock'}
							/>
							<FreeCancellationRibbon
								hasFreeCancellation={hasFreeCancellation}
							/>
						</RenderOneOf>
						<LazyImage
							className='product-image'
							alt={name}
							url={imageUrl}
							width={MIDAS_PRODUCT_IMAGE_SIZE.WIDTH}
							height={MIDAS_PRODUCT_IMAGE_SIZE.HEIGHT}
							render={false}
							layout='responsive'
							preventLoadJerk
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
							<a
								className='product-title notranslate'
								href={clickUrl}
								onClick={this.handleClick}
							>
								{truncateWithEllipsis({
									text: name,
									limit: 70,
								})}
							</a>
							<div className='display-flex'>
								<div className='product-details-left'>
									<div className='product-discount'>
										{bestDiscount >= 3 ? (
											<LSpan className='product-discount-perc'>
												{strings.formatString(
													strings.SAVE_UPTO_PERCENT,
													bestDiscount,
												)}
											</LSpan>
										) : null}
									</div>
									{numRatings > 1 ? (
										<div className='product-card-review'>
											<span className='product-review-rating'>
												{averageRating.toFixed(1)}
											</span>
											<Rating value={averageRating} />
											<span className='total-reviews'>
												( {numRatings} )
											</span>
										</div>
									) : (
										<div className='product-card-review'>
											<Star fillValue={1} />
											<LSpan className='total-reviews'>
												{strings.CMN_NEWLY_ARRIVED}
											</LSpan>
										</div>
									)}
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
						</div>
					</div>
				</div>
			</div>
		);
	}
}

ProductCardComponentElements.propTypes = {
	paramLang: PropTypes.string,
	className: PropTypes.string,
	productCard: PropTypes.object.isRequired,
	city: PropTypes.object.isRequired,
	showCityName: PropTypes.bool,
	renderImageInServer: PropTypes.bool,
	visible: PropTypes.bool,
	amp: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const { query } = ownProps.router;
	const paramLang = query.lang;
	const productCard = getProductCard(state, ownProps.id);
	const cityCode = productCard.get('cityCode');
	const city = getCity(state, cityCode);
	return {
		productCard,
		city,
		paramLang,
	};
};

const ProductCardComponent = withAmp(
	withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
);

ProductCardComponent.propTypes = {
	id: PropTypes.number.isRequired,
	paramLang: PropTypes.string,
	showCityName: PropTypes.bool.isRequired,
	className: PropTypes.string,
	renderImageInServer: PropTypes.bool,
};

export default ProductCardComponent;
