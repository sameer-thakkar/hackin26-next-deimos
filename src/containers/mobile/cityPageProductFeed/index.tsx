import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import type { TProduct } from 'Zustand/entityTypes/product';
import { shallow } from 'zustand/shallow';
import { useZStore } from 'Zustand/ZustandProvider';

import type { TFilterItem } from '@headout/espeon/components/common/Filters';
import { Filter } from '@headout/espeon/components/common/Filters';
import { PageSection } from '@headout/espeon/components/common/PageSection';
import type { TProductInfo } from '@headout/espeon/components/MiniProductCard';
import { PaginatedProductListMWeb } from '@headout/espeon/components/PaginatedProductListMWeb';
import { ReviewsSection } from '@headout/espeon/components/ReviewsSection';
import { getSupportedLanguage } from '@headout/espeon/constants/localisation';
import { toEspeonReview } from '@headout/espeon/utils/reviews';
import { getIconName } from '@headout/onix/web/utils/index';

import TravelGuidesBlog from 'Containers/mobile/travelGuidesBlog';

import type { TMultiSelectionFilterOptionItem } from 'Components/common/multiSelectionFilter/interface';
import { TMultiSelectionFilterPosition } from 'Components/common/multiSelectionFilter/interface';
import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent } from 'Utils/analytics';
import { generateLimitOffsetByPageNumber } from 'Utils/cityUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { pickByKeys } from 'Utils/object';
import {
	getProductCardClickUrlV2,
	getProductFeedSortKey,
} from 'Utils/productUtils';
import {
	getCitiesMap,
	getCurrenciesMap,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	CITY_PAGE,
} from 'Constants/analytics';
import {
	CITY_PAGE_PRODUCT_FEED_FETCH_LIMIT,
	CTA_TYPE,
	PRODUCT_CARD_TYPE,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { ProductFeedLoader } from './components/ProductFeedLoader';
import { ReviewSectionHeader } from './components/ReviewSectionHeader';
import {
	MIN_BLOGS_REQUIRED_TO_SHOW_SECTION,
	MIN_REVIEWS_REQUIRED_TO_SHOW_SECTION,
	REVIEWS_SECTION_INDEX,
	TRAVEL_GUIDES_SECTION_INDEX,
} from './constants';
import {
	containerStyles,
	contentsStyles,
	crossStyles,
	filterContainerStyles,
	headingStyles,
	pageSectionOverrideStyles,
	reviewSectionOverrideStyles,
} from './styles';
import { createFilterIcon } from './utils';

type TProps = {
	initialNextOffset?: number;
	initialTotal?: number;
	onScrollIntoView?: (ref: any) => void;
	sectionTitle: string;
};

const HEADER_HEIGHT = 56; // Height of the mobile header

const CityPageProductFeed = ({
	initialNextOffset = 0,
	initialTotal = 0,
	onScrollIntoView,
	sectionTitle,
}: TProps) => {
	const cityCode = useSelector(getCurrentCityCode);
	const cityDisplayName = useSelector(
		state => getCitiesMap(state)?.[cityCode]?.displayName,
	);
	const router = useRouter();
	const filterContainerRef = useRef<HTMLDivElement>(null);
	const filterTopRef = useRef<HTMLDivElement>(null);
	const subCatIdArray = useZStore(state => state.subCategoryList[cityCode]);
	const subCatArray = useZStore(
		state => subCatIdArray.map(id => state.subCategories[id]),
		shallow,
	);
	const currentLang = useSelector(state => getCurrentLanguageCode(state));

	const reviews = useZStore(state => {
		return state.reviewList[cityCode]?.map(id => state.reviews[id]) || [];
	}, shallow);
	const blogs = useZStore(
		state =>
			state.blogs[cityCode]?.map(blog => ({
				...blog,
				subText: blog.subtext,
			})) || [],
	);
	const currenciesMap = useSelector(state => getCurrenciesMap(state));
	const loadProductsByCity = useZStore(state => state.loadProductsByCity);
	const currencyCode = useSelector(state => getCurrentCurrency(state));
	const currencyParam = useSelector(state =>
		getApiCurrencyParameter(state, currencyCode),
	);
	const [isFetching, setIsFetching] = useState(false);

	const subCatOptions = subCatArray?.map(
		({ id, displayName }: any, index: number) => ({
			id,
			displayName,
			rank: index + 1,
			icon: {
				url: '',
				alt: displayName,
			},
			positions: [
				TMultiSelectionFilterPosition.PILL,
				TMultiSelectionFilterPosition.DRAWER,
			],
			initialIndex: index,
		}),
	);

	const [filterItems, setFilterItems] = useState<TFilterItem[]>(() => {
		return (
			subCatArray?.map(({ id, displayName }: any) => {
				const subCategoryIconName = getIconName({
					subcategoryId: id,
				});
				return {
					id,
					label: displayName,
					isSelected: false,
					icon: createFilterIcon(subCategoryIconName),
				};
			}) ?? []
		);
	});

	const selectedSubcatList = useMemo(
		() =>
			filterItems
				?.filter(subCat => subCat.isSelected)
				.map(({ id }) => id),
		[filterItems],
	);

	const paramKey = getProductFeedSortKey({
		sortType: SORT_TYPE.POPULARITY,
		ids: selectedSubcatList,
	});

	const totals = useRef<{ [key: string]: number }>({
		[paramKey]: initialTotal,
	});

	const nextOffset = useRef<{ [key: string]: number }>({
		[paramKey]: initialNextOffset,
	});

	const pageNumberRef = useRef<{ [key: string]: number }>({
		[paramKey]: 1,
	});

	const productCardsData: TProduct[] = useZStore(state => {
		const productCardIds = state.productList[paramKey];
		return productCardIds?.map(id => state.products[id]) || [];
	}, shallow);

	useEffect(() => {
		const onScrollIntoView = () => {
			if (!filterContainerRef.current) return;
			const stickyElement = filterContainerRef.current;
			const top = stickyElement.getBoundingClientRect?.()?.top ?? 0;
			if (top === HEADER_HEIGHT) {
				stickyElement.classList.add('sticky');
				stickyElement.style.boxShadow =
					'0px 2px 8px 0px #0000001a, 0px 0px 1px 0px #0000001a';
			} else {
				stickyElement.classList.remove('sticky');
				stickyElement.style.boxShadow = 'none';
			}
		};
		window.addEventListener('scroll', onScrollIntoView);

		return () => {
			window.removeEventListener('scroll', onScrollIntoView);
		};
	}, []);

	const fetchProducts = useCallback(
		async ({ pageNumber }: { pageNumber?: number }) => {
			if (pageNumber) {
				pageNumberRef.current[paramKey] = pageNumber;
			} else {
				pageNumberRef.current[paramKey] += 1;
			}
			const { limit, offset } = generateLimitOffsetByPageNumber({
				pageNumber: pageNumberRef.current[paramKey],
				limit: CITY_PAGE_PRODUCT_FEED_FETCH_LIMIT,
			});

			if (pageNumber === 1) {
				keepSkeletonAlive();
			}
			setIsFetching(true);
			const { nextOffset: newNextOffset, total: newTotal } =
				await loadProductsByCity({
					key: paramKey,
					lang: currentLang,
					currencyParam,
					cityCode,
					subCategories: selectedSubcatList,
					sortType: SORT_TYPE.POPULARITY,
					filterType: '',
					limit,
					offset,
				});
			nextOffset.current[paramKey] = newNextOffset;
			totals.current[paramKey] = newTotal;
			setIsFetching(false);
		},
		[
			cityCode,
			currencyParam,
			currentLang,
			selectedSubcatList,
			loadProductsByCity,
			paramKey,
		],
	);
	const scrollToFilterTabs = () => {
		if (!filterTopRef.current) return;
		const headerOffset = HEADER_HEIGHT;
		const elementPosition =
			filterTopRef.current.getBoundingClientRect().top;
		const offsetPosition = elementPosition + window.scrollY - headerOffset;
		window.scrollTo({
			top: offsetPosition,
			behavior: elementPosition > headerOffset ? 'smooth' : undefined,
		});
	};

	useEffect(() => {
		if (productCardsData.length === 0) {
			fetchProducts({ pageNumber: 1 });
		}
	}, [fetchProducts, productCardsData.length]);

	const timerRef = useRef<number | null>(null);
	const [timeElapsed, setTimeElapsed] = useState<boolean>(true);

	const showFilterSkeleton =
		!timeElapsed || (isFetching && pageNumberRef.current[paramKey] === 1);

	const keepSkeletonAlive = () => {
		setTimeElapsed(false);
		if (timerRef.current) window.clearTimeout(timerRef.current);
		timerRef.current = window.setTimeout(() => {
			setTimeElapsed(true);
		}, 400);
	};

	const onSelectClick = (
		category: TMultiSelectionFilterOptionItem,
		_: TMultiSelectionFilterPosition,
		isSelected = false,
	) => {
		scrollToFilterTabs();

		const { id, displayName } = category;
		const categoryId = id ?? null;
		const categoryName = displayName ?? null;
		trackEvent({
			eventName: ANALYTICS_EVENTS.PERSONA.CATEGORY_FILTER_CLICKED,
			[ANALYTICS_PROPERTIES.IS_SELECTED]: isSelected,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: categoryId,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: categoryName,
		});
	};

	const onFiltersSelectionChange = useCallback(
		(
			options: Array<{
				id: number | string;
				label: string;
				isSelected: boolean;
			}>,
		) => {
			setFilterItems(prev => {
				options.forEach(item => {
					const idx = prev.findIndex(sc => sc.id === item.id);
					if (idx !== -1) {
						const wasSelected = Boolean(prev?.[idx].isSelected);
						const nowSelected = Boolean(item.isSelected);
						if (wasSelected !== nowSelected) {
							const option = subCatOptions?.[idx] as
								| TMultiSelectionFilterOptionItem
								| undefined;
							if (option)
								onSelectClick(
									option,
									TMultiSelectionFilterPosition.PILL,
									nowSelected,
								);
						}
					}
				});

				return options;
			});
		},
		[subCatOptions],
	);

	const trackDropdownClick = (isOpen: boolean) => {
		if (isOpen) {
			trackEvent({
				eventName: ANALYTICS_EVENTS.CATEGORY_FILTER_LIST_SHOWN,
			});
		}
	};
	const trackMultipleOptionClick = (item: TFilterItem) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_LIST_ITEM_CLICKED,
			[ANALYTICS_PROPERTIES.IS_SELECTED]: item.isSelected,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: item.id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: item.label,
		});
	};
	const onApply = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_APPLY_CTA_CLICKED,
		});
	};
	const onReset = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_CLEAR_CTA_CLICKED,
		});
	};

	const hasMore = !!nextOffset.current[paramKey];

	const handleFetchMore = useCallback(() => {
		fetchProducts({});
		trackEvent({
			eventName: ANALYTICS_EVENTS.CITY_PAGE.CTA_CLICKED,
			[ANALYTICS_PROPERTIES.LABEL]: strings.SEE_MORE,
			[ANALYTICS_PROPERTIES.SECTION]:
				CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: CTA_TYPE.SEE_MORE,
		});
	}, [fetchProducts]);

	const reviewsTrackingContext = {
		onReviewSectionView: () => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.REVIEW_SECTION_VIEWED,
				Ranking: REVIEWS_SECTION_INDEX,
				[ANALYTICS_PROPERTIES.INSERT_TYPE]: 'Reviews',
			});
		},
	};

	const espeonReviews = useMemo(() => reviews.map(toEspeonReview), [reviews]);

	const interleavedSections = useMemo(() => {
		const sections = [];
		if (
			!!blogs.length &&
			blogs.length >= MIN_BLOGS_REQUIRED_TO_SHOW_SECTION &&
			productCardsData.length > TRAVEL_GUIDES_SECTION_INDEX
		) {
			sections.push({
				index: TRAVEL_GUIDES_SECTION_INDEX,
				component: (
					<TravelGuidesBlog
						index={TRAVEL_GUIDES_SECTION_INDEX}
						items={blogs}
					/>
				),
			});
		}
		if (reviews.length >= MIN_REVIEWS_REQUIRED_TO_SHOW_SECTION) {
			sections.push({
				index:
					!!blogs.length &&
					blogs.length >= MIN_BLOGS_REQUIRED_TO_SHOW_SECTION
						? REVIEWS_SECTION_INDEX
						: TRAVEL_GUIDES_SECTION_INDEX,
				component: (
					<ReviewsSection
						reviews={espeonReviews}
						strings={{
							...pickByKeys(strings, ['REVIEWS_SECTION']),
							REVIEW_CARD: {
								MODAL_TITLE:
									strings.REVIEWS_SECTION
										.REVIEW_CARD_MODAL_TITLE,
								VERIFIED_PARTNER_REVIEW:
									strings.REVIEWS_SECTION.VERIFIED_REVIEW,
								VERIFIED_BOOKING:
									strings.REVIEWS_SECTION.TRUST_VB_TAG,
								PARTNER_VERIFIED_TOOLTIP_TITLE:
									strings.REVIEWS_SECTION
										.PARTNER_VERIFIED_TOOLTIP_TITLE,
								PARTNER_VERIFIED_TOOLTIP_CONTENT:
									strings.REVIEWS_SECTION
										.PARTNER_VERIFIED_TOOLTIP_CONTENT,
								X_MORE: strings.PARTNER_INFO.X_MORE,
								READ_MORE: strings.READ_MORE,
								READ_LESS: strings.SEE_LESS,
								REVIEW_LOC: {
									VIEW_ORIGINAL:
										strings.REVIEW_LOC.VIEW_ORIGINAL,
									VIEW_ORIGINAL_NO_LANG:
										strings.REVIEW_LOC
											.VIEW_ORIGINAL_NO_LANG,
									TRANSLATE: strings.REVIEW_LOC.TRANSLATE,
									LANGUAGES: {
										EN: strings.REVIEW_LOC.LANGUAGES.EN,
										ES: strings.REVIEW_LOC.LANGUAGES.ES,
										FR: strings.REVIEW_LOC.LANGUAGES.FR,
										IT: strings.REVIEW_LOC.LANGUAGES.IT,
										DE: strings.REVIEW_LOC.LANGUAGES.DE,
										PT: strings.REVIEW_LOC.LANGUAGES.PT,
										NL: strings.REVIEW_LOC.LANGUAGES.NL,
									},
								},
							},
							formatString: strings.formatString,
						}}
						overrideStyles={reviewSectionOverrideStyles}
						isMobile={true}
						trackingContext={reviewsTrackingContext}
						lang={getSupportedLanguage(currentLang)}
						variant='default'
						sectionTitle={<ReviewSectionHeader />}
						shouldFocusProductCardOnCTAClick={false}
					/>
				),
			});
		}
		return sections;
	}, [
		blogs,
		productCardsData.length,
		espeonReviews,
		reviewsTrackingContext,
		currentLang,
	]);

	const handleProductClick = (product: TProductInfo) => {
		const productUrl = getProductCardClickUrlV2({
			urlSlug: product.urlSlug,
			paramCity: cityCode,
		});
		router.push(productUrl);
	};

	const trackCardClick = useCallback(
		(product: TProductInfo, rank: number) => {
			trackEvent({
				eventName: ANALYTICS_EVENTS.EXPERIENCE_CARD_CLICKED,
				[ANALYTICS_PROPERTIES.TGID]: product.id,
				[ANALYTICS_PROPERTIES.EXPERIENCE_NAME]: product.displayName,
				[ANALYTICS_PROPERTIES.CITY]: cityCode,
				[ANALYTICS_PROPERTIES.POSITION]: rank - 1,
				[ANALYTICS_PROPERTIES.SECTION]:
					CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
				[ANALYTICS_PROPERTIES.RANKING]: rank,
				[ANALYTICS_PROPERTIES.CARD_TYPE]: PRODUCT_CARD_TYPE.STANDARD,
			});
		},
		[],
	);

	const productCardTrackingContext = useMemo(
		() => ({
			onCardClick: trackCardClick,
		}),
		[trackCardClick],
	);

	return (
		<PageSection
			trackingContext={{ onSectionViewed: onScrollIntoView }}
			overrideStyles={pageSectionOverrideStyles}
			title={
				!showFilterSkeleton
					? strings.formatString(
							sectionTitle,
							totals.current[paramKey] ?? '',
							cityDisplayName,
					  )
					: ''
			}
			data-qa-marker='qaid-city-product-feed-section'
			data-qa-marker-title='qaid-heading-2'
		>
			<div ref={filterTopRef} id='filter-top' />
			<RenderOneOf
				positionalConditions={[showFilterSkeleton, !showFilterSkeleton]}
			>
				<ProductFeedLoader />
				<>
					<div
						ref={filterContainerRef}
						className={filterContainerStyles}
					>
						<Filter
							isDropdown={true}
							isPills={true}
							isMultiSelect={true}
							isDesktop={false}
							sortOnSelection={true}
							items={filterItems}
							title={strings.CATEGORIES}
							onSelectionChange={onFiltersSelectionChange}
							showCounter
							qaidPrefix={'city-feed'}
							enableTwoStepApplicationOnBottomSheet
							ctaLabels={{
								apply: strings.APPLY,
								reset: strings.RESET,
							}}
							overrideStyles={{
								container: containerStyles,
								dropdownOverlay: {
									headingStyles: headingStyles,
									crossStyles: crossStyles,
									contentsStyles: contentsStyles,
								},
							}}
							trackingContext={{
								onApplyClicked: onApply,
								onResetClicked: onReset,
								onDropdownOptionClicked:
									trackMultipleOptionClick,
								onDropDownClicked: trackDropdownClick,
							}}
						/>
					</div>
					<PaginatedProductListMWeb
						fetchMore={handleFetchMore}
						hasMore={hasMore}
						productCardsData={productCardsData}
						hideInterleavedSections={selectedSubcatList?.length > 0}
						lang={currentLang}
						labels={{
							new: strings.CMN_NEW,
							from: strings.FROM,
							offPercentage: strings.OFF_PERCENT,
							cashbackText: strings.PRODUCT_CARD.CASHBACK,
							seeMore: strings.SEE_MORE,
						}}
						currencyList={
							currenciesMap ? Object.values(currenciesMap) : []
						}
						interleavedSections={interleavedSections}
						onCardClick={handleProductClick}
						productCardTrackingContext={productCardTrackingContext}
					/>
				</>
			</RenderOneOf>
		</PageSection>
	);
};

export default CityPageProductFeed;
