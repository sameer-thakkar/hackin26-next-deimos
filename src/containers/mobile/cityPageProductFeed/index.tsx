import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useRouter } from 'next/router';
import type { TProduct } from 'Zustand/entityTypes/product';
import { shallow } from 'zustand/shallow';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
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
import { getLegacyReviewsSectionStrings } from 'Components/common/reviewSection/intlAdapter';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { generateLimitOffsetByPageNumber } from 'Utils/cityUtils';
import { getApiCurrencyParameter } from 'Utils/fetchUtils';
import { getIntlProductCardLabels } from 'Utils/productCardIntlUtils';
import {
	getProductCardClickUrlV2,
	getProductFeedSortKey,
} from 'Utils/productUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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
	filterContainerStyles,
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
	const intl = useIntlAdapter();
	const cityCode = useZStore(getZCurrentCityCode) || '';
	const cityDisplayName = useZStore(
		state => getZCitiesMap(state)[cityCode]?.displayName,
	);
	const router = useRouter();
	const filterContainerRef = useRef<HTMLDivElement>(null);
	const filterTopRef = useRef<HTMLDivElement>(null);
	const subCatIdArray = useZStore(
		state => state.subCategoryList[cityCode] ?? [],
		shallow,
	);
	const subCatArray = useZStore(
		state =>
			subCatIdArray.flatMap(id => {
				const subCategory = state.subCategories[id];

				return subCategory ? [subCategory] : [];
			}),
		shallow,
	);
	const currentLang = useAppSelector(state => getCurrentLanguageCode(state));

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
	const currenciesMap = useAppSelector(state => getCurrenciesMap(state));
	const loadProductsByCity = useZStore(state => state.loadProductsByCity);
	const currencyCode = useAppSelector(state => getCurrentCurrency(state));
	const currencyParam = useAppSelector(state =>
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
		window.addEventListener('scroll', onScrollIntoView, {
			passive: true,
		});

		return () => {
			window.removeEventListener('scroll', onScrollIntoView);
		};
	}, []);

	const fetchProducts = useCallback(
		async ({ pageNumber }: { pageNumber?: number }) => {
			if (!cityCode) return;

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
	const scrollToFilterTabs = useCallback(() => {
		if (!filterTopRef.current) return;
		const headerOffset = HEADER_HEIGHT;
		const elementPosition =
			filterTopRef.current.getBoundingClientRect().top;
		const offsetPosition = elementPosition + window.scrollY - headerOffset;
		window.scrollTo({
			top: offsetPosition,
			behavior: elementPosition > headerOffset ? 'smooth' : undefined,
		});
	}, []);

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

	const onSelectClick = useCallback(
		(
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
		},
		[scrollToFilterTabs],
	);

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
		[onSelectClick, subCatOptions],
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
			[ANALYTICS_PROPERTIES.LABEL]: intl.t('SEE_MORE'),
			[ANALYTICS_PROPERTIES.SECTION]:
				CITY_PAGE.CITY_VERTICAL_PRODUCT_FEED,
			[ANALYTICS_PROPERTIES.CTA_TYPE]: CTA_TYPE.SEE_MORE,
		});
	}, [fetchProducts, intl]);

	const reviewsTrackingContext = useMemo(
		() => ({
			onReviewSectionView: () => {
				trackEvent({
					eventName: ANALYTICS_EVENTS.REVIEW_SECTION_VIEWED,
					Ranking: REVIEWS_SECTION_INDEX,
					[ANALYTICS_PROPERTIES.INSERT_TYPE]: 'Reviews',
				});
			},
		}),
		[],
	);

	const reviewSectionStrings = useMemo(
		() => getLegacyReviewsSectionStrings(intl),
		[intl],
	);
	const productCardLabels = useMemo(
		() =>
			getIntlProductCardLabels(intl, {
				includeSeeMore: true,
			}),
		[intl],
	);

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
						reviews={reviews.map(toEspeonReview)}
						strings={reviewSectionStrings}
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
		reviews,
		reviewsTrackingContext,
		reviewSectionStrings,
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
		[cityCode],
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
					? intl.formatString(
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
							title={intl.t('CATEGORIES')}
							onSelectionChange={onFiltersSelectionChange}
							showCounter
							qaidPrefix={'city-feed'}
							enableTwoStepApplicationOnBottomSheet
							ctaLabels={{
								apply: intl.t('APPLY'),
								reset: intl.t('RESET'),
							}}
							overrideStyles={{
								container: containerStyles,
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
							...productCardLabels,
							seeMore: intl.t('SEE_MORE'),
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
