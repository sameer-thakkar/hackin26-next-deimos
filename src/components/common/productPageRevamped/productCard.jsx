import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { truncateNumber, truncateWithEllipsis } from 'Utils/gen';

import {
	getDescriptorByType,
	getProductCardClickUrl,
	getProductCashback,
	isDigitalExperienceProductCard as isDigitalExperienceProductCardfromProductUtils,
	isSafetyDetailsExists,
} from 'Utils/productUtils';
import { getCity, getProductCard, getSandboxID } from 'Utils/stateUtils';
import LazyImage from '../lazyImage';
import { strings } from 'Constants/strings';
import { StarSvg } from 'Assets/svg/feedPage';
import { trackEvent } from 'Utils/analytics';
import { InstantConfirmationSvg } from 'Assets/svg/product';
import SafeFlag from 'Components/common/safeFlag';
import FloatingRibbon from 'Components/common/productCardRibbon';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import RenderOneOf from 'Components/common/renderOneOf';
import PriceBlock from './priceBlock';
import Conditional from '../conditional';
import colors from 'Static/typography/colors';
import withAmp from 'HOC/withAmp';
import { DESCRIPTORS, PRODUCT_CARD_TYPES } from 'Constants/constants';
import LSpan from '../localizedTags/localizedSpan';
import fonts from 'Static/typography/fonts';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import WishlistButton from 'Components/desktop/productPageRevamped/wishListButton';
import PlatformUtils from 'Utils/platformUtils';

export const ProductCard = styled.div`
	position: relative;
	display: flex;
	width: ${({ isAmp }) => (isAmp ? '100%' : '28.3em')};
	cursor: pointer;
	outline: none;

	margin: 1.15em;
	width: 28.3em;

	&:hover {
		transform: translateY(-0.3em);
		transition: all 0.2s ease-in-out 0s;
	}
	a {
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		margin: 0 1.2rem 0 0;
		:hover {
			transform: none;
		}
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
		${({ hasDescriptors }) =>
			hasDescriptors ? `'tour-descriptors tour-descriptors'` : ''}
		'tour-price tour-price';
`;

const L2Booster = styled.div`
	grid-area: tour-l2booster;
	/* margin-bottom: 0.2em; */
	color: ${colors.GREY['88']};
	align-self: center;
	justify-self: left;
	span {
		font-family: ${fonts.HALYARD_TEXT};
		font-style: normal;
		font-size: 1.2em;
		line-height: 1.3333333333em;
		color: ${colors.GREY['88']};
	}
	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const L2BoosterLegacy = styled(L2Booster)`
	padding: unset;
	background: unset;
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: 500;
	font-size: 1.2em;
	line-height: 0.92;
	/* align-self: unset; */
	justify-self: unset;
`;

const ProductTitle = styled.h3`
	grid-area: tour-name;
	font-family: ${fonts.HALYARD_DISPLAY};
	font-style: normal;
	font-weight: 500;
	color: ${colors.GREY[44]};
	font-size: 1.7em;
	letter-spacing: 0.06rem;
	line-height: 1.1764705882em;
	white-space: break-spaces;
`;

const ProductRatingContainer = styled.div`
	grid-area: tour-rating;
	justify-self: right;
	display: flex;
	align-items: center;
	span {
		font-family: ${fonts.HALYARD_TEXT};
		font-style: normal;
		font-weight: 500;
		font-size: 1.2em;
	}
	svg {
		width: 0.9em;
		margin-left: 0.4em;
		fill: ${colors.CANDY_PINK};
	}
`;

const Ratings = styled.div`
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.4em;
	align-items: center;
	.product-rating {
		span {
			font-size: 12px;
			line-height: 20px;
			text-transform: uppercase;
			color: ${colors.CANDY_PINK_1};
		}
		display: flex;
		align-items: center;
	}
`;

const Reviews = styled.div`
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: normal;
	letter-spacing: 0.05em;
	text-transform: uppercase;
	font-size: 1.2em;
	line-height: 20px;
	color: ${colors.GREY['88']};
`;

const PriceContainer = styled.div`
	margin-top: 0.8em;
	grid-area: tour-price;
	color: ${colors.GREY['66']};
`;

const Descriptors = styled.div`
	grid-area: tour-descriptors;
	display: grid;
	align-items: flex-start;
	grid-row-gap: 0.6em;
	margin: 0.6em 0;
	margin-bottom: 0.1em;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	color: ${colors.BEACH};
	grid-column-gap: 0.8em;
	align-items: center;
	span {
		font-size: 1.2em;
		line-height: 1.3333333333em;
		font-weight: 400;
	}
	svg {
		stroke: ${colors.BEACH} !important;
		height: 1.6em;
		width: 1.6em;
	}
`;

class ProductCardComponentElements extends React.Component {
	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang, router } = this.props;
		const { productURL } = productCard;
		this.sendAnalyticsEvent();
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
			});
		if (!PlatformUtils.isDesktop()) {
			// Do not open a new tab if on mobile
			router.push(clickUrl);
		} else {
			window.open(clickUrl, '_blank');
		}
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
			productURL,
			discountedFuturesListingPrice,
			descriptors,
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
		const hasInstantConfirmation =
			getDescriptorByType({
				descriptorType: DESCRIPTORS.INSTANT_CONFIRMATION,
				descriptors,
			}) || false;
		const cashback = getProductCashback(productCard);
		const isDescriptorsVariant = true;
		const hasDescriptors =
			!!listingPrice && isDescriptorsVariant && hasInstantConfirmation;
		const constructStructuralData = averageRating > 0 && reviewCount > 0;
		return (
			<ProductCard
				className={`product-card-wrap ${className}`}
				{...(constructStructuralData && {
					itemProp: 'product',
					itemScope: true,
					itemType: 'https://schema.org/Product',
				})}
				onClick={amp ? null : this.handleClick}
				on={amp ? `tap:AMP.navigateTo(url="${productUrl}")` : null}
				role={'button'}
				tabIndex={0}
				isAmp={amp}
			>
				<Conditional if={constructStructuralData}>
					<meta itemProp='url' content={productUrl} />
					<meta itemProp='name' content={name} />
					<meta itemProp='image' content={`https:${imageUrl}`} />
				</Conditional>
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
						<FreeCancellationRibbon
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
					<ProductContent hasDescriptors={hasDescriptors}>
						<Conditional if={isDescriptorsVariant}>
							<L2Booster>
								<LSpan className='block'>
									{cityName
										? cityName
										: truncateWithEllipsis({
												text: primaryCategoryDisplayName,
												limit: fullWidthCard ? 40 : 25,
										  })}
								</LSpan>
							</L2Booster>
						</Conditional>
						<Conditional if={!isDescriptorsVariant}>
							<L2BoosterLegacy>
								{cityName
									? cityName
									: truncateWithEllipsis({
											text: primaryCategoryDisplayName,
											limit: fullWidthCard ? 40 : 25,
									  })}
							</L2BoosterLegacy>
						</Conditional>

						<Link prefetch={false} href={productUrl} passHref>
							<ProductTitle
								onClick={this.handleClick}
								target='_blank'
								rel='noopener noreferrer'
								className='product-title block'
								as={'a'}
							>
								{truncateWithEllipsis({
									text: name,
									limit: fullWidthCard ? 85 : 65,
								})}
							</ProductTitle>
						</Link>

						<Conditional
							if={hasDescriptors && isDescriptorsVariant}
						>
							<Descriptors>
								<Conditional if={hasInstantConfirmation}>
									<Descriptor key={'instant-confirmation'}>
										<InstantConfirmationSvg
											strokeColor={colors.BEACH}
										/>
										<LSpan className='block'>
											{strings.PPD_INSTANT_CONFIRMATION}
										</LSpan>
									</Descriptor>
								</Conditional>
							</Descriptors>
						</Conditional>
						<ProductRatingContainer
							className='product-review-wrapper'
							{...(constructStructuralData && {
								itemProp: 'aggregateRating',
								itemScope: true,
								itemType: 'https://schema.org/AggregateRating',
							})}
						>
							<Conditional
								if={cardType === PRODUCT_CARD_TYPES.REGULAR}
							>
								<Ratings>
									<div className='product-rating'>
										<LSpan className='block'>
											{averageRating
												? averageRating.toFixed(1)
												: strings.CMN_NEW}
										</LSpan>
										<Conditional if={averageRating}>
											<StarSvg className='star-svg' />
										</Conditional>
									</div>
									<Conditional if={constructStructuralData}>
										<meta
											itemProp='bestRating'
											content={5}
										/>
										<meta
											itemProp='worstRating'
											content={1}
										/>
										<meta
											itemProp='ratingValue'
											content={averageRating}
										/>
										<meta
											itemProp='ratingCount'
											content={reviewCount}
										/>
										<meta
											itemProp='reviewCount'
											content={reviewCount}
										/>
										<Reviews>
											({truncateNumber(reviewCount)})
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
					<Conditional if={cardType === PRODUCT_CARD_TYPES.REGULAR}>
						<WishlistButton
							productId={id}
							strokeColor={colors.WHITE}
							showSaveText={false}
						/>
					</Conditional>
				</CardContainer>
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
	const experimentVariant = getABTestingVariantBySandboxId(
		EXPERIMENT_NAMES.PRODUCT_CARD_EXPERIMENT,
		getSandboxID(state),
		true,
	);
	return {
		productCard,
		city,
		paramLang,
		cardType: PRODUCT_CARD_TYPES.REGULAR,
		experimentVariant,
	};
};

const ProductCardComponent = withAmp(
	withCookies(
		withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
	),
);

export default ProductCardComponent;
