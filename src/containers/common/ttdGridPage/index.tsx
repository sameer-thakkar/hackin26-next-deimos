import { useCallback, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { getCitiesMap as getZCitiesMap } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import { Box, Text } from '@headout/eevee';
import { Conditional } from '@headout/espeon/components/common/Conditional';
import { InViewTracker } from '@headout/espeon/components/common/InViewTracker';
import type { TProductInfo } from '@headout/espeon/components/ProductCard';
import {
	ProductCardGrid,
	type TProductCardGridItem,
	type TShowMoreConfig,
} from '@headout/espeon/components/ProductCardGrid';
import type { TLanguages } from '@headout/espeon/constants/localisation';

import LazyComponent from 'Components/common/lazyComponent';

import { trackSectionViews } from 'Utils/analytics';
import { getCurrenciesMap } from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { DEFAULT_LANG, PAGE_TYPE } from 'Constants/constants';

import { useTTDGridTracking } from './hooks/useTTDGridTracking';
import {
	PRODUCTS_PER_PAGE,
	SHOW_MORE_SCROLL_OFFSET,
	TTD_GRID_PAGE_SECTIONS,
	TTD_GRID_PLACEHOLDER_HEIGHTS,
	TTD_GRID_SECTION_RANKS,
	TTD_GRID_SECTION_VIEWED,
} from './constants';
import { getTTDGridBookingUrl, mapProductToGridItem } from './helpers';
import {
	belowFoldSectionsStyle,
	contentContainerStyle,
	gridSectionStyle,
	howItWorksCarouselOverrideStyles,
	howItWorksSectionStyle,
	pageTitleStyle,
	pageWrapperStyle,
	productCardGridOverrideStyles,
	reviewSectionOverrideStyles,
	reviewSectionStyle,
	trustMarkersSectionStyle,
} from './styles';
import type { TTDGridPageProps, TTDGridProductMeta } from './types';

const ReviewSection = dynamic(
	() =>
		import(
			/* webpackChunkName: "reviewSection" */ 'Components/common/reviewSection'
		),
);

const TrustMarkersSection = dynamic(() =>
	import(
		/* webpackChunkName: "TrustMarkersSection" */ 'Components/common/trustMarkersSection'
	).then(mod => mod.TrustMarkersSection),
);

const HowHOWorksCarouselSlice = dynamic(() =>
	import(
		/* webpackChunkName: "HowHOWorksCarouselSlice" */ 'Components/common/howHOWorksCarouselSlice'
	).then(mod => mod.default),
);

const TTDGridPage = ({
	products,
	highlightedProductId,
	cityCode,
	lang,
	isMobile,
	isBot,
	currency,
	clusterId,
}: TTDGridPageProps) => {
	const isDefaultLang = lang === DEFAULT_LANG;

	const intl = useIntlAdapter();
	const router = useRouter();
	const currenciesMap = useSelector(getCurrenciesMap);
	const cityDisplayNameFromMap = useZStore(
		state => getZCitiesMap(state)[cityCode]?.displayName,
	);
	const pageTitle = useMemo(() => {
		const cityDisplayName =
			cityDisplayNameFromMap ||
			products.find(product => product.primaryCity?.displayName)
				?.primaryCity?.displayName ||
			'';

		return intl.formatMessage('TTD_GRID_PAGE.TITLE', cityDisplayName);
	}, [cityDisplayNameFromMap, intl, products]);
	const [visibleCount, setVisibleCount] = useState(PRODUCTS_PER_PAGE);
	const [scrollToIndex, setScrollToIndex] = useState<number | undefined>(
		undefined,
	);

	const productMetaById = useMemo(() => {
		const metaMap = new Map<number, TTDGridProductMeta>();
		products.forEach((product, index) => {
			metaMap.set(product.id, {
				gridPosition: index + 1,
				source: product.source,
				flowType: product.flowType,
				bookingUrl: getTTDGridBookingUrl({
					productId: product.id,
					flowType: product.flowType,
					lang,
					currency,
				}),
			});
		});
		return metaMap;
	}, [products, lang, currency]);

	const currencyList = useMemo(
		() => Object.values(currenciesMap),
		[currenciesMap],
	);

	const { onCardClick, onShowMoreClick } = useTTDGridTracking({
		products,
		highlightedProductId,
		cityCode,
		clusterId,
	});

	const handleCardClick = useCallback(
		(product: TProductInfo) => {
			const productId = Number(product.id);
			const productMeta = productMetaById.get(productId);
			if (!productMeta) return;

			onCardClick({
				productId,
				productSource: productMeta.source,
				experienceName: product.displayName,
				averageRating: product.ratings?.value ?? 0,
				totalRatingCount: product.ratings?.count ?? 0,
				price: product.listingPrice?.finalPrice,
				ranking: productMeta.gridPosition,
			});

			if (isMobile) {
				router.push(productMeta.bookingUrl);
			} else {
				window.open(
					productMeta.bookingUrl,
					'_blank',
					'noopener,noreferrer',
				);
			}
		},
		[onCardClick, productMetaById, router, isMobile],
	);

	const visibleProducts = useMemo(
		() => products.slice(0, visibleCount),
		[products, visibleCount],
	);

	const gridItems: TProductCardGridItem[] = useMemo(
		() =>
			visibleProducts.map(product =>
				mapProductToGridItem({
					product,
					highlightedProductId,
					onCardClick: handleCardClick,
					intl,
					bookingUrl:
						productMetaById.get(product.id)?.bookingUrl ?? '',
				}),
			),
		[
			visibleProducts,
			highlightedProductId,
			handleCardClick,
			intl,
			productMetaById,
		],
	);

	const hasMore = visibleCount < products.length;

	const handleShowMore = useCallback(() => {
		setVisibleCount(prev => prev + PRODUCTS_PER_PAGE);
		setScrollToIndex(visibleCount);
	}, [visibleCount]);

	const showMoreConfig: TShowMoreConfig | undefined = hasMore
		? {
				show: true,
				onClick: handleShowMore,
		  }
		: undefined;

	const onTrustMarkersSectionViewed = useMemo(
		() =>
			trackSectionViews(
				TTD_GRID_SECTION_VIEWED,
				TTD_GRID_PAGE_SECTIONS.TRUST_MARKERS,
				TTD_GRID_SECTION_RANKS.TRUST_MARKERS,
			),
		[],
	);

	const onReviewSectionViewed = useMemo(
		() =>
			trackSectionViews(
				TTD_GRID_SECTION_VIEWED,
				TTD_GRID_PAGE_SECTIONS.REVIEWS,
				TTD_GRID_SECTION_RANKS.REVIEWS,
			),
		[],
	);

	return (
		<Box className={pageWrapperStyle}>
			<Box className={contentContainerStyle}>
				<Text
					as='h1'
					textStyle={isMobile ? 'heading.medium' : 'display.regular'}
					color='semantic.text.grey.1'
					className={pageTitleStyle}
				>
					{pageTitle}
				</Text>

				<Box className={gridSectionStyle}>
					<ProductCardGrid
						products={gridItems}
						isMobile={isMobile}
						isBot={isBot}
						lang={lang as TLanguages}
						currencyList={currencyList}
						productCardVariant={{
							consumer: 'mbGridLayoutProductCard',
						}}
						miniProductCardVariant={{
							consumer: 'gridLayoutMiniProductCard',
						}}
						showMore={showMoreConfig}
						scrollToIndex={scrollToIndex}
						scrollOffset={
							isMobile
								? SHOW_MORE_SCROLL_OFFSET.mobile
								: SHOW_MORE_SCROLL_OFFSET.desktop
						}
						overrideStyles={productCardGridOverrideStyles}
						labels={{
							showMore: intl.t('SHOW_MORE'),
							productCard: {
								new: intl.t('CMN_NEW'),
								from: intl.t('FROM'),
								offPercentage: intl.t('OFF_PERCENT'),
								cashbackText: intl.t('PRODUCT_CARD.CASHBACK'),
							},
						}}
						trackingContext={{
							onShowMoreClick,
						}}
					/>
				</Box>
			</Box>

			<Box className={belowFoldSectionsStyle}>
				<InViewTracker onInView={onTrustMarkersSectionViewed}>
					<Box className={trustMarkersSectionStyle}>
						<LazyComponent
							placeHolderHeight={
								TTD_GRID_PLACEHOLDER_HEIGHTS.TRUST_MARKERS
							}
						>
							<TrustMarkersSection
								isMobile={isMobile}
								lang={lang}
								analyticsPlacement={PAGE_TYPE.TTD_LANDING_PAGE}
							/>
						</LazyComponent>
					</Box>
				</InViewTracker>

				<Box className={reviewSectionStyle}>
					<LazyComponent
						placeHolderHeight={
							isMobile
								? TTD_GRID_PLACEHOLDER_HEIGHTS.REVIEWS.mobile
								: TTD_GRID_PLACEHOLDER_HEIGHTS.REVIEWS.desktop
						}
					>
						<ReviewSection
							city={cityCode}
							lang={lang}
							isMobile={isMobile}
							overrideStyles={reviewSectionOverrideStyles}
							onScrollIntoView={onReviewSectionViewed}
						/>
					</LazyComponent>
				</Box>

				<Conditional if={isDefaultLang}>
					<Box className={howItWorksSectionStyle}>
						<HowHOWorksCarouselSlice
							isMobile={isMobile}
							sectionViewedEvent={TTD_GRID_SECTION_VIEWED}
							overrideStyles={howItWorksCarouselOverrideStyles}
							sectionRank={TTD_GRID_SECTION_RANKS.HOW_HO_WORKS}
						/>
					</Box>
				</Conditional>
			</Box>
		</Box>
	);
};

TTDGridPage.displayName = 'TTDGridPage';

export default TTDGridPage;
