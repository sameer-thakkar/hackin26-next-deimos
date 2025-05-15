import React, {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';

import Heading from 'Components/common/heading';
import MultiSelectionFilter from 'Components/common/multiSelectionFilter';
import type { TMultiSelectionFilterOptionItem } from 'Components/common/multiSelectionFilter/interface';
import { TMultiSelectionFilterPosition } from 'Components/common/multiSelectionFilter/interface';
import { FilterSkeleton } from 'Components/common/multiSelectionFilter/skeleton';
import RenderOneOf from 'Components/common/renderOneOf';
import { TrackScrollIntoView } from 'Components/common/trackInViewWrapper';
import InfiniteScrollProductFeed from 'Components/mobile/infiniteScrollProductFeed';
import MiniProductCard from 'Components/mobile/miniProductCard';
import type { TProductCardDataV2 } from 'Components/mobile/miniProductCard/types';

import { trackEvent } from 'Utils/analytics';
import { generateLimitOffsetByPageNumber } from 'Utils/cityUtils';
import { getProductFeedSortKey } from 'Utils/productUtils';
import {
	getProductCardV2,
	getProductIdListByCityCode,
	getProductListDataByCityCode,
	getSubCategoriesListByCityCode,
} from 'Utils/stateUtils';

import { fetchProductCardsByCityCode } from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CITY_PAGE_PRODUCT_FEED_FETCH_LIMIT,
	SORT_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { ProductFeedSkeleton } from './skeleton';
import { StyledCityPageProductFeedWrapper } from './styles';

type TProps = {
	cityCode?: string;
	cityDisplayName?: string;
	onScrollIntoView?: (ref: any) => void;
};

const CityPageProductFeed = ({
	cityCode = '',
	onScrollIntoView,
	cityDisplayName = '',
}: TProps) => {
	const pageNumberRef = useRef(1);
	const filterContainerRef = useRef<HTMLDivElement>(null);
	const filterTopRef = useRef<HTMLDivElement>(null);
	const dispatch = useDispatch();
	const subCats = useSelector(state =>
		getSubCategoriesListByCityCode(state, cityCode),
	) as any[];
	const subCatArray = useSelector(state =>
		Object.values(getSubCategoriesListByCityCode(state, cityCode)),
	) as any[];
	const [selectedSubCategories, setSelectedSubCategories] = useState<
		boolean[]
	>(subCatArray?.map(() => false));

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

	const selectedSubcatList = useMemo(
		() =>
			Object.values(subCats)
				?.filter((_, index) => selectedSubCategories[index])
				.map(({ id }) => id),
		[subCats, selectedSubCategories],
	);

	const paramKey = getProductFeedSortKey({
		sortType: SORT_TYPE.POPULARITY,
		ids: selectedSubcatList,
	});

	const productCardsData: TProductCardDataV2[] = useSelector(
		state =>
			getProductIdListByCityCode(state, cityCode, paramKey)?.map(
				(id: number) => getProductCardV2(state, id),
			) || [],
	);
	const { total, isFetching, nextOffset } = useSelector(
		state => getProductListDataByCityCode(state, cityCode, paramKey) ?? {},
	);

	useEffect(() => {
		const onScrollIntoView = () => {
			if (!filterContainerRef.current) return;
			const stickyElement = filterContainerRef.current;
			const top = stickyElement.getBoundingClientRect?.()?.top ?? 0;
			if (top === 56) stickyElement.classList.add('sticky');
			else stickyElement.classList.remove('sticky');
		};
		window.addEventListener('scroll', onScrollIntoView);

		return () => {
			window.removeEventListener('scroll', onScrollIntoView);
		};
	}, []);

	const fetchProducts = useCallback(
		({ pageNumber }: { pageNumber?: number }) => {
			if (pageNumber) pageNumberRef.current = pageNumber;
			else pageNumberRef.current += 1;
			const { limit, offset } = generateLimitOffsetByPageNumber({
				pageNumber: pageNumberRef.current,
				limit: CITY_PAGE_PRODUCT_FEED_FETCH_LIMIT,
			});

			if (pageNumber === 1) {
				keepSkeletonAlive();
			}

			dispatch(
				fetchProductCardsByCityCode({
					limit,
					offset,
					cityCode,
					subCategories: selectedSubcatList,
					sortType: SORT_TYPE.POPULARITY,
					pageNumber: pageNumberRef.current,
				}),
			);
		},
		[cityCode, dispatch, selectedSubcatList],
	);
	const scrollToFilterTabs = () => {
		if (!filterTopRef.current) return;
		const headerOffset = 56;
		const elementPosition =
			filterTopRef.current.getBoundingClientRect().top;
		const offsetPosition = elementPosition + window.scrollY - headerOffset;
		window.scrollTo({
			top: offsetPosition,
			behavior: elementPosition > headerOffset ? 'smooth' : undefined,
		});
	};

	useEffect(() => {
		fetchProducts({ pageNumber: 1 });
	}, [fetchProducts]);
	const timerRef = useRef<number | null>(null);
	const [timeElapsed, setTimeElapsed] = useState<boolean>(true);

	const showFilterSkeleton =
		!timeElapsed || (isFetching && pageNumberRef.current === 1);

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
	const trackDropdownClick = () => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.CATEGORY_FILTER_LIST_SHOWN,
		});
	};
	const trackMultipleOptionClick = (
		id: number | string,
		name: string,
		isSelected: boolean,
	) => {
		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_LIST_ITEM_CLICKED,
			[ANALYTICS_PROPERTIES.IS_SELECTED]: isSelected,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: name,
		});
	};
	const onApply = () => {
		scrollToFilterTabs();

		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_APPLY_CTA_CLICKED,
		});
	};
	const onReset = () => {
		scrollToFilterTabs();

		trackEvent({
			eventName: ANALYTICS_EVENTS.FILTER_CLEAR_CTA_CLICKED,
		});
	};

	const hasMore = !!nextOffset;

	return (
		<StyledCityPageProductFeedWrapper>
			<TrackScrollIntoView callback={onScrollIntoView}>
				<Heading className='feed-elements-heading core-section-header-container city-page-revamped-filter-header'>
					<h2 className={'heading-text product-feed-heading'}>
						{total === 1
							? strings.formatString(
									strings.ONE_WAY_TO_FALL_IN_LOVE_WITH_CITY,
									total,
									cityDisplayName,
							  )
							: strings.formatString(
									strings.TOTAL_WAYS_TO_FALL_IN_LOVE_WITH_CITY,
									total || '',
									cityDisplayName,
							  )}
					</h2>
				</Heading>
			</TrackScrollIntoView>
			<div ref={filterTopRef} id='filter-top' />
			<RenderOneOf
				positionalConditions={[!showFilterSkeleton, showFilterSkeleton]}
			>
				<MultiSelectionFilter
					options={subCatOptions}
					selectedOptions={selectedSubCategories}
					setSelectedOptions={setSelectedSubCategories}
					showDropdown={true}
					stickyTop={'3.5rem'}
					ref={filterContainerRef}
					onApply={onApply}
					onReset={onReset}
					onSelection={onSelectClick}
					onMultiSelectDropdownClick={trackDropdownClick}
					onMultiOptionClick={trackMultipleOptionClick}
				/>
				<FilterSkeleton />
			</RenderOneOf>
			<RenderOneOf
				positionalConditions={[!showFilterSkeleton, showFilterSkeleton]}
			>
				<InfiniteScrollProductFeed
					fetchMore={fetchProducts}
					hasMore={hasMore}
					cardComponent={MiniProductCard}
					productCardsData={productCardsData}
					loadMoreBtn
					cityCode={cityCode}
					filterApplied={selectedSubcatList?.length > 0}
				/>
				<ProductFeedSkeleton />
			</RenderOneOf>
		</StyledCityPageProductFeedWrapper>
	);
};

export default CityPageProductFeed;
