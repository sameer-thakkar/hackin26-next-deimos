import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { truncateNumber, truncateWithEllipsis } from 'Utils/gen';

import {
	getProductCardClickUrl,
	getProductCashback,
	isDigitalExperienceProductCard as isDigitalExperienceProductCardfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { getCity, getProductCard } from 'Utils/stateUtils';
import LazyImage from './lazyImage';
import WishlistHeart from '../desktop/wishlistHeart';
import { strings } from 'Constants/strings';
import { StarSvg } from 'Assets/svg/feedPage';
import { trackEvent } from 'Utils/analytics';
import CancellationRibbon from 'Components/common/freeCancellationRibbon';
import SafeFlag from 'Components/common/safeFlag';
import FloatingRibbon from 'Components/common/productCardRibbon';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import RenderOneOf from 'Components/common/renderOneOf';
import PriceBlock from './priceBlock';
import Conditional from './conditional';
import colors from 'Static/typography/colors';
import withAmp from 'HOC/withAmp';
import { PRODUCT_CARD_TYPES } from 'Constants/constants';
import LSpan from './localizedTags/localizedSpan';
import fonts from 'Static/typography/fonts';

export const ProductCard = styled.div`
	position: relative;
	display: flex;
	width: ${({ isAmp }) => (isAmp ? '100%' : '28.3em')};
	cursor: pointer;
	outline: none;
	&:hover {
		transform: translateY(-0.3em);
		transition: all 0.2s ease-in-out 0s;
	}
	a {
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		margin: 0;
	}
`;

const CardContainer = styled.div`
	display: grid;
	grid-row-gap: 1.2em;
	grid-template-rows: 18.3em auto;
	width: 100%;
	align-content: start;
	.wishlist-icon {
		position: absolute;
		cursor: pointer;
		top: 8px;
		right: 8px;
		height: 1.6em;
		width: 1.6em;
		fill: ${colors.GREY[74]};
		fill-opacity: 0.3;
	}
	.wishlist-icon.filled {
		fill: ${colors.PINK};
		fill-opacity: unset;
	}

	@media (max-width: 768px) {
		.wishlist-icon {
			display: none;
		}
	}
`;

const ProductImage = styled.div`
	overflow: hidden;
	border-radius: 0.4em;
	img {
		background: linear-gradient(
			249.08deg,
			#e6e5e5 25.57%,
			rgba(249, 247, 247, 0.55) 97.08%
		);
		min-height: 18.3em;
		height: 100%;
		width: 100%;
	}
`;

const ProductContent = styled.div`
	display: grid;
	grid-gap: 0.6em;
	grid-template-columns: 1fr auto;
	grid-template-areas:
		'tour-l2booster tour-rating'
		'tour-name tour-name'
		${({ hasL3Booster }) =>
			hasL3Booster ? `'tour-l3booster tour-l3booster'` : ''}
		'tour-price tour-price';
`;

const L2Booster = styled.div`
	grid-area: tour-l2booster;
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: 500;
	font-size: 1.2em;
	line-height: 0.92;
	letter-spacing: 0.04166666em;
	margin-bottom: 0.2em;
	color: ${colors.GREY['66']};
	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const ProductTitle = styled.h3`
	grid-area: tour-name;
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: 500;
	color: ${colors.GREY[44]};
	font-size: 1.6em !important;
	line-height: 1.25 !important;
`;

const ProductRatingContainer = styled.div`
	grid-area: tour-rating;
	justify-self: right;
	display: flex;
	span {
		font-family: ${fonts.AVENIR};
		font-style: normal;
		font-weight: 500;
		font-size: 1.2em;
		line-height: 0.9em;
	}
	svg {
		height: 0.856em;
		width: 0.9em;
		margin-left: 0.4em;
		fill: ${colors.JOY_MUSTARD};
	}
`;

const Ratings = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.4em;
	.product-rating {
		letter-spacing: 0.05em;
		text-transform: uppercase;
		display: flex;
		color: ${colors.JOY_MUSTARD};
	}
`;

const Reviews = styled.div`
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: normal;
	letter-spacing: 0.05em;
	text-transform: uppercase;
	font-size: 1.1em;
	color: ${colors.GREY['66']};
	line-height: 1;
`;

const L3Booster = styled.div`
	grid-area: tour-l3booster;
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: 500;
	font-size: 1.2em;
	line-height: 1;
	margin-top: 0.2em;
	text-transform: capitalize;
	color: ${colors.OCEAN_BLUE};
`;

const PriceContainer = styled.div`
	margin-top: 0.8em;
	grid-area: tour-price;
	color: ${colors.GREY['66']};
`;

class ProductCardComponentElements extends React.Component {
	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang } = this.props;
		const { productURL } = productCard;
		this.sendAnalyticsEvent();
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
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
		const {
			city,
			productCard,
			paramLang,
			className = '',
			amp,
			cardType,
			fullWidthCard,
		} = this.props;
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
			promotionLabel,
			productURL,
			discountedFuturesListingPrice,
		} = productCard;
		const hasFreeCancellation = cancellationPolicy
			? cancellationPolicy.get('cancellable')
			: false;
		const { displayName: primaryCategoryDisplayName } = primaryCategory;
		let productUrl =
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
			});
		const isDigitalExperienceProductCard = isDigitalExperienceProductCardfromProductUtils(
			productCard,
		);
		const duration = formatDurationToHoursMinutes(minDuration);
		if (amp) {
			productUrl = `${productUrl}?amp=1`;
		}
		const cashback = getProductCashback(productCard);

		return (
			<ProductCard
				className={`product-card-wrap ${className}`}
				itemProp='product'
				itemScope
				itemType='https://schema.org/Product'
				onClick={amp ? null : this.handleClick}
				on={amp ? `tap:AMP.navigateTo(url="${productUrl}")` : null}
				role={'button'}
				tabIndex={0}
				isAmp={amp}
			>
				<meta itemProp='url' content={productUrl} />
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={`https:${imageUrl}`} />
				<Link prefetch={false} href={productUrl} passHref>
					<a
						className='block'
						onClick={this.handleClick}
						target='_blank'
						rel='noopener noreferrer'
					>
						<CardContainer isAmp={amp} className='product-card'>
							<RenderOneOf
								positionalConditions={[
									isSafetyDetailsExists(allTags),
									isDigitalExperienceProductCard && duration,
									hasFreeCancellation,
								]}
							>
								<SafeFlag isProductCard />
								<FloatingRibbon
									string={duration}
									iconSymbolID={'timer-clock'}
								/>
								<CancellationRibbon
									hasFreeCancellation={hasFreeCancellation}
								/>
							</RenderOneOf>

							<ProductImage>
								<LazyImage
									className='product-image'
									alt={name}
									url={imageUrl}
									width={336}
									height={210}
									render={false}
									layout={amp ? 'responsive' : null}
								/>
							</ProductImage>
							<ProductContent hasL3Booster={promotionLabel}>
								<L2Booster>
									{cityName
										? cityName
										: truncateWithEllipsis({
												text: primaryCategoryDisplayName,
												limit: fullWidthCard ? 40 : 25,
										  })}
								</L2Booster>

								<ProductTitle
									className='product-title block'
									onClick={this.handleClick}
								>
									{truncateWithEllipsis({
										text: name,
										limit: fullWidthCard ? 85 : 65,
									})}
								</ProductTitle>

								<Conditional if={promotionLabel}>
									<L3Booster>
										{truncateWithEllipsis({
											text:
												promotionLabel?.toLowerCase() ||
												'',
											limit: fullWidthCard ? 50 : 30,
										})}
									</L3Booster>
								</Conditional>
								<ProductRatingContainer
									className='product-review-wrapper'
									{...(averageRating && {
										itemProp: 'aggregateRating',
										itemScope: true,
										itemType:
											'https://schema.org/AggregateRating',
									})}
								>
									<Conditional
										if={
											cardType ===
											PRODUCT_CARD_TYPES.REGULAR
										}
									>
										<Ratings>
											<div className='product-rating'>
												<LSpan className='block'>
													{averageRating
														? averageRating.toFixed(
																1,
														  )
														: strings.CMN_NEW}
												</LSpan>
												<StarSvg className='star-svg' />
											</div>
											<Conditional
												if={
													averageRating > 0 &&
													reviewCount > 0
												}
											>
												<Reviews>
													<meta
														itemProp='ratingCount'
														content={reviewCount}
													/>
													(
													{truncateNumber(
														reviewCount,
													)}
													)
												</Reviews>
											</Conditional>
										</Ratings>
									</Conditional>
								</ProductRatingContainer>
								<PriceContainer>
									<PriceBlock
										listingPrice={listingPrice}
										showSavings={true}
										cashback={cashback}
										hasDf={!!discountedFuturesListingPrice}
									/>
								</PriceContainer>
							</ProductContent>
							<Conditional
								if={cardType === PRODUCT_CARD_TYPES.REGULAR}
							>
								<WishlistHeart
									productId={id}
									className='wishlist-flag'
								/>
							</Conditional>
						</CardContainer>
					</a>
				</Link>
			</ProductCard>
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
	amp: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const { id, router, searchCardData } = ownProps;
	if (searchCardData) {
		return {
			productCard: searchCardData,
			type: PRODUCT_CARD_TYPES.SEARCH_CARD,
		};
	}
	const productCard = getProductCard(state, id);
	const cityCode = productCard.get('cityCode');
	const city = getCity(state, cityCode);
	const paramLang = router.query.lang;
	return {
		productCard,
		city,
		paramLang,
		cardType: PRODUCT_CARD_TYPES.REGULAR,
	};
};

const ProductCardComponent = withAmp(
	withCookies(
		withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
	),
);

export default ProductCardComponent;
