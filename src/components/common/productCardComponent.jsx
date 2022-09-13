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
import { truncateNumber } from 'Utils/gen';
import {
	getDescriptorByType,
	getNextAvailableDateInHumanReadableFormat,
	getProductCardClickUrl,
	getProductCashback,
	productCardBoosterOrder,
} from 'Utils/productUtils';
import {
	getCity,
	getCurrentLanguageCode,
	getCurrentPage,
	getProductCard,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { isListPageUrl, isCityPageUrl } from 'Utils/urlUtils';

/* Components/Containers */
import Image from 'Components/common/image';
import L1Booster from 'Components/common/l1Booster';
import PageLoader from 'Components/common/pageLoader';
import PriceBlock from 'Components/common/priceBlock';
import Conditional from 'Components/common/conditional';
import withAmp from 'HOC/withAmp';
import LSpan from 'Components/common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';
import {
	DESCRIPTORS,
	PAGE_TYPE,
	PRODUCT_CARD_TYPE,
	PRODUCT_CARD_TYPES,
} from 'Constants/constants';
import { VARIANTS } from 'Constants/experiments';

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

	min-height: ${({ isComparisonTable }) =>
		isComparisonTable ? '24rem' : '17.6rem'};
	width: 100%;
	position: relative;

	img {
		background: linear-gradient(
			249.08deg,
			#e6e5e5 25.57%,
			rgba(249, 247, 247, 0.55) 97.08%
		);
	}

	@media (max-width: 768px) {
		min-height: 16.8rem;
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
		'next-available-date next-available-date'
		'tour-price tour-price';
	${({ isTopPicks }) =>
		isTopPicks &&
		`
		padding: 0 1.2rem;
  	`}
`;

const L2Booster = styled.div`
	grid-area: tour-l2booster;
	align-self: center;

	span {
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_XS)};
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
		width: 19.5rem;
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const ProductTitle = styled.h3`
	&.product-title {
		grid-area: tour-name;
		color: ${colors.GREY[44]};
		white-space: break-spaces;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)};
		width: 100%;
		display: -webkit-box !important;
		-webkit-box-orient: vertical !important;
		-webkit-line-clamp: 2;
		overflow: hidden;
	}
`;

export const ProductRatingContainer = styled.div`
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

export const Ratings = styled.div`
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

export const Reviews = styled.span`
	&.review-count {
		margin-left: 0.4rem;
		text-transform: uppercase;
		color: ${colors.GREY['88']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

export const PriceContainer = styled.div`
	margin-top: 0.8em;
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

export const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	grid-column-gap: 0.4rem;
	align-items: end;

	.descriptor-text {
		color: ${colors.GREY['66']};
		font-size: 1.4rem;
		line-height: 1.6rem;
		font-family: ${fonts.HALYARD.TEXT};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const NextAvailableDateContainer = styled.div`
	margin-top: 0.4rem;
	grid-area: next-available-date;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
		color: ${colors.BEACH};
	}
`;

class ProductCardComponentElements extends React.Component {
	state = {
		showLoaderView: false,
	};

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
			this.setState({
				showLoaderView: true,
			});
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
			isPinnedCard,
		} = this.props;
		trackEvent({
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			Position: cardIndex,
			'Card Type': isComparisonTable
				? PRODUCT_CARD_TYPE.COMPARISON
				: isPinnedCard
				? PRODUCT_CARD_TYPE.PINNED
				: PRODUCT_CARD_TYPE.STANDARD,
		});
	};

	render() {
		const { showLoaderView } = this.state;
		if (showLoaderView) {
			return <PageLoader />;
		}
		const {
			city,
			productCard,
			paramLang,
			className = '',
			amp,
			cardType,
			isComparisonTable,
			fullWidthCards,
			isTopPicks,
			verticalGapBetweenCard,
			isProductPage,
			pageType,
			router,
			lang,
			nextAvailableDateExpVariant,
		} = this.props;
		const {
			name,
			imageUrl,
			listingPrice,
			averageRating,
			reviewCount,
			primaryCollection,
			cancellationPolicy,
			combo,
			productURL,
			discountedFuturesListingPrice,
			descriptors,
			listingAvailability,
			primarySubCategory,
			primaryCategory,
		} = productCard;
		let l2Booster;
		const cityName = city?.['displayName'] || '';
		const primaryCollectionDisplayName =
			primaryCollection?.['displayName'] || '';
		const primarySubCategoryDisplayName =
			primarySubCategory?.['displayName'] || '';
		const primaryCategoryDisplayName =
			primaryCategory?.['displayName'] || '';
		const paxAvailabilityOnNextDate =
			listingAvailability?.['nextAvailableDate']?.['availability'];
		const numPaxAvailabilityOnNextDate =
			listingAvailability?.['nextAvailableDate']?.['remaining'];
		const nextAvailableDate = listingAvailability?.nextAvailableDate?.date;
		const hasFreeCancellation = cancellationPolicy
			? cancellationPolicy?.['cancellable']
			: false;
		const hasSellingOutFastBooster =
			paxAvailabilityOnNextDate === 'LIMITED' &&
			numPaxAvailabilityOnNextDate < 9 &&
			numPaxAvailabilityOnNextDate > 0;
		const availableBoostersInfo = productCardBoosterOrder({
			hasSellingOutFastBooster,
			hasFreeCancellation,
		});
		let l1Booster = availableBoostersInfo?.[0];
		availableBoostersInfo.shift();
		const availableBoostersInfoLength = availableBoostersInfo.length;
		switch (pageType) {
			case PAGE_TYPE.HOME:
				l2Booster = cityName;
				break;
			case PAGE_TYPE.CITY:
				l2Booster = primaryCollectionDisplayName;
				if (!l2Booster) {
					l2Booster = primarySubCategoryDisplayName;
				}
				if (!l2Booster) {
					if (availableBoostersInfoLength > 0)
						l2Booster = availableBoostersInfo[0];
					else {
						l2Booster = l1Booster;
						l1Booster = '';
					}
				}
				break;
			case PAGE_TYPE.SUB_CATEGORY:
				l2Booster = primaryCollectionDisplayName;
				if (!l2Booster) {
					l2Booster = primaryCategoryDisplayName;
				}
				if (!l2Booster) {
					if (availableBoostersInfoLength > 0)
						l2Booster = availableBoostersInfo[0];
					else {
						l2Booster = l1Booster;
						l1Booster = '';
					}
				}
				break;
			case PAGE_TYPE.CATEGORY:
				l2Booster = primaryCollectionDisplayName;
				if (!l2Booster) {
					l2Booster = primarySubCategoryDisplayName;
				}
				break;
			default:
				l2Booster = primarySubCategoryDisplayName;
				break;
		}
		if (combo && pageType !== PAGE_TYPE.SUB_CATEGORY) {
			l2Booster = strings.BOOSTERS.COMBO;
		}
		let productUrl =
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
			});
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
		const { pathname } = router;
		return (
			<ProductCard
				className={`product-card-wrap ${className}`}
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
				<CardContainer
					isAmp={amp}
					className='product-card'
					fullWidthCards={fullWidthCards}
					isComparisonTable={isComparisonTable}
				>
					<Conditional if={l1Booster}>
						<L1Booster boosterText={l1Booster} />
					</Conditional>
					<ProductImage
						isTopPicks={isTopPicks}
						isComparisonTable={isComparisonTable}
					>
						<Image
							className='product-image'
							alt={name}
							src={imageUrl}
							width={336}
							height={210}
							layout={'responsive'}
						/>
					</ProductImage>
					<ProductContent
						hasDescriptors={hasDescriptors}
						isTopPicks={isTopPicks}
					>
						<Conditional if={l2Booster}>
							<L2Booster>
								<LSpan className='block'>{l2Booster}</LSpan>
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
						<Conditional if={hasDescriptors && !isTopPicks}>
							<Descriptors>
								<Conditional if={hasInstantConfirmation}>
									<Descriptor key={'instant-confirmation'}>
										<InstantConfirmationSvg />
										<LSpan className='descriptor-text'>
											{strings.PPD_INSTANT_CONFIRMATION}
										</LSpan>
									</Descriptor>
								</Conditional>
							</Descriptors>
						</Conditional>
						<Conditional
							if={
								fullWidthCards &&
								nextAvailableDate &&
								nextAvailableDateExpVariant ===
									VARIANTS.SHOW_NEXT_AVAILABLE_DATE
							}
						>
							<NextAvailableDateContainer>
								<LSpan>{`${
									strings.COLLECTIONS_PAGE.COMPARISON_TABLE
										.NEXT_AVAILABLE
								}: ${getNextAvailableDateInHumanReadableFormat({
									nextAvailableDate,
									lang,
								})}`}</LSpan>
							</NextAvailableDateContainer>
						</Conditional>
						<ProductRatingContainer className='product-review-wrapper'>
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
								addOfferMetaData={
									!(isListPageUrl(pathname) || isCityPageUrl)
								}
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
	const cityCode = productCard?.cityCode;
	const city = getCity(state, cityCode);
	const paramLang = router.query.lang;
	const pageType = getCurrentPage(state);
	const lang = getCurrentLanguageCode(state);
	return {
		productCard,
		city,
		paramLang,
		pageType,
		cardType: PRODUCT_CARD_TYPES.REGULAR,
		lang,
	};
};

const ProductCardComponent = withAmp(
	withCookies(
		withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
	),
);

export default ProductCardComponent;
