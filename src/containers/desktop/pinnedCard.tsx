// @ts-nocheck

import type { MouseEventHandler } from 'react';
import { useRef, useState } from 'react';
import { connect } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';
import { withZustandStore } from 'Zustand/hocs/withZustandStore';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import Conditional from 'Components/common/conditional';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceBlock from 'Components/common/priceBlock';
import {
	PriceContainer,
	ProductRatingContainer,
	Ratings,
	Reviews,
	StyledYourPickContainer,
} from 'Components/common/productCardComponent/styles';

import { StarSvg } from 'Assets/svg/feedPage';

import { trackEvent } from 'Utils/analytics';
import { onEnterKeyPress, truncateNumber } from 'Utils/gen';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import {
	getDescriptorList,
	getProductCardClickUrl,
	getProductCashback,
} from 'Utils/productUtils';
import { getProductCard } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';
import { descriptorSvg } from 'Constants/descriptorSvg';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const L1Booster = dynamic(() => import('Components/common/l1Booster'));
const ProductCardMediaCarousel = dynamic(
	() => import('Components/common/productMediaCarousel'),
);
const YourPickBadge = dynamic(
	() => import(/* webchunkName: 'YourPickBadgeSVG' */ 'Assets/yourPickBadge'),
);
const YourPickStar = dynamic(
	() => import(/* webchunkName: 'YourPickStarSVG' */ 'Assets/yourPickStar'),
);

const PinnedCardWrapper = styled.div<{ highlightedCard: boolean }>`
	display: grid;
	background-color: ${({ highlightedCard }) =>
		highlightedCard ? colors.WHITE : colors.GREY['F8']};
	${({ highlightedCard }) =>
		highlightedCard &&
		css`
			border: 1px solid ${colors.GREY_DS.G6};
		`};
	border-radius: 1rem;
	width: 100%;
	position: relative;
	grid-template-areas:
		'image heading descriptors'
		'image rating descriptors'
		'image booster descriptors'
		'image price descriptors';
	grid-template-columns: 23.9375rem 1.8936170213fr 1fr;
	grid-template-rows: 1fr;
	margin-top: 1.5rem;
`;

const ProductImage = styled.div`
	grid-template-areas: 'image';
	width: 24rem;
	border-radius: 1rem 0 0 1rem;
	overflow: hidden;
	isolation: isolate;

	@media only screen and (max-width: 1250px) {
		// filling the image to full container in case of smaller laptops
		height: 100%;
	}
`;

const ProductContentSection = styled.div`
	padding: 1.25rem 1.5rem;
	display: flex;
	flex-direction: column;
`;
const ProductHeadingLink = styled.a`
	overflow: hidden;
	display: -webkit-box !important;
	-webkit-line-clamp: 3;
	-webkit-box-orient: vertical;
	margin-bottom: 8px;

	.product-name {
		width: 95%;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const ProductBoostersL3 = styled.div`
	margin: 0.875rem 0 0;
	height: 1.25rem;

	.l3-boosters {
		color: ${colors.BLUE_TERTIARY};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const ProductDescriptorsSection = styled.div`
	grid-template-areas: 'descriptors';
	margin-right: 1.5rem;
	display: flex;

	.content {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: 1.25rem;
	}
`;

const VDivider = styled.div`
	border-left: 1px dashed ${colors.GREY['E2']};
	height: calc(100% - 4rem);
	margin-top: 2rem;
	width: 1.5rem;
`;

const ProductDescriptorsContent = styled.div`
	display: flex;
	justify-content: start;
	flex-wrap: wrap;
	margin-top: 1.5rem;
	row-gap: 0.75rem;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1rem auto;
	grid-column-gap: 0.5rem;
	width: 50%;

	span.descriptor-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	svg {
		height: 1rem;
		width: 1rem;
	}
`;

const PinnedCardCTAWrapper = styled.div`
	width: 15.75rem;
	height: 2.75rem;
`;

const StyledImageBadgeContainer = styled.div`
	position: relative;
`;

interface Props {
	productCardInfo: any;
	cityInfo: object;
	lang: string;
	hsid: any;
	productData?: any;
	currentCityCode: string;
	//ttd pinned card
	userPickPinnedCard?: boolean;
}

const PINNED_IMAGE = {
	WIDTH: 384,
	HEIGHT: 240,
};

const PinnedCardComponent = (props: Props) => {
	const ctaRef = useRef<HTMLButtonElement>(null);
	const [isCardActive, setisCardActive] = useState(false);
	const intl = useIntlAdapter();

	const {
		productCardInfo,
		lang,
		cityInfo,
		currentCityCode,
		userPickPinnedCard = false,
	} = props;
	const {
		id,
		name,
		imageUrl,
		listingPrice,
		averageRating,
		reviewCount,
		productURL,
		listingAvailability,
		cancellationPolicy,
		media: { productImages },
		ratingCount,
		showRatings = true,
	} = productCardInfo;

	const sendCtaEvent = (clickedCTA: boolean) => {
		const eventInformation = {
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			'Tour Group ID': id,
			'Card Type': userPickPinnedCard
				? PRODUCT_CARD_TYPE.GOOGLE_TTD_PINNED
				: PRODUCT_CARD_TYPE.PINNED,
			'CTA Clicked': clickedCTA,
		};
		trackEvent(eventInformation);
	};

	const handleClick: MouseEventHandler<HTMLDivElement> = e => {
		e.stopPropagation();
		e.preventDefault();
		sendCtaEvent(e.target === ctaRef?.current);

		const { cityCode: productCityCode } = cityInfo ?? {};
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
				paramCity:
					productCityCode !== currentCityCode ? currentCityCode : '',
			});

		window.open(clickUrl, '_blank');
	};

	const ratingsPresent = averageRating > 0 && ratingCount > 0 && showRatings;
	const productUrl =
		productURL ||
		getProductCardClickUrl({
			productCard: productCardInfo,
			paramLang: lang,
		});
	const prefixedImageUrl = sanitiseURLProtocol(imageUrl);
	const cashback = getProductCashback(productCardInfo);
	const descriptorsList = getDescriptorList(productCardInfo, intl)
		?.filter(x => x)
		?.slice(0, 4);
	const paxAvailabilityOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['availability'];
	const paxRemainingOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['remaining'];
	const hasSellingOutFastBooster =
		paxAvailabilityOnNextDate === 'LIMITED'
			? paxRemainingOnNextDate && paxRemainingOnNextDate < 9
			: false;
	const hasFreeCancellation = cancellationPolicy
		? cancellationPolicy?.['cancellable']
		: false;

	return (
		<PinnedCardWrapper
			{...(ratingsPresent && {
				itemProp: 'product',
				itemScope: true,
				itemType: 'https://schema.org/Product',
			})}
			tabIndex={0}
			onClick={handleClick}
			onKeyDown={e => onEnterKeyPress(e, handleClick, e)}
			role={'button'}
			onMouseEnter={() => setisCardActive(true)}
			onMouseLeave={() => setisCardActive(false)}
			highlightedCard={userPickPinnedCard}
		>
			<meta itemProp='url' content={productUrl} />
			<meta itemProp='name' content={name} />
			<meta itemProp='image' content={prefixedImageUrl} />
			<Conditional if={hasFreeCancellation}>
				<L1Booster
					style={{
						top: userPickPinnedCard ? '1.8rem' : '1.2rem',
						left: '1.2rem',
					}}
					boosterText={intl.t('PPD_FREE_CANCEL')}
				/>
			</Conditional>
			<StyledImageBadgeContainer>
				<Conditional if={userPickPinnedCard}>
					<StyledYourPickContainer>
						<YourPickBadge />
						<div className='your-pick-text'>
							<YourPickStar />
							<span className='block'>
								{intl.t('PRODUCT_CARD.YOUR_PICK')}
							</span>
						</div>
					</StyledYourPickContainer>
				</Conditional>
				<ProductImage>
					<ProductCardMediaCarousel
						images={productImages}
						width={PINNED_IMAGE.WIDTH}
						height={PINNED_IMAGE.HEIGHT}
						id={id}
						isCardActive={isCardActive}
					/>
				</ProductImage>
			</StyledImageBadgeContainer>
			<ProductContentSection>
				<Link
					prefetch={false}
					href={productUrl}
					passHref
					legacyBehavior
				>
					<ProductHeadingLink
						target='_blank'
						rel='noopener noreferrer'
						className='block'
					>
						<LH3 className={'product-name block'}>{name}</LH3>
					</ProductHeadingLink>
				</Link>
				<ProductRatingContainer
					className='product-review-wrapper pinned-cards-rating-container'
					{...(ratingsPresent && {
						itemProp: 'aggregateRating',
						itemScope: true,
						itemType: 'https://schema.org/AggregateRating',
					})}
				>
					<Ratings>
						<div className='product-rating'>
							<Conditional if={showRatings}>
								<StarSvg className='star-svg' />
							</Conditional>
							<LSpan className={'rating-count'}>
								{showRatings
									? averageRating.toFixed(1)
									: intl.t('CMN_NEW')}
							</LSpan>
						</div>
						<Conditional if={ratingsPresent}>
							<meta itemProp='bestRating' content={'5'} />
							<meta itemProp='worstRating' content={'1'} />
							<meta
								itemProp='ratingValue'
								content={averageRating}
							/>
							<meta
								itemProp='ratingCount'
								content={ratingCount}
							/>
							<meta
								itemProp='reviewCount'
								content={reviewCount}
							/>
							{showRatings && (
								<Reviews
									className={
										'review-count pinned-card-review-count'
									}
								>
									({truncateNumber(ratingCount)})
								</Reviews>
							)}
						</Conditional>
					</Ratings>
				</ProductRatingContainer>
				<Conditional if={hasSellingOutFastBooster}>
					<ProductBoostersL3>
						<LSpan className={'l3-boosters'}>
							{intl.t('BOOSTERS.SELLING_OUT_FAST')}
						</LSpan>
					</ProductBoostersL3>
				</Conditional>
				<ProductDescriptorsContent
					topMargin={!hasSellingOutFastBooster}
				>
					{descriptorsList.map((item: any) => {
						const { icon, label } = item;
						const DescriptorSVG = descriptorSvg[icon];
						return (
							<Descriptor key={label}>
								<DescriptorSVG role='img' aria-hidden='true' />
								<LSpan className={'descriptor-name'}>
									{label}
								</LSpan>
							</Descriptor>
						);
					})}
				</ProductDescriptorsContent>
			</ProductContentSection>
			<ProductDescriptorsSection>
				<VDivider />
				<div className='content'>
					<PriceContainer $isPinnedCard>
						<PriceBlock
							isPinnedCard
							listingPrice={listingPrice}
							showSavings
							showBestDiscount
						/>
					</PriceContainer>
					<PinnedCardCTAWrapper ref={ctaRef}>
						<Button
							as={'button'}
							size='medium'
							variant='primary'
							state={'default'}
							primaryText={intl.t('CBB_CHECK_AVAIL')}
							data-qa-marker='pinned-card-cta'
							data-qa-id='pinned-card-cta'
						/>
					</PinnedCardCTAWrapper>
				</div>
			</ProductDescriptorsSection>
		</PinnedCardWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const zState = ownProps?.zState ?? {};
	const {
		id,
		router: {
			query: { lang },
		},
	} = ownProps;
	const productCardInfo = getProductCard(state, id);
	const cityCode = productCardInfo?.['cityCode'];
	const cities = getZCitiesMap(zState);
	const cityInfo = cities?.[cityCode];
	const currentCityCode = getZCurrentCityCode(zState);

	return {
		productCardInfo,
		cityInfo,
		lang,
		currentCityCode,
	};
};

const PinnedCard = withRouter(
	withZustandStore(connect(mapStateToProps)(PinnedCardComponent), {
		selector: state => ({
			currentCityCode: getZCurrentCityCode(state),
			cities: getZCitiesMap(state),
		}),
	}),
);

export default PinnedCard;
