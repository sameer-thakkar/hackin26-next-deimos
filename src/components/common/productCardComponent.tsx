
import React from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import L1Booster from 'Components/common/l1Booster';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import PriceBlock from 'Components/common/priceBlock';

import { StarSvg } from 'Assets/svg/feedPage';
import { InstantConfirmationSvg } from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';
import { truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getDescriptorByType,
	getProductCardClickUrl,
	getProductCashback,
	productCardBoosterOrder,
	productHasSpecialOffer,
} from 'Utils/productUtils';
import { getCity, getCurrentPage, getProductCard } from 'Utils/stateUtils';
import { isCityPageUrl, isListPageUrl } from 'Utils/urlUtils';

import {
	DESCRIPTORS,
	PAGE_TYPE,
	PRODUCT_CARD_TYPE,
	PRODUCT_CARD_TYPES,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const ProductCardMediaCarousel = dynamic(() => import('./mediaCarousel'));

export const ProductCard = styled.div<{
	isComparisonTable?: boolean;
	fullWidthCards?: boolean;
	isTopPicks?: boolean;
	verticalGapBetweenCard?: boolean;
	isProductPage?: boolean;
}>`
	position: relative;
	display: flex;
	width: ${({ isComparisonTable, fullWidthCards, isTopPicks }) =>
		fullWidthCards && isTopPicks
			? 'calc(100vw - 3.4em)'
			: fullWidthCards
			? 'calc(100vw - 4em)'
			: isComparisonTable
			? '38.4em'
			: '28.2em'};
	cursor: pointer;
	outline: none;
	margin: ${props => ((props as any).isProductPage ? '1.15rem' : 0)};
	top: 0;

	a {
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		margin: ${props => ((props as any).isProductPage ? '0 1.6rem 0 0' : 0)};
		width: ${({ isComparisonTable, fullWidthCards, isTopPicks }) =>
			fullWidthCards && isTopPicks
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
			top: -0.3rem;
			transition: top 0.2s ease-in-out 0s;
		}
	}
`;

const CardContainer = styled.div<{
	isComparisonTable?: boolean;
	fullWidthCards?: boolean;
}>`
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

const ProductImage = styled.div<{
	$carousel?: boolean;
	isTopPicks?: boolean;
	isComparisonTable?: boolean;
	$isPinnedCard?: boolean;
}>`
	overflow: hidden;
	isolation: isolate;
	border-radius: ${({ $carousel }) => ($carousel ? '0.8rem' : '0.4rem')};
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
		min-height: ${({ $isPinnedCard }) =>
			$isPinnedCard ? '20.4rem' : '16.8rem'};
	}
`;

const ProductContent = styled.div<{
	hasDescriptors?: boolean;
	isTopPicks?: boolean;
}>`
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

export const PriceContainer = styled.div<{ $isPinnedCard?: boolean }>`
	margin-top: ${({ $isPinnedCard }) => ($isPinnedCard ? '3.2rem' : '0.8rem')};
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

type ProductCardComponentElementsProps = {
	productCard?: any;
	city?: any;
	showCityName?: boolean;
	className?: string;
	paramLang?: string;
	renderImageInServer?: boolean;
	cookies?: any;
	isComparisonTable?: boolean;
	fullWidthCards?: boolean;
	isTopPicks?: boolean;
	video?: any;
};

type ProductCardComponentElementsState = any;

class ProductCardComponentElements extends React.Component<
	ProductCardComponentElementsProps,
	ProductCardComponentElementsState
> {
	state = {
		showLoaderView: false,
	};

	handleClick = (e: any) => {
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
			(this.props as any).router.push(clickUrl);
		} else {
			window.open(clickUrl, '_blank');
		}

		return false;
	};

	sendAnalyticsEvent = () => {
		const {
			productCard: { id },
			// @ts-expect-error TS(2339): Property 'cardIndex' does not exist on type 'Reado... Remove this comment to see the full error message
			cardIndex,
			isComparisonTable,
			// @ts-expect-error TS(2339): Property 'isPinnedCard' does not exist on type 'Re... Remove this comment to see the full error message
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
			// @ts-expect-error TS(2339): Property 'priority' does not exist on type 'Readon... Remove this comment to see the full error message
			priority = false,
			paramLang,
			className = '',
			// @ts-expect-error TS(2339): Property 'cardType' does not exist on type 'Readon... Remove this comment to see the full error message
			cardType,
			isComparisonTable,
			fullWidthCards,
			isTopPicks,
			// @ts-expect-error TS(2339): Property 'verticalGapBetweenCard' does not exist o... Remove this comment to see the full error message
			verticalGapBetweenCard,
			// @ts-expect-error TS(2339): Property 'isProductPage' does not exist on type 'R... Remove this comment to see the full error message
			isProductPage,
			// @ts-expect-error TS(2339): Property 'pageType' does not exist on type 'Readon... Remove this comment to see the full error message
			pageType,
			// @ts-expect-error TS(2339): Property 'router' does not exist on type 'Readonly... Remove this comment to see the full error message
			router,
			video,
			// @ts-expect-error TS(2339): Property 'carousel' does not exist on type 'Readon... Remove this comment to see the full error message
			carousel = false,
			// @ts-expect-error TS(2339): Property 'isPinnedCard' does not exist on type 'Re... Remove this comment to see the full error message
			isPinnedCard,
		} = this.props;
		const {
			id,
			name,
			imageUrl,
			listingPrice,
			averageRating,
			reviewCount,
			primaryCollection,
			cancellationPolicy,
			combo,
			productURL,
			descriptors,
			listingAvailability,
			primarySubCategory,
			primaryCategory,
			media: { productImages },
			microBrandsHighlight,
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
		const hasInstantConfirmation =
			getDescriptorByType({
				descriptorType: DESCRIPTORS.INSTANT_CONFIRMATION,
				descriptors,
			}) || false;
		const cashback = getProductCashback(productCard);
		const hasDescriptors = !!listingPrice && hasInstantConfirmation;
		const constructStructuralData = averageRating > 0 && reviewCount > 0;
		const { pathname } = router;
		const hasSpecialOffer =
			!!listingPrice &&
			productHasSpecialOffer({
				microBrandsHighlight,
			});
		const isLttProduct = primaryCollection?.id === 167;

		return (
			<ProductCard
				className={`product-card-wrap ${className}`}
				onClick={this.handleClick}
				role={'button'}
				tabIndex={0}
				isComparisonTable={isComparisonTable}
				fullWidthCards={fullWidthCards}
				isTopPicks={isTopPicks}
				verticalGapBetweenCard={verticalGapBetweenCard}
				isProductPage={isProductPage}
			>
				<CardContainer
					className='product-card'
					fullWidthCards={fullWidthCards}
					isComparisonTable={isComparisonTable}
				>
					<Conditional if={l1Booster}>
						<L1Booster boosterText={l1Booster} />
					</Conditional>
					<Conditional if={hasSpecialOffer && isLttProduct}>
						<L1Booster
							boosterText={'🤑 ' + strings.SPECIAL_OFFER}
						/>
					</Conditional>
					<ProductImage
						$carousel={carousel}
						$isPinnedCard={isPinnedCard}
						isTopPicks={isTopPicks}
						isComparisonTable={isComparisonTable}
					>
						{carousel ? (
							<ProductCardMediaCarousel
								images={productImages}
								video={video}
								width={327}
								height={204}
								id={id}
							/>
						) : (
							<Image
								className='product-image'
								alt={name}
								src={imageUrl}
								width={327}
								height={204}
								layout={'responsive'}
								priority={priority}
							/>
						)}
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
							{/* @ts-expect-error TS(2786): 'PriceBlock' cannot be used as a JSX component. */}
							<PriceBlock
								listingPrice={listingPrice}
								showSavings={true}
								// @ts-expect-error TS(2322): Type 'string | null' is not assignable to type 'st... Remove this comment to see the full error message
								cashback={cashback}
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

const mapStateToProps = (state: any, ownProps: any) => {
	const { id, router, searchCardData } = ownProps;
	const productCard = getProductCard(state, id);
	const cityCode = productCard?.cityCode;
	const city = getCity(state, cityCode);
	const pageType = getCurrentPage(state);
	const {
		query: { lang: paramLang },
	} = router;

	if (searchCardData) {
		return {
			productCard: searchCardData,
			cardType: PRODUCT_CARD_TYPES.REGULAR,
			city,
			paramLang,
		};
	}
	return {
		productCard,
		city,
		paramLang,
		pageType,
		cardType: PRODUCT_CARD_TYPES.REGULAR,
	};
};

const ProductCardComponent = withCookies(
	withRouter(connect(mapStateToProps)(ProductCardComponentElements)),
);

export default ProductCardComponent;
