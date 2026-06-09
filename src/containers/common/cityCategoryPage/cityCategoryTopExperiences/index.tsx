import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';

import { Text } from '@headout/eevee';

import { StyledCityCategoryTopExperiences } from 'Containers/common/cityCategoryPage/cityCategoryTopExperiences/styles';
import type { TCityCategoryTopExperienceProps } from 'Containers/common/cityCategoryPage/interface';
import { DummyGrid } from 'Containers/common/personaAffinity/filterBox/styles';

import type { TMultiSelectionFilterOptionItem } from 'Components/common/multiSelectionFilter/interface';
import { TMultiSelectionFilterPosition } from 'Components/common/multiSelectionFilter/interface';
import ProductCardGrid from 'Components/common/productCardGrid';
import RenderOneOf from 'Components/common/renderOneOf';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import {
	getCurrentLanguageCode,
	getProductListByCategoryIdWithSubCategoryFilter,
	getProductListBySubCategoryId,
	getSubCategoryFiltersDataByCategoryId,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	fetchProductListByCategoryId,
	fetchProductListBySubCategoryId,
} from 'Thunks/productList';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	ANALYTICS_ENTITY_TYPE,
	NEXT_NEW_PRODUCTS_PAGINATION,
} from 'Constants/constants';

const DummyProductCard = dynamic(
	() =>
		import(
			/* webpackChunkName: 'DummyProductCard' */ 'Components/common/dummyProductCard'
		),
);
const MultiSelectionFilter = dynamic(
	() =>
		import(
			/* webpackChunkName: 'MultiSelectionFilter' */ 'Components/common/multiSelectionFilter'
		),
);
const ProductListSortAndCount = dynamic(() =>
	import(
		/* webpackChunkName: 'productListSortAndCount' */ 'Components/common/productListSortAndCount'
	).then(mod => mod.ProductListSortAndCount),
);

const FILTERS_TO_SHOW_OUTSIDE = 5;
type TCityCategoryLocation = NonNullable<
	TCityCategoryTopExperienceProps['location']
>;

const EMPTY_LOCATION_QUERY: TCityCategoryLocation['query'] = {};
const EMPTY_LOCATION = {
	asPath: '',
	href: '',
	pathname: '',
	search: '',
	query: EMPTY_LOCATION_QUERY,
} as TCityCategoryLocation;

const CityCategoryTopExperiences = ({
	categoryId,
	location,
	pageSortingParams,
	setPageSortingParams,
	isDesktop,
	cityDisplayName,
	cityCode,
	productListLimit = NEXT_NEW_PRODUCTS_PAGINATION,
	subCategoryId,
	isSubCategoryPage,
}: TCityCategoryTopExperienceProps) => {
	const intl = useIntlAdapter();
	const DESK_COLLAPSE_PRODUCT_GRID_SCROLL_OFFSET = subCategoryId ? 32 : 112;

	const MOB_COLLAPSE_PRODUCT_GRID_SCROLL_OFFSET = subCategoryId ? 20 : 82;
	const hasProductListCityCode = Boolean(cityCode);
	const safeLocation = location ?? EMPTY_LOCATION;
	const locationQuery = safeLocation.query ?? EMPTY_LOCATION_QUERY;

	const dispatch = useAppDispatch();
	const { subCategoryFiltersData, language } = useAppSelector(state => ({
		subCategoryFiltersData: getSubCategoryFiltersDataByCategoryId(
			state,
			Number(categoryId),
		),
		language: getCurrentLanguageCode(state),
	}));
	const sectionHeadingRef = useRef<HTMLHeadingElement | null>(null);

	const [selectedSubCategories, setSelectedSubCategories] = useState<
		boolean[]
	>(() => subCategoryFiltersData.map(() => false));
	const [isRefetch, setIsRefetch] = useState(false);

	const selectedSubCategoryIds = useMemo(
		() =>
			subCategoryFiltersData
				?.filter(
					(_: any, index: number) => selectedSubCategories[index],
				)
				.map((item: any) => item.id),
		// TODO: Check if there is a better way to handle this.
		[subCategoryFiltersData.toString(), selectedSubCategories.toString()],
	);

	const { isLoading, productIds, nextOffset, totalItems } = useAppSelector(
		state =>
			isSubCategoryPage
				? getProductListBySubCategoryId(
						state,
						Number(subCategoryId),
						cityCode,
						pageSortingParams,
				  )
				: getProductListByCategoryIdWithSubCategoryFilter(
						state,
						Number(categoryId),
						cityCode,
						pageSortingParams,
						selectedSubCategoryIds,
				  ),
	);

	const fetchTopExperiencesProducts = useCallback(
		(params?: { offset: number; limit: number }) => {
			if (!hasProductListCityCode) return;

			if (isSubCategoryPage) {
				dispatch(
					fetchProductListBySubCategoryId({
						...params,
						limit: params?.limit || productListLimit,
						params: pageSortingParams,
						cityCode,
						subCategoryId: Number(subCategoryId),
						lang: language,
					}),
				);
			} else {
				dispatch(
					fetchProductListByCategoryId({
						...params,
						limit: params?.limit || productListLimit,
						params: pageSortingParams,
						cityCode,
						categoryId: categoryId,
						lang: language,
						subCategoryIds: selectedSubCategoryIds ?? [],
					}),
				);
			}
		},
		[
			hasProductListCityCode,
			isSubCategoryPage,
			dispatch,
			productListLimit,
			pageSortingParams,
			cityCode,
			subCategoryId,
			language,
			categoryId,
			selectedSubCategoryIds,
		],
	);

	// Adapter to match ProductListSortAndCount expected signature without using any
	const fetchTopExperiencesProductsAdapter = useCallback(
		({
			cityCode: adapterCityCode,
			queryParams,
			nextPageUrl,
		}: {
			cityCode: string;
			queryParams: string;
			nextPageUrl: string | null;
		}) => {
			if (!adapterCityCode) return;

			if (isSubCategoryPage) {
				dispatch(
					fetchProductListBySubCategoryId({
						params: queryParams,
						cityCode: adapterCityCode,
						subCategoryId: Number(subCategoryId),
						lang: language,
						nextPageUrl,
					}),
				);
			} else {
				dispatch(
					fetchProductListByCategoryId({
						params: queryParams,
						cityCode: adapterCityCode,
						categoryId: categoryId,
						lang: language,
						subCategoryIds: selectedSubCategoryIds ?? [],
						nextPageUrl,
					}),
				);
			}
		},
		[
			isSubCategoryPage,
			dispatch,
			language,
			subCategoryId,
			categoryId,
			selectedSubCategoryIds,
		],
	);

	useEffect(() => {
		sectionHeadingRef.current = document.querySelector(
			'.top-experiences-heading',
		);
	}, []);

	const getSubCategoryFilterPosition = (
		subcategoryId: number,
	): Array<TMultiSelectionFilterPosition> => {
		const positions = [
			isDesktop
				? TMultiSelectionFilterPosition.DROPDOWN
				: TMultiSelectionFilterPosition.DRAWER,
		];
		const idx = subCategoryFiltersData.findIndex(
			({ id }: any) => id === subcategoryId,
		);

		if (idx < FILTERS_TO_SHOW_OUTSIDE) {
			positions.push(TMultiSelectionFilterPosition.PILL);
		}

		return positions;
	};

	const handleFilterSelection = (
		selectedOption: TMultiSelectionFilterOptionItem,
		position: TMultiSelectionFilterPosition,
		isSelected: boolean,
	) => {
		setIsRefetch(true);
		trackSubCategoryFilter(selectedOption, position, isSelected);
	};

	const handleFilterReset = (
		options: TMultiSelectionFilterOptionItem[],
		selectionConfig: boolean[],
	) => {
		options.forEach((item, index) => {
			const isSelected = selectionConfig[index];
			if (!isSelected) return;
			trackSubCategoryFilter(
				item,
				isDesktop
					? TMultiSelectionFilterPosition.DROPDOWN
					: TMultiSelectionFilterPosition.DRAWER,
				false,
			);
		});
	};

	const trackSubCategoryFilter = (
		subCategoryItem: TMultiSelectionFilterOptionItem,
		position: TMultiSelectionFilterPosition,
		isSelected = false,
	) => {
		const { id, displayName, rank } = subCategoryItem;
		trackEvent({
			eventName:
				ANALYTICS_EVENTS.CATEGORY_SUBCATEGORY_PAGE
					.CATEGORY_FILTER_CLICKED,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			[ANALYTICS_PROPERTIES.POSITION]: position,
			[ANALYTICS_PROPERTIES.IS_SELECTED]: isSelected,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]:
				ANALYTICS_ENTITY_TYPE.SUB_CATEGORY,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: id,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: displayName,
		});
	};

	const subCategoryFilterOptions: Array<TMultiSelectionFilterOptionItem> =
		subCategoryFiltersData?.map(
			({ displayName, rank, id }: any, index: number) => {
				return {
					displayName,
					rank,
					id,
					positions: getSubCategoryFilterPosition(id),
					icon: {
						url: getCategoryIconUrl({
							entityId: id,
							isCategory: false,
						}),
						alt: displayName,
					},
					initialIndex: index,
				};
			},
		);

	// TODO: Danger code ahead. This is a hack to fetch products on Show more click. Need to fix this.
	useEffect(() => {
		if (!hasProductListCityCode) return;

		fetchTopExperiencesProducts(locationQuery);
	}, [fetchTopExperiencesProducts, hasProductListCityCode, locationQuery]);

	useEffect(() => {
		if (!isLoading) {
			setIsRefetch(false);
		}
	}, [isLoading, selectedSubCategories]);

	return (
		<StyledCityCategoryTopExperiences
			className='top-experiences-section'
			$noFiltersShown={subCategoryFiltersData?.length < 3}
		>
			<Text as='h2' className='top-experiences-heading'>
				{cityDisplayName
					? intl.formatMessage(
							'CTP_CFP_TOP_EXP_IN_CITY.title',
							cityDisplayName,
					  )
					: intl.t('COLLECTIONS_PAGE.TOP_EXPERIENCES')}
			</Text>
			<RenderOneOf
				positionalConditions={[
					!isSubCategoryPage && subCategoryFilterOptions?.length >= 3,
					Boolean(isSubCategoryPage),
				]}
				noDefault
			>
				<div className='top-experiences-filter'>
					<MultiSelectionFilter
						options={subCategoryFilterOptions}
						selectedOptions={selectedSubCategories}
						setSelectedOptions={setSelectedSubCategories}
						showDropdown={
							subCategoryFilterOptions?.length >
							FILTERS_TO_SHOW_OUTSIDE
						}
						onSelection={handleFilterSelection}
						onReset={handleFilterReset}
						urlConfigKey='subCategoryIds'
						useUrlUpdates
					/>
				</div>
				<ProductListSortAndCount
					isLoading={isLoading}
					totalItems={totalItems}
					cityCode={cityCode}
					productIds={productIds}
					location={safeLocation}
					pageSortingParams={pageSortingParams}
					setPageSortingParams={setPageSortingParams}
					fetchTopExperiencesProducts={
						fetchTopExperiencesProductsAdapter
					}
					isMobile={!isDesktop}
				/>
			</RenderOneOf>

			<div className='top-experiences-products'>
				<RenderOneOf positionalConditions={[!isRefetch, isRefetch]}>
					<ProductCardGrid
						cityCode={cityCode}
						location={safeLocation}
						pageSortingParams={pageSortingParams}
						setPageSortingParams={setPageSortingParams}
						productIds={productIds}
						nextOffset={nextOffset}
						totalItems={totalItems}
						isLoading={isLoading}
						showShowMore={!!nextOffset}
						showMoreClickCallback={fetchTopExperiencesProducts}
						isMobile={!isDesktop}
						categoryId={Number(categoryId)}
						isCityCategoryPage
						selectedSubCategoryIds={selectedSubCategoryIds}
						showCollapseAllBtn
						autoScrollToLastProductCard
						cardsToLoad={productListLimit}
						sectionHeadingHTMLElement={sectionHeadingRef?.current}
						collapseScrollOffset={
							isDesktop
								? DESK_COLLAPSE_PRODUCT_GRID_SCROLL_OFFSET
								: MOB_COLLAPSE_PRODUCT_GRID_SCROLL_OFFSET
						}
					/>
					<DummyGrid>
						{Array.from(new Array(isDesktop ? 8 : 3)).map(
							(_, index: number) => (
								<DummyProductCard
									key={index}
									className={isDesktop ? '' : 'dummy-card-pa'}
								/>
							),
						)}
					</DummyGrid>
				</RenderOneOf>
			</div>
		</StyledCityCategoryTopExperiences>
	);
};

export default CityCategoryTopExperiences;
