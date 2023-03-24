// @ts-nocheck
/* Node Dependencies */
import { useRef } from 'react';
import Link from 'next/link';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import dynamic from 'next/dynamic';

/* Utilities */
import { truncateNumber } from 'Utils/gen';
import {
	getDescriptorList,
	getProductCardClickUrl,
	getProductCashback,
} from 'Utils/productUtils';
import { getCity, getProductCard } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import Image from 'Components/common/image';
import PriceBlock from 'Components/common/priceBlock';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import L1Booster from 'Components/common/l1Booster';
import { strings } from 'Constants/strings';
import { PRODUCT_CARD_TYPE } from 'Constants/constants';
import { descriptorSvg } from 'Constants/descriptorSvg';
import { StarSvg } from 'Assets/svg/feedPage';
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';
import {
	PriceContainer,
	ProductRatingContainer,
	Ratings,
	Reviews,
} from 'Components/common/productCardComponent';
const ProductCardMediaCarousel = dynamic(
	() => import('Components/common/mediaCarousel'),
);

const PinnedCardWrapper = styled.div`
	display: grid;
	background-color: ${colors.GREY['F8']};
	height: 25.6em;
	border-radius: 1.6rem;
	width: 100%;
	position: relative;
	grid-template-areas:
		'image heading descriptors'
		'image rating descriptors'
		'image booster descriptors'
		'image price descriptors';
	grid-template-columns: 38.3em 1.8936170213fr 1fr;
	margin-top: 2.4em;
`;

const ProductImage = styled.div`
	grid-template-areas: 'image';
	height: 25.6em;
	width: 38.4em;

	border-radius: 1.6rem 0 0 1.6rem;
	overflow: hidden;
`;

const ProductContentSection = styled.div`
	padding: 3.2em 2.4em 2.4em;
	display: flex;
	flex-direction: column;
`;

const ProductName = styled.div`
	.product-name {
		margin-bottom: 8px;
		width: 95%;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const ProductBoostersL3 = styled.div`
	margin: 1.4rem 0 0;
	height: 2rem;
	.l3-boosters {
		color: ${colors.BLUE_TERTIARY};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}
`;

const ProductDescriptorsSection = styled.div`
	grid-template-areas: 'descriptors';
	margin-right: 2.4em;
	display: flex;

	.content {
		display: flex;
		flex-direction: column;
		flex-grow: 1;
		gap: 2em;
	}
`;

const Divider = styled.div`
	border-left: 1px dashed ${colors.GREY['E2']};
	height: calc(100% - 6.4em);
	margin-top: 3.2em;
	width: 2.4em;
`;

const ProductDescriptorsContent = styled.div`
	display: flex;
	justify-content: start;
	flex-wrap: wrap;
	margin-top: 2.4rem;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	grid-column-gap: 0.8rem;
	margin-bottom: 1.2em;
	width: 50%;
	span.descriptor-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

const PinnedCardCTA = styled.div`
	background-color: ${colors.PURPS};
	display: flex;
	justify-content: center;
	align-items: center;
	padding: 1.1rem 1.6rem 1.3rem;
	border-radius: 0.6rem;
	text-align: center;
	width: 25.2rem;
	height: 4.4rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
`;

interface Props {
	productCardInfo: any;
	cityInfo: object;
	lang: string;
	hsid: any;
}

const PINNED_IMAGE = {
	WIDTH: 384,
	HEIGHT: 256,
};

const PinnedCardComponent = (props: Props) => {
	const { productCardInfo, lang, isMediaUpgrade } = props;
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
		eagerLoadImage = false,
		media: { productImages },
	} = productCardInfo;

	const ctaRef = useRef();

	const handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		sendAnalyticsEvent(e.target === ctaRef?.current);
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
			});
		window.open(clickUrl, '_blank');
		return false;
	};

	const sendAnalyticsEvent = clickedCTA => {
		const eventInformation = {
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			'Card Type': PRODUCT_CARD_TYPE.PINNED,
			'CTA Clicked': clickedCTA,
		};
		trackEvent(eventInformation);
	};

	const constructStructuralData = averageRating > 0 && reviewCount > 0;
	const productUrl =
		productURL ||
		getProductCardClickUrl({
			productCard: productCardInfo,
			paramLang: lang,
		});
	const prefixedImageUrl = sanitiseURLProtocol(imageUrl);
	const cashback = getProductCashback(productCardInfo);
	const descriptorsList = getDescriptorList(productCardInfo)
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
			{...(constructStructuralData && {
				itemProp: 'product',
				itemScope: true,
				itemType: 'https://schema.org/Product',
			})}
			onClick={handleClick}
			role={'button'}
			tabIndex={0}
		>
			<meta itemProp='url' content={productUrl} />
			<meta itemProp='name' content={name} />
			<meta itemProp='image' content={prefixedImageUrl} />
			<Conditional if={hasFreeCancellation}>
				<L1Booster boosterText={strings.PPD_FREE_CANCEL} />
			</Conditional>
			<ProductImage>
				{isMediaUpgrade ? (
					<ProductCardMediaCarousel
						images={productImages}
						width={PINNED_IMAGE.WIDTH}
						height={PINNED_IMAGE.HEIGHT}
						id={id}
					/>
				) : (
					<Image
						className='product-image'
						alt={name}
						src={imageUrl}
						width={PINNED_IMAGE.WIDTH}
						height={PINNED_IMAGE.HEIGHT}
						priority={eagerLoadImage}
					/>
				)}
			</ProductImage>
			<ProductContentSection>
				<Link prefetch={false} href={productUrl} passHref>
					<ProductName
						as={'a'}
						target='_blank'
						rel='noopener noreferrer'
						onClick={handleClick}
					>
						<LH3 className={'product-name'}>{name}</LH3>
					</ProductName>
				</Link>
				<ProductRatingContainer
					className='product-review-wrapper pinned-cards-rating-container'
					{...(constructStructuralData && {
						itemProp: 'aggregateRating',
						itemScope: true,
						itemType: 'https://schema.org/AggregateRating',
					})}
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
							<meta itemProp='bestRating' content={'5'} />
							<meta itemProp='worstRating' content={'1'} />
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
							<Reviews
								className={
									'review-count pinned-card-review-count'
								}
							>
								({truncateNumber(reviewCount)})
							</Reviews>
						</Conditional>
					</Ratings>
				</ProductRatingContainer>
				<Conditional if={hasSellingOutFastBooster}>
					<ProductBoostersL3>
						<Conditional if={hasSellingOutFastBooster}>
							<LSpan className={'l3-boosters'}>
								{strings.BOOSTERS.SELLING_OUT_FAST}
							</LSpan>
						</Conditional>
					</ProductBoostersL3>
				</Conditional>
				<ProductDescriptorsContent
					topMargin={!hasSellingOutFastBooster}
				>
					{descriptorsList.map(item => {
						const { icon, label } = item;
						const DescriptorSVG = descriptorSvg[icon];
						return (
							<Descriptor key={label}>
								<DescriptorSVG />
								<LSpan className={'descriptor-name'}>
									{label}
								</LSpan>
							</Descriptor>
						);
					})}
				</ProductDescriptorsContent>
			</ProductContentSection>
			<ProductDescriptorsSection>
				<Divider />
				<div className='content'>
					<PriceContainer $isPinnedCard>
						<PriceBlock
							isPinnedCard
							listingPrice={listingPrice}
							showSavings={true}
							cashback={cashback}
						/>
					</PriceContainer>
					<PinnedCardCTA ref={ctaRef}>
						{strings.CBB_CHECK_AVAIL}
					</PinnedCardCTA>
				</div>
			</ProductDescriptorsSection>
		</PinnedCardWrapper>
	);
};

const mapStateToProps = (state, ownProps) => {
	const {
		id,
		router: {
			query: { lang },
		},
	} = ownProps;
	const productCardInfo = getProductCard(state, id);
	const cityCode = productCardInfo?.['cityCode'];
	const cityInfo = getCity(state, cityCode);
	return {
		productCardInfo,
		cityInfo,
		lang,
	};
};

const PinnedCard = withRouter(connect(mapStateToProps)(PinnedCardComponent));

export default PinnedCard;
