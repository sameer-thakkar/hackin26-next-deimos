import React, {
	forwardRef,
	useCallback,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import classNames from 'classnames';
import { isEqual } from 'lodash-es';
import {
	getCityByCode,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { ScreenReaderOnlyText } from '@headout/espeon/components/common/ScreenReaderOnlyText';
import { StarRating } from '@headout/espeon/components/StarRating';
import type { TSupportedLanguageCode } from '@headout/espeon/constants/localisation';

import Conditional from 'Components/common/conditional';
import L1Booster from 'Components/common/l1Booster';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceBlock from 'Components/common/priceBlock';
import ProductCardMediaCarousel from 'Components/common/productMediaCarousel';

import { InstantConfirmationSvg } from 'Assets/svg/product';

import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { useProductCardContext } from 'Contexts/productCardContext';
import { trackEvent } from 'Utils/analytics';
import { getLocalisedPrice } from 'Utils/currencyUtils';
import PlatformUtils from 'Utils/platformUtils';
import {
	getDescriptorByType,
	getProductBoosters,
	getProductCardClickUrl,
	getProductCashback,
	productHasSpecialOffer,
} from 'Utils/productUtils';
import {
	getCurrenciesMap,
	getCurrentLanguageCode,
	getCurrentPage,
	getProductCard,
	getProductCardV2,
} from 'Utils/stateUtils';
import { getHumanReadableStringFromSanitizedIdentifier } from 'Utils/stringUtils';
import { isCityPageUrl, isListPageUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	setActiveProductCard,
	updateActiveProductCardQueue,
} from 'Actions/productCard';
import { getElementFromUniqueId } from 'Reducers/productCard';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CATEGORY_SUBCATEGORY_PAGE,
} from 'Constants/analytics';
import {
	DESCRIPTORS,
	GLOBAL_CITY_CODE,
	PRODUCT_CARD_TYPE,
} from 'Constants/constants';

import RenderOneOf from '../renderOneOf';

import {
	CardContainer,
	cardTitle,
	cardWrapper,
	Descriptor,
	Descriptors,
	L2Booster,
	PriceContainer,
	ProductCard,
	ProductContent,
	ProductImage,
	ProductRatingContainer,
	ProductSubText,
	Ratings,
	StyledProductCardTitleWrapper,
	StyledYourPickContainer,
} from './styles';
import type { Props, TResolvedProductCardProps } from './types';

const YourPickBadge = dynamic(
	() =>
		import(
			/* webpackChunkName: 'YourPickBadgeSVG' */ 'Assets/yourPickBadge'
		),
);
const YourPickStar = dynamic(
	() =>
		import(/* webpackChunkName: 'YourPickStarSVG' */ 'Assets/yourPickStar'),
);

const ProductCardComponentContent = ({
	id,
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
	isOnProductCardGrid,
	video,
	carousel = false,
	productCardRef,
	isProductCardActive = false,
	isCardInCarousel = false,
	parentIdentifier = 'UNIQUE_ID',
	updateActiveProductCard,
	updateProductCardQueue,
	highlightedCard = false,
	onCardVisible,
	sectionDataPayload: sectionDataPayloadFromProps,
	showUpdatedProductCard = false,
	showBooster = true,
	showDescriptors = true,
	dataQAMarker,
	customHandleClick,
	isVisibleInCarousel = true,
	productCard,
	productCityCode,
	pageType,
	currentLang,
	currenciesMap,
	productCity,
}: TResolvedProductCardProps) => {
	const intl = useIntlAdapter();
	const isDesktop = PlatformUtils.isDesktop();
	const isSafari = PlatformUtils.isSafari(
		typeof window !== 'undefined' ? window?.navigator?.userAgent : '',
	);
	const router = useRouter();
	const isOnScreen = useOnScreen({
		ref: productCardRef!,
		options: {
			threshold: 0.5,
		},
	});
	const screenReaderOnlyTextId = useId();
	const { pathname } = router;
	const paramLang = useMemo(
		() => String(currentLang || 'en').toLowerCase(),
		[currentLang],
	);

	const [renderAllImages, setRenderAllImages] = useState(false);
	const touchStart = useRef({ x: 0, y: 0 });
	const [cardShrinked, setCardShrinked] = useState(false);
	const currentCityCode = useZStore(getZCurrentCityCode) || '';

	const productCardUniqueIdentifier = `${parentIdentifier}-${id}`;

	const {
		name,
		listingPrice,
		averageRating,
		primaryCollection,
		productURL,
		descriptors,
		ratingCount,
		media: { productImages },
		microBrandsHighlight,
		showRatings = true,
		cityDisplayName,
		subText,
	} = productCard;

	const handleIsActiveProductCard = useCallback(
		(isActive: boolean) => {
			updateActiveProductCard?.(
				isActive ? productCardUniqueIdentifier : null,
			);
		},
		[updateActiveProductCard, productCardUniqueIdentifier],
	);

	useEffect(() => {
		if (!isProductCardActive || renderAllImages) return;
		setRenderAllImages(true);
	}, [isProductCardActive, renderAllImages]);

	useEffect(() => {
		if (isDesktop || !productCardRef?.current) return;

		let observer: IntersectionObserver;
		let debouneTimeoutId: NodeJS.Timeout;
		const shouldAttachObserver = isCardInCarousel ? isOnScreen : true;

		if (shouldAttachObserver) {
			observer = new IntersectionObserver(
				entries => {
					if (entries[0].intersectionRatio === 1) {
						debouneTimeoutId = setTimeout(() => {
							handleIsActiveProductCard(
								entries[0].isIntersecting,
							);
						}, 200);
					} else {
						clearTimeout(debouneTimeoutId);
						updateProductCardQueue?.(productCardUniqueIdentifier);
						if (isProductCardActive) {
							handleIsActiveProductCard(false);
						}
					}
				},
				{
					threshold: 1,
				},
			);

			observer.observe(productCardRef.current);
		}

		return () => {
			observer?.disconnect();
		};
	}, [
		isOnScreen,
		isCardInCarousel,
		isProductCardActive,
		productCardRef,
		handleIsActiveProductCard,
		updateProductCardQueue,
		productCardUniqueIdentifier,
	]);

	useEffect(() => {
		if (productCard && id && isOnScreen) {
			onCardVisible?.({
				id,
				cardIndex: cardIndex!,
				cardData: productCard,
			});
		}
	}, [isOnScreen, productCard, id]);

	const productHref = useMemo(() => {
		return (
			productURL ||
			getProductCardClickUrl({
				productCard,
				paramLang,
				paramCity:
					currentCityCode !== productCityCode &&
					currentCityCode !== GLOBAL_CITY_CODE
						? currentCityCode
						: undefined,
			})
		);
	}, [productURL, productCard, paramLang, currentCityCode, productCityCode]);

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
				paramCity:
					currentCityCode !== productCityCode &&
					currentCityCode !== GLOBAL_CITY_CODE
						? currentCityCode
						: undefined,
			});
		customHandleClick?.();

		!isDesktop ? router.push(clickUrl) : window.open(clickUrl, '_blank');
	};

	const handleTouchStart = (e: React.TouchEvent) => {
		touchStart.current = {
			x: e.touches[0].clientX,
			y: e.touches[0].clientY,
		};
		setCardShrinked(true);
	};

	const handleTouchEnd = () => {
		setCardShrinked(false);
	};

	const handleMouseDown = (e: React.MouseEvent) => {
		const target = e.target as HTMLElement;
		if (target.closest('.product-card-image button')) return;
		setCardShrinked(true);
	};

	const handleTouchMove = (e: React.TouchEvent) => {
		const touchY = e.touches[0].clientY;
		const deltaY = Math.abs(touchY - touchStart.current.y);
		const deltaX = Math.abs(e.touches[0].clientX - touchStart.current.x);

		// If user has scrolled more than 5px vertically or 1px horizontally,
		// remove the shrink effect from the card
		if (deltaY > 5 || deltaX > 1) {
			setCardShrinked(false);
		}
	};

	const sendAnalyticsEvent = () => {
		const {
			id,
			name,
			primaryCollection,
			primaryCategory,
			primarySubCategory,
			primaryCity,
		} = productCard;
		const sectionDataPayload = sectionDataPayloadFromProps
			? sectionDataPayloadFromProps
			: isOnProductCardGrid
			? {
					[ANALYTICS_PROPERTIES.SECTION]:
						CATEGORY_SUBCATEGORY_PAGE.TOP_EXPERIENCES,
			  }
			: {};

		trackEvent({
			eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
			[ANALYTICS_PROPERTIES.TGID]: id,
			[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: name,
			[ANALYTICS_PROPERTIES.COLLECTION_ID]: primaryCollection?.id,
			[ANALYTICS_PROPERTIES.COLLECTION_NAME]:
				primaryCollection?.name || primaryCollection?.displayName,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: primaryCategory?.id,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]:
				primaryCategory?.name || primaryCategory?.displayName,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: primarySubCategory?.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]:
				primarySubCategory?.name || primarySubCategory?.displayName,
			[ANALYTICS_PROPERTIES.POSITION]: cardIndex,
			[ANALYTICS_PROPERTIES.SECTION]:
				getHumanReadableStringFromSanitizedIdentifier(parentIdentifier),
			[ANALYTICS_PROPERTIES.RANKING]: cardIndex! + 1,
			[ANALYTICS_PROPERTIES.CITY]:
				productCity?.cityCode || primaryCity?.code,
			'Card Type': isComparisonTable
				? PRODUCT_CARD_TYPE.COMPARISON
				: highlightedCard
				? PRODUCT_CARD_TYPE.GOOGLE_TTD_PINNED
				: isPinnedCard
				? PRODUCT_CARD_TYPE.PINNED
				: isRecentlyViewed
				? PRODUCT_CARD_TYPE.RECENTLY_VIEWED
				: PRODUCT_CARD_TYPE.STANDARD,
			...sectionDataPayload,
		});
	};
	const { l1Booster, l2Booster } = getProductBoosters({
		intl,
		productCard,
		productCityDisplayName: cityDisplayName,
		pageType,
	});
	const { currencyCode, finalPrice } = listingPrice ?? {};
	const currency = currenciesMap?.[currencyCode];
	const images = useMemo(() => {
		return renderAllImages ? productImages : productImages.slice(0, 1);
	}, [productImages, renderAllImages]);
	const rating = useMemo(() => {
		return parseInt(String(ratingCount).replace(/,/g, ''));
	}, [ratingCount]);
	const addOfferMetaData = useMemo(() => {
		return !(isListPageUrl(pathname) || isCityPageUrl);
	}, [pathname]);
	const hasInstantConfirmation =
		getDescriptorByType({
			descriptorType: DESCRIPTORS.INSTANT_CONFIRMATION,
			descriptors,
		}) || false;
	const hasFreeCancellationBooster =
		(showUpdatedProductCard &&
			getDescriptorByType({
				descriptorType: DESCRIPTORS.FREE_CANCELLATION,
				descriptors,
			})) ||
		false;

	const cashback = getProductCashback(productCard);
	const hasDescriptors =
		showDescriptors && !!listingPrice && hasInstantConfirmation;
	const hasSpecialOffer =
		!!listingPrice &&
		productHasSpecialOffer({
			microBrandsHighlight,
		});
	const isLttProduct = primaryCollection?.id === 167;

	const hasSubtext = !!subText;

	return (
		<>
			<Link
				prefetch={false}
				href={productHref}
				onClick={handleClick}
				tabIndex={isVisibleInCarousel ? 0 : -1}
				aria-hidden={!isVisibleInCarousel}
				className={cardWrapper}
				aria-labelledby={screenReaderOnlyTextId}
			>
				<ProductCard
					data-qa-marker={dataQAMarker}
					ref={productCardRef}
					className={classNames('product-card-wrap', className)}
					highlighted={highlightedCard}
					isComparisonTable={isComparisonTable}
					fullWidthCards={fullWidthCards}
					isTopPicks={isTopPicks}
					verticalGapBetweenCard={verticalGapBetweenCard}
					isProductPage={isProductPage}
					data-unique-id={productCardUniqueIdentifier}
					onTouchStart={handleTouchStart}
					onTouchEnd={handleTouchEnd}
					onTouchMove={handleTouchMove}
					{...(isDesktop && {
						onMouseEnter: () => handleIsActiveProductCard(true),
						onMouseLeave: () => handleIsActiveProductCard(false),
						onFocus: () => handleIsActiveProductCard(true),
						onBlur: () => handleIsActiveProductCard(false),
						onMouseDown: handleMouseDown,
						onMouseUp: () => setCardShrinked(false),
					})}
					isCardShrinked={cardShrinked}
				>
					<Conditional if={highlightedCard}>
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
					<CardContainer
						className='product-card'
						fullWidthCards={fullWidthCards}
						isComparisonTable={isComparisonTable}
					>
						<RenderOneOf
							positionalConditions={[
								Boolean(l1Booster),
								hasFreeCancellationBooster,
							]}
							noDefault
						>
							<L1Booster boosterText={l1Booster} />
							<L1Booster
								boosterText={intl.t('PPD_FREE_CANCEL')}
							/>
						</RenderOneOf>
						<Conditional if={hasSpecialOffer && isLttProduct}>
							<L1Booster
								boosterText={'🤑 ' + intl.t('SPECIAL_OFFER')}
							/>
						</Conditional>
						<ProductImage
							$fullWidthCards={fullWidthCards}
							$carousel={carousel}
							$isPinnedCard={isPinnedCard}
							isTopPicks={isTopPicks}
							isComparisonTable={isComparisonTable}
							className={'product-card-image'}
							data-qa-marker='qaid-product-card-image'
						>
							<ProductCardMediaCarousel
								isVisibleInCarousel={isVisibleInCarousel}
								isCardActive={isProductCardActive}
								shouldDisablePointerEvents={!fullWidthCards}
								images={images}
								video={video}
								width={327}
								height={204}
								id={id}
								priority={priority}
								sectionDataPayload={sectionDataPayloadFromProps}
								ariaLabel={`${name} media`}
							/>
						</ProductImage>
						<ProductContent
							hasDescriptors={hasDescriptors}
							isTopPicks={isTopPicks}
							$hasSubtext={hasSubtext}
						>
							<StyledProductCardTitleWrapper
								data-qa-marker='qaid-product-card-title'
								$hasSubtext={hasSubtext}
							>
								<span className={cardTitle}>{name}</span>
							</StyledProductCardTitleWrapper>

							<Conditional if={hasDescriptors && !isTopPicks}>
								<Descriptors data-qa-marker='qaid-product-card-descriptors'>
									<Conditional if={hasInstantConfirmation}>
										<Descriptor
											key={'instant-confirmation'}
										>
											<InstantConfirmationSvg />
											<LSpan className='descriptor-text'>
												{intl.t(
													'PPD_INSTANT_CONFIRMATION',
												)}
											</LSpan>
										</Descriptor>
									</Conditional>
								</Descriptors>
							</Conditional>
							<ProductRatingContainer
								data-qa-marker='qaid-product-card-rating'
								className='product-review-wrapper'
								$isSafari={!!isSafari}
							>
								<Ratings>
									<StarRating
										rating={averageRating}
										ratingCount={rating}
										size={'small'}
										multipleStars={false}
										lang={
											currentLang as TSupportedLanguageCode
										}
										showNewLabel={!showRatings}
										ratingLabelText={intl.t('CMN_NEW')}
									/>
								</Ratings>
							</ProductRatingContainer>
							<Conditional if={showBooster && !!l2Booster}>
								<L2Booster>
									<span className='dot-spacer' />
									<LSpan
										data-qa-marker='qaid-l2-booster'
										className='l2-booster-label'
									>
										{l2Booster}
									</LSpan>
								</L2Booster>
							</Conditional>
							<Conditional if={hasSubtext}>
								<ProductSubText>{subText}</ProductSubText>
							</Conditional>

							<PriceContainer
								data-qa-marker='qaid-product-card-price'
								$hasSubtext={hasSubtext}
							>
								<PriceBlock
									listingPrice={listingPrice}
									showSavings
									showBestDiscount
									addOfferMetaData={addOfferMetaData}
								/>
							</PriceContainer>
						</ProductContent>
					</CardContainer>
				</ProductCard>
			</Link>
			<ScreenReaderOnlyText id={screenReaderOnlyTextId}>
				{name}. Rated {averageRating} out of 5 from {ratingCount}{' '}
				{intl.t('RATINGS.plural')}.
				{finalPrice &&
					currency &&
					`From ${getLocalisedPrice(finalPrice, currency)}`}
			</ScreenReaderOnlyText>
		</>
	);
};

const ProductCardComponent = (props: Props) => {
	const { id, cardData, transformProductCard } = props;
	const {
		productCard,
		productCityCode,
		pageType,
		currentLang,
		currenciesMap,
	} = useAppSelector(state => {
		let resolvedProductCard = cardData
			? cardData
			: getProductCard(state, id);
		const productCityCode = resolvedProductCard?.cityCode;
		const pageType = getCurrentPage(state);
		const currentLang = getCurrentLanguageCode(state);
		const currenciesMap = getCurrenciesMap(state);

		if (resolvedProductCard && transformProductCard) {
			resolvedProductCard = transformProductCard(resolvedProductCard);
		}

		return {
			productCityCode,
			pageType,
			productCard: resolvedProductCard,
			currentLang,
			currenciesMap,
		};
	});
	const productCity = useZStore(state =>
		productCityCode ? getCityByCode(state, productCityCode) : undefined,
	);

	if (!productCard) return null;

	return (
		<ProductCardComponentContent
			{...props}
			productCard={productCard}
			productCityCode={productCityCode}
			pageType={pageType}
			currentLang={currentLang}
			currenciesMap={currenciesMap}
			productCity={productCity}
		/>
	);
};

const MemoizedProductCard = React.memo(
	ProductCardComponent,
	(prevProps, nextProps) => isEqual(prevProps, nextProps),
);

// This Wrapper re-renders every time `activeProductCard` changes, it saves ProudctCardComponent from re-rendering unnecessarily
const ProductCardWithRef = forwardRef<JSX.Element, Props>(function Product(
	props,
) {
	const productCardRef = useRef<HTMLDivElement>(null);

	const { state, dispatch } = useProductCardContext();

	const { activeProductCard: activeProductCardUniqueId } = state;
	const activeProductCard = getElementFromUniqueId(activeProductCardUniqueId);
	const isProductCardActive =
		!!activeProductCard && productCardRef.current === activeProductCard;

	const updateActiveProductCard = useCallback(
		(activeCardIdentifier: string | null) =>
			dispatch(setActiveProductCard(activeCardIdentifier)),
		[dispatch],
	);

	const updateProductCardQueue = useCallback(
		(productCardUniqueIdentifier: string | null) =>
			dispatch(updateActiveProductCardQueue(productCardUniqueIdentifier)),
		[dispatch],
	);

	return (
		<MemoizedProductCard
			productCardRef={productCardRef}
			isProductCardActive={isProductCardActive}
			updateActiveProductCard={updateActiveProductCard}
			updateProductCardQueue={updateProductCardQueue}
			{...props}
		/>
	);
});

export const ProductCardComponentV2 = forwardRef<JSX.Element, Props>(
	function ProductV2(props, ref) {
		const productData = useAppSelector(state =>
			getProductCardV2(state, props.id),
		);
		const {
			primaryCollection,
			primarySubCategory,
			primaryCategory,
			listingPrice,
			descriptors,
			displayName,
			ratings,
			urlSlug,
			primaryCity,
		} = productData;
		const productImages = productData?.medias.filter((mediaObj: any) => {
			const {
				type,
				url,
				metadata: { altText },
			} = mediaObj;
			return type === 'IMAGE' && { url, altText };
		});

		const cardData = {
			productURL: urlSlug,
			primaryCollection,
			primarySubCategory,
			primaryCategory,
			media: { productImages },
			listingPrice,
			name: displayName,
			descriptors,
			primaryCity,
			ratingCount: ratings?.count,
			averageRating: ratings?.value,
			showRatings: ratings?.count > 10,
			id: props.id,
		};
		return <ProductCardWithRef {...props} cardData={cardData} ref={ref} />;
	},
);

export default ProductCardWithRef;
