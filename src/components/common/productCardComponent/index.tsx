import React from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import L1Booster from 'Components/common/l1Booster';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceBlock from 'Components/common/priceBlock';

import { StarSvg } from 'Assets/svg/feedPage';
import { InstantConfirmationSvg } from 'Assets/svg/product';

import { trackEvent } from 'Utils/analytics';
import { truncateNumber } from 'Utils/gen';
import PlatformUtils from 'Utils/platformUtils';
import {
	getDescriptorByType,
	getProductBoosters,
	getProductCardClickUrl,
	getProductCashback,
	productHasSpecialOffer,
} from 'Utils/productUtils';
import { getCity, getCurrentPage, getProductCard } from 'Utils/stateUtils';
import { isCityPageUrl, isListPageUrl } from 'Utils/urlUtils';

import { DESCRIPTORS, PRODUCT_CARD_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	CardContainer,
	Descriptor,
	Descriptors,
	L2Booster,
	PriceContainer,
	ProductCard,
	ProductContent,
	ProductImage,
	ProductRatingContainer,
	ProductTitle,
	Ratings,
	Reviews,
} from './styles';
import { Props } from './types';

const ProductCardMediaCarousel = dynamic(
	() => import('Components/common/mediaCarousel'),
);

const ProductCardComponent = ({
	id,
	cardData,
	cardIndex,
	isComparisonTable,
	isPinnedCard,
	isRecentlyViewed,
	priority = false,
	className = '',
	fullWidthCards,
	isTopPicks,
	verticalGapBetweenCard,
	isProductPage,
	video,
	carousel = false,
}: Props) => {
	const router = useRouter();
	const { pathname, query } = router;
	const { lang: paramLang } = query as { lang: string };

	const { productCard, city, pageType } = useSelector(state => {
		const productCard = cardData ? cardData : getProductCard(state, id);
		const cityCode = productCard?.cityCode;
		const city = getCity(state, cityCode);
		const pageType = getCurrentPage(state);

		return {
			city,
			pageType,
			productCard,
		};
	});

	const handleClick = (e: any) => {
		e.stopPropagation();
		e.preventDefault();
		const { productURL, clickEvent } = productCard;
		clickEvent?.();
		sendAnalyticsEvent();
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

	const sendAnalyticsEvent = () => {
		const { id } = productCard;
		trackEvent({
			eventName: 'Experience Card Clicked',
			'Tour Group ID': id,
			Position: cardIndex,
			'Card Type': isComparisonTable
				? PRODUCT_CARD_TYPE.COMPARISON
				: isPinnedCard
				? PRODUCT_CARD_TYPE.PINNED
				: isRecentlyViewed
				? PRODUCT_CARD_TYPE.RECENTLY_VIEWED
				: PRODUCT_CARD_TYPE.STANDARD,
		});
	};

	const {
		name,
		imageUrl,
		listingPrice,
		averageRating,
		primaryCollection,
		productURL,
		descriptors,
		ratingCount,
		media: { productImages },
		microBrandsHighlight,
	} = productCard;
	const { l1Booster, l2Booster } = getProductBoosters({
		productCard,
		city,
		pageType,
	});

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
	const constructStructuralData = averageRating > 0 && ratingCount > 0;
	const hasSpecialOffer =
		!!listingPrice &&
		productHasSpecialOffer({
			microBrandsHighlight,
		});
	const isLttProduct = primaryCollection?.id === 167;

	return (
		<ProductCard
			className={`product-card-wrap ${className}`}
			onClick={handleClick}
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
					<L1Booster boosterText={'🤑 ' + strings.SPECIAL_OFFER} />
				</Conditional>
				<ProductImage
					$carousel={carousel}
					$isPinnedCard={isPinnedCard}
					isTopPicks={isTopPicks}
					isComparisonTable={isComparisonTable}
				>
					{carousel && video ? (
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
							<LSpan className='block l2-booster-label'>
								{l2Booster}
							</LSpan>
						</L2Booster>
					</Conditional>
					<Link prefetch={false} href={productUrl} passHref>
						<ProductTitle
							onClick={handleClick}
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
								<Reviews
									className={'review-count'}
									aria-hidden='true'
								>
									({truncateNumber(ratingCount)})
								</Reviews>

								<span className='sr-only'>
									Rated {averageRating} out of 5.0 from{' '}
									{ratingCount} reviews.
								</span>
							</Conditional>
						</Ratings>
					</ProductRatingContainer>
					<PriceContainer>
						<PriceBlock
							listingPrice={listingPrice}
							showSavings={true}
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
};

export default ProductCardComponent;
