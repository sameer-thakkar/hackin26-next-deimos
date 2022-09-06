// @ts-nocheck
/* Node Dependencies */
import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Utilities */
import { truncateNumber } from 'Utils/gen';
import {
	getDescriptorList,
	getNextAvailableDateInHumanReadableFormat,
	getProductCardClickUrl,
	getProductCashback,
} from 'Utils/productUtils';
import { getCity, getProductCard } from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import { sanitiseURLProtocol } from 'Utils/imageUtils';
import withCookies from 'HOC/withCookies';
import { getABTestingVariant } from 'Utils/experiments/experimentUtils';

/* Components/Containers */
import Image from 'Components/common/image';
import PriceBlock from 'Components/common/priceBlock';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import L1Booster from 'Components/common/l1Booster';

/* Constants */
import { strings } from 'Constants/strings';
import { COOKIE, PRODUCT_CARD_TYPE } from 'Constants/constants';
import { descriptorSvg } from 'Constants/descriptorSvg';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

/* Assets */
import { StarSvg } from 'Assets/svg/feedPage';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Component */
import {
	Ratings,
	Reviews,
	ProductRatingContainer,
	PriceContainer,
} from 'Components/common/productCardComponent';

const PinnedCardWrapper = styled.div`
	display: grid;
	background-color: ${colors.GREY['F8']};
	height: 24em;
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
	height: 24em;
	width: 38.4em;
	img {
		border-top-left-radius: 1.6rem;
		border-bottom-left-radius: 1.6rem;
	}
`;

const ProductContentSection = styled.div`
	padding: 2.4em;
`;

const ProductName = styled.div`
	margin-bottom: 0.8em;
	.product-name {
		margin-bottom: 8px;
		width: 95%;
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	}
`;

const ProductBoostersL3 = styled.div`
	margin: 1em 0 2.4em 0;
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
`;

const Divider = styled.div`
	border-left: 1px dashed ${colors.GREY['E2']};
	height: calc(100% - 6.4em);
	margin-top: 3.2em;
	width: 2.4em;
`;

const ProductDescriptorsContent = styled.div`
	display: flex;
	justify-content: center;
	flex-direction: column;
`;

const Descriptor = styled.div`
	display: grid;
	grid-template-columns: 1.6em auto;
	grid-column-gap: 0.8rem;
	margin-bottom: 1.2em;
	span.descriptor-name {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	svg {
		height: 1.6em;
		width: 1.6em;
	}
`;

interface Props {
	productCardInfo: any;
	cityInfo: object;
	lang: string;
}

const PinnedCardComponent = (props: Props) => {
	const { productCardInfo, lang, cookies } = props;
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
	} = productCardInfo;
	const nextAvailableDateExpVariant = useRef(null);

	useEffect(() => {
		const sandboxId = cookies?.[COOKIE.SANDBOX_ID];

		if (sandboxId && !nextAvailableDateExpVariant.current) {
			const variant = getABTestingVariant(
				EXPERIMENT_NAMES.NEXT_AVAILABLE_DATE_EXPERIMENT,
				cookies,
			);
			nextAvailableDateExpVariant.current = variant;
		}
	}, [cookies]);

	const handleClick = e => {
		e.stopPropagation();
		e.preventDefault();
		sendAnalyticsEvent();
		const clickUrl =
			productURL ||
			getProductCardClickUrl({
				productCard: productCardInfo,
				paramLang: lang,
			});
		window.open(clickUrl, '_blank');
		return false;
	};

	const sendAnalyticsEvent = () => {
		trackEvent({
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			'Card Type': PRODUCT_CARD_TYPE.PINNED,
		});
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
	const descriptorsList = getDescriptorList(productCardInfo)?.filter(x => x);
	const paxAvailabilityOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['availability'];
	const paxRemainingOnNextDate =
		listingAvailability?.['nextAvailableDate']?.['remaining'];
	const nextAvailableDate = listingAvailability?.nextAvailableDate?.date;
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
				<Image
					className='product-image'
					alt={name}
					src={imageUrl}
					width={384}
					height={240}
					priority
				/>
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
				<ProductBoostersL3>
					<Conditional if={hasSellingOutFastBooster}>
						<LSpan className={'l3-boosters'}>
							{strings.BOOSTERS.SELLING_OUT_FAST}
						</LSpan>
					</Conditional>
					<Conditional
						if={
							hasSellingOutFastBooster &&
							nextAvailableDate &&
							nextAvailableDateExpVariant.current ===
								VARIANTS.SHOW_NEXT_AVAILABLE_DATE
						}
					>
						<LSpan className={'l3-boosters'}>
							&nbsp;&#9679;&nbsp;
						</LSpan>
					</Conditional>
					<Conditional
						if={
							nextAvailableDate &&
							nextAvailableDateExpVariant.current ===
								VARIANTS.SHOW_NEXT_AVAILABLE_DATE
						}
					>
						<LSpan className={'l3-boosters'}>
							{`${
								strings.COLLECTIONS_PAGE.COMPARISON_TABLE
									.NEXT_AVAILABLE
							}: ${getNextAvailableDateInHumanReadableFormat({
								nextAvailableDate,
								lang,
							})}`}
						</LSpan>
					</Conditional>
				</ProductBoostersL3>
				<PriceContainer>
					<PriceBlock
						listingPrice={listingPrice}
						showSavings={true}
						cashback={cashback}
					/>
				</PriceContainer>
			</ProductContentSection>
			<ProductDescriptorsSection>
				<Divider />
				<ProductDescriptorsContent>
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

const PinnedCard = withCookies(
	withRouter(connect(mapStateToProps)(PinnedCardComponent)),
);

export default PinnedCard;
