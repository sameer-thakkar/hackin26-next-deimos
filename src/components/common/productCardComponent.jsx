/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import withCookies from 'HOC/withCookies';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { truncateNumber, truncateWithEllipsis } from 'Utils/gen';
import {
	getDescriptorByType,
	getProductCardClickUrl,
	getProductCashback,
	isDigitalExperienceProductCard as isDigitalExperienceProductCardfromProductUtils,
	// isSafetyDetailsExists,
} from 'Utils/productUtils';
import { getCity, getProductCard } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { formatDurationToHoursMinutes } from 'Utils/dateUtils';
import PlatformUtils from 'Utils/platformUtils';

/* Components/Containers */
import LazyImage from 'Components/common/lazyImage';
// import SafeFlag from 'Components/common/safeFlag';
import FloatingRibbon from 'Components/common/productCardRibbon';
import FreeCancellationRibbon from 'Components/common/freeCancellationRibbon';
import RenderOneOf from 'Components/common/renderOneOf';
import PriceBlock from 'Components/common/priceBlock';
import Conditional from 'Components/common/conditional';
import withAmp from 'HOC/withAmp';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';
import {
	DESCRIPTORS,
	PRODUCT_CARD_TYPE,
	PRODUCT_CARD_TYPES,
} from 'Constants/constants';

/* Assets */
import { StarSvg } from 'Assets/svg/feedPage';
import { InstantConfirmationSvg } from 'Assets/svg/product';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

export const ProductCard = styled.div`
	position: relative;
	display: flex;
	width: ${({ isAmp, isComparisonTable, fullWidthCards, isTopPicks }) =>
		isAmp
			? '100%'
			: fullWidthCards && isTopPicks
			? 'calc(100vw - 3.4em)'
			: fullWidthCards
			? 'calc(100vw - 4em)'
			: isComparisonTable
			? '38.4em'
			: '28.2em'};
	cursor: pointer;
	outline: none;
	margin: ${props => (props.isProductPage ? '1.15rem' : 0)};
	top: 0;

	a {
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		margin: ${props => (props.isProductPage ? '0 1.6rem 0 0' : 0)};
		width: ${({ isAmp, isComparisonTable, fullWidthCards, isTopPicks }) =>
			isAmp
				? '100%'
				: fullWidthCards && isTopPicks
				? 'calc(100vw - 5em)'
				: fullWidthCards
				? 'calc(100vw - 4.8em)'
				: isComparisonTable
				? '38.4em'
				: '27em'};

		${({ verticalGapBetweenCard }) =>
			verticalGapBetweenCard && `margin-bottom: 3.2em;`};
	}

	@media (min-width: 768px) {
		&:hover {
			top: -0.3em;
			transition: top 0.2s ease-in-out 0s;
		}
	}
`;

const CardContainer = styled.div`
	display: grid;
	grid-row-gap: 0.8em;
	grid-template-rows: ${({ isComparisonTable }) =>
		isComparisonTable ? `auto` : '17.6rem auto'};
	width: 100%;
	align-content: start;

	@media (max-width: 768px) {
		grid-template-rows: ${({ fullWidthCards }) =>
			fullWidthCards ? `auto` : '16.8rem auto'};
	}
`;

const ProductImage = styled.div`
	overflow: hidden;
	border-radius: 0.4em;
	${({ isTopPicks }) =>
		isTopPicks &&
		`
		border-top-right-radius: 0.4em;
		border-top-left-radius: 0.4em;
		border-bottom-right-radius: 0;
		border-bottom-left-radius: 0;
  	`}

	img {
		background: linear-gradient(
			249.08deg,
			#e6e5e5 25.57%,
			rgba(249, 247, 247, 0.55) 97.08%
		);
		min-height: 17.6rem;
		height: 100%;
		width: 100%;

		@media (max-width: 768px) {
			min-height: 16.8rem;
		}
	}
`;

const ProductContent = styled.div`
	display: grid;
	grid-gap: 0.4em;
	grid-template-columns: 1fr auto;
	grid-template-areas:
		'tour-l2booster tour-rating'
		'tour-name tour-name'
		${({ hasDescriptors }) =>
			hasDescriptors ? `'tour-descriptors tour-descriptors'` : ''}
		'tour-price tour-price';
	${({ isTopPicks }) =>
		isTopPicks &&
		`
		padding: 0 1.6em;
  	`}
`;

const L2Booster = styled.div`
	grid-area: tour-l2booster;
	align-self: center;

	span {
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const ProductTitle = styled.h3`
	grid-area: tour-name;
	color: ${colors.GREY[44]};
	white-space: break-spaces;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
	width: 270px;
	display: -webkit-box !important;
	-webkit-box-orient: vertical !important;
	-webkit-line-clamp: 2;
	overflow: hidden;
`;

const ProductRatingContainer = styled.div`
	grid-area: tour-rating;
	justify-self: right;
	display: flex;
	align-items: center;

	span.rating-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}

	svg {
		margin: 1px 0 0 0.2rem;
		height: 1.2rem;
		width: 1.2rem;
		fill: ${colors.CANDY_PINK};
	}
`;

const Ratings = styled.div`
	display: grid;
	grid-template-columns: auto auto;

	.product-rating {
		letter-spacing: 0.05em;
		text-transform: uppercase;
		display: flex;
		justify-content: center;
		align-items: baseline;
		color: ${colors.CANDY_PINK};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const Reviews = styled.span`
	&.review-count {
		margin-left: 0.4rem;
		text-transform: uppercase;
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const PriceContainer = styled.div`
	margin-top: 0.8rem;
	grid-area: tour-price;
	color: ${colors.GREY['66']};
`;

const Descriptors = styled.div`
	grid-area: tour-descriptors;
	display: grid;
	align-items: flex-start;
	grid-row-gap: 0.6em;
	margin: 0.4em 0 0.1em 0;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	grid-column-gap: 0.4rem;
	align-items: end;

	span {
		color: ${colors.GREY['66']};
		font-size: 1.4rem !important;
		line-height: 16px !important;
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

class ProductCardComponentElements extends React.Component {
	handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		const { productCard, paramLang } = this.props;
		const { productURL, clickEvent } = productCard;
		if (clickEvent) clickEvent();
		this.sendAnalyticsEvent();
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
			});

		if (!PlatformUtils.isDesktop()) {
			// Do not open a new tab if on mobile
			this.props.router.push(clickUrl);
		} else {
			window.open(clickUrl, '_blank');
		}

		return false;
	};

	sendAnalyticsEvent = () => {
		const {
			productCard: { id },
			cardIndex,
			isComparisonTable,
		} = this.props;
		trackEvent({
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			Position: cardIndex,
			'Card Type': isComparisonTable
				? PRODUCT_CARD_TYPE.COMPARISON
				: PRODUCT_CARD_TYPE.STANDARD,
		});
	};

	render() {
		const {
			city,
			productCard,
			paramLang,
			className = '',
			amp,
			cardType,
			fullWidthCard,
			isComparisonTable,
			fullWidthCards,
			isTopPicks,
			verticalGapBetweenCard,
			showCityName,
			isProductPage,
		} = this.props;
		const cityName = city && showCityName ? city?.get('displayName') : '';
		const {
			id,
			name,
			imageUrl,
			listingPrice,
			averageRating,
			reviewCount,
			primaryCollection,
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
		const primaryCollectionDisplayName =
			primaryCollection?.get('displayName') || '';
		let productUrl =
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
			});
		const l2BoosterText = cityName
			? cityName
			: truncateWithEllipsis({
					text: primaryCollectionDisplayName,
					limit: fullWidthCard ? 40 : 25,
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
		const hasDescriptors = !!listingPrice && hasInstantConfirmation;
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
				isComparisonTable={isComparisonTable}
				fullWidthCards={fullWidthCards}
				isTopPicks={isTopPicks}
				verticalGapBetweenCard={verticalGapBetweenCard}
				isProductPage={isProductPage}
			>
				<meta itemProp='url' content={productUrl} />
				<meta itemProp='name' content={name} />
				<meta itemProp='image' content={`https:${imageUrl}`} />

				<CardContainer
					isAmp={amp}
					className='product-card'
					fullWidthCards={fullWidthCards}
					isComparisonTable={isComparisonTable}
				>
					<RenderOneOf
						positionalConditions={[
							// isSafetyDetailsExists(allTags),
							isDigitalExperienceProductCard && duration,
							hasFreeCancellation,
						]}
					>
						{/*<SafeFlag isProductCard />*/}
						<FloatingRibbon
							string={duration}
							iconSymbolID={'timer-clock'}
						/>
						<FreeCancellationRibbon
							hasFreeCancellation={hasFreeCancellation}
						/>
					</RenderOneOf>

					<ProductImage isTopPicks={isTopPicks}>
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
					<ProductContent
						hasDescriptors={hasDescriptors}
						isTopPicks={isTopPicks}
					>
						<Conditional if={l2BoosterText}>
							<L2Booster>
								<LSpan className='block'>{l2BoosterText}</LSpan>
							</L2Booster>
						</Conditional>

						<Link prefetch={false} href={productUrl} passHref>
							<ProductTitle
								onClick={this.handleClick}
								target='_blank'
								rel='noopener noreferrer'
								className='product-title block'
								as={'a'}
							>
								{name}
							</ProductTitle>
						</Link>

						<Conditional if={hasDescriptors}>
							<Descriptors>
								<Conditional if={hasInstantConfirmation}>
									<Descriptor key={'instant-confirmation'}>
										<InstantConfirmationSvg />
										<LSpan>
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
										<LSpan className={'rating-count'}>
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
										<Reviews className={'review-count'}>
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
				</CardContainer>
			</ProductCard>
		);
	}
}

ProductCardComponentElements.propTypes = {
	productCard: PropTypes.object,
	city: PropTypes.object, // NOTE: this is specific to this product card, irrespective of current city
	showCityName: PropTypes.bool,
	className: PropTypes.string,
	paramLang: PropTypes.string,
	renderImageInServer: PropTypes.bool,
	cookies: PropTypes.object,
	amp: PropTypes.bool,
	isComparisonTable: PropTypes.bool,
	fullWidthCards: PropTypes.bool,
	isTopPicks: PropTypes.bool,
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
