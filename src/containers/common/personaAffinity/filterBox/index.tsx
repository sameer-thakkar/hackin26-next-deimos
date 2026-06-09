import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { shallowEqual } from 'react-redux';
import dynamic from 'next/dynamic';
import {
	getCurrentCity,
	getCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import {
	Container,
	DummyGrid,
	Heading,
} from 'Containers/common/personaAffinity/filterBox/styles';
import type { TProps } from 'Containers/common/personaAffinity/filterBox/types';

import DummyProductCard from 'Components/common/dummyProductCard';
import type { TMultiSelectionFilterOptionItem } from 'Components/common/multiSelectionFilter/interface';
import { TMultiSelectionFilterPosition } from 'Components/common/multiSelectionFilter/interface';
import ProductCardGrid from 'Components/common/productCardGrid';
import RenderOneOf from 'Components/common/renderOneOf';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import {
	getCategoriesByPersonaId,
	getDeviceType,
	getProductListByPersona,
	isBot as isBotFromStateUtils,
} from 'Utils/stateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchProductListByPersonaId } from 'Thunks/productList';
import type { TCategory } from 'ReduxTypes/persona';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PERSONA_PAGE,
} from 'Constants/analytics';
import { DEVICE_TYPE, NEXT_NEW_PRODUCTS_PAGINATION } from 'Constants/constants';

const MultiSelectionFilter = dynamic(
	() => import('Components/common/multiSelectionFilter'),
);

const FILTERS_TO_SHOW = 5;

const FilterBox = ({
	currentPersonaId,
	location,
	paginationParams,
}: TProps) => {
	const intl = useIntlAdapter();
	const currentCityCode = useZStore(getCurrentCityCode) || '';
	const cityName = useZStore(state => getCurrentCity(state)?.displayName);
	const [isTracked, setIsTracked] = useState(false);
	const ref = useRef(null);
	const isVisible = useOnScreen({
		ref,
	});

	useEffect(() => {
		if (isTracked || !isVisible) return;
		trackSectionViews(
			ANALYTICS_EVENTS.PERSONA.SECTION_VIEWED,
			PERSONA_PAGE.TOP_EXPERIENCES,
			2,
		)(ref);
		setIsTracked(true);
	}, [isVisible, isTracked]);
	const [pageSortingParams, setPageSortingParams] =
		useState(paginationParams);

	const { categories, isDesktop, isBot } = useAppSelector(state => {
		const categories = getCategoriesByPersonaId(
			state,
			currentCityCode,
			currentPersonaId,
		);
		const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
		const isBot = isBotFromStateUtils(state);
		return {
			categories,
			isDesktop,
			isBot,
		};
	}, shallowEqual);

	const [selectedCategories, setSelectedCategories] = useState<boolean[]>(
		categories.map(() => false),
	);

	const selectedCategoryIds = useMemo(
		() =>
			categories
				?.filter(({ rank }) => selectedCategories[rank - 1])
				.map(({ id }) => id) ?? [],
		[categories, selectedCategories],
	);

	const productCardsInfo = useAppSelector(state =>
		getProductListByPersona(
			state,
			currentCityCode,
			currentPersonaId,
			selectedCategoryIds,
		),
	);

	const dispatch = useAppDispatch();
	const productListLimit = isBot
		? 2 * NEXT_NEW_PRODUCTS_PAGINATION
		: NEXT_NEW_PRODUCTS_PAGINATION;

	const fetchProducts = useCallback(
		(params?: { offset: number; limit: number }) => {
			if (!selectedCategories || !categories) return;

			dispatch(
				fetchProductListByPersonaId({
					...params,
					city: currentCityCode,
					personaAffinityId: currentPersonaId,
					categories: categories
						.filter(
							({ isCategory, rank }) =>
								isCategory && selectedCategories[rank - 1],
						)
						.map(({ id }) => id),
					subCategories: categories
						.filter(
							({ isCategory, rank }) =>
								!isCategory && selectedCategories[rank - 1],
						)
						.map(({ id }) => id),
				}),
			);
		},
		[selectedCategories, categories],
	);

	useEffect(() => {
		fetchProducts(location.query ?? {});
	}, [fetchProducts]);

	useEffect(() => {
		if (!productCardsInfo) return;
		const { lastUpdatedPageInfo } = productCardsInfo;
		if (!lastUpdatedPageInfo) return;
		const { total } = lastUpdatedPageInfo;
		if (isTracked)
			trackEvent({
				eventName: ANALYTICS_EVENTS.PERSONA.EXPERIENCES_FILTERED,
				[ANALYTICS_PROPERTIES.NUMBER_OF_EXPERIENCES]: total,
			});
	}, [productCardsInfo?.lastUpdatedPageInfo?.total]);

	const trackCategoryFilter = (
		category: TCategory,
		position: TMultiSelectionFilterPosition,
		isSelected = false,
	) => {
		const { isCategory, id, name, rank } = category;
		const entityType = isCategory ? 'Category' : 'Sub-Category';
		const categoryId = isCategory ? id : null;
		const categoryName = isCategory ? name : null;
		const subCategoryId = !isCategory ? id : null;
		const subCategoryName = !isCategory ? name : null;
		trackEvent({
			eventName: ANALYTICS_EVENTS.PERSONA.CATEGORY_FILTER_CLICKED,
			[ANALYTICS_PROPERTIES.RANKING]: rank,
			[ANALYTICS_PROPERTIES.POSITION]: position,
			[ANALYTICS_PROPERTIES.IS_SELECTED]: isSelected,
			[ANALYTICS_PROPERTIES.ENTITY_TYPE]: entityType,
			[ANALYTICS_PROPERTIES.CATEGORY_ID]: categoryId,
			[ANALYTICS_PROPERTIES.CATEGORY_NAME]: categoryName,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_ID]: subCategoryId,
			[ANALYTICS_PROPERTIES.SUB_CATEGORY_NAME]: subCategoryName,
		});
	};

	const getCategoryFilterPosition = (
		categoryId: number,
	): Array<TMultiSelectionFilterPosition> => {
		const positions = [
			isDesktop
				? TMultiSelectionFilterPosition.DROPDOWN
				: TMultiSelectionFilterPosition.DRAWER,
		];
		const idx = categories.findIndex(({ id }) => id === categoryId);
		if (idx < FILTERS_TO_SHOW) {
			positions.push(TMultiSelectionFilterPosition.PILL);
		}

		return positions;
	};

	const handleCategoryFilterSelection = (
		selectedOption: TMultiSelectionFilterOptionItem,
		position: TMultiSelectionFilterPosition,
		isSelected: boolean,
	) => {
		const { id: optionId } = selectedOption;
		const category = categories.find(({ id }) => id === optionId);
		if (category) {
			trackCategoryFilter(category, position, isSelected);
		}
	};

	const handleCategoryFilterReset = (
		options: TMultiSelectionFilterOptionItem[],
		selectionConfig: boolean[],
	) => {
		options.forEach(({ id }, index) => {
			const isSelected = selectionConfig[index];
			if (!isSelected) return;
			const category = categories.find(category => category.id === id);
			if (category) {
				trackCategoryFilter(
					category,
					isDesktop
						? TMultiSelectionFilterPosition.DROPDOWN
						: TMultiSelectionFilterPosition.DRAWER,
					false,
				);
			}
		});
	};

	const categoryFilterOptions: Array<TMultiSelectionFilterOptionItem> =
		categories.map(
			({ id, displayName, rank, isCategory }, index: number) => {
				return {
					displayName,
					rank,
					id,
					positions: getCategoryFilterPosition(id),
					icon: {
						url: getCategoryIconUrl({
							entityId: id,
							isCategory,
						}),
						alt: displayName,
					},
					initialIndex: index,
				};
			},
		);

	const showCategorySelectors = categories && categories.length > 1;

	return (
		<Container ref={ref}>
			<Heading>
				{intl.formatMessage('TOP_EXPERIENCES_IN_CITY', cityName || '')}
			</Heading>
			{showCategorySelectors && (
				<MultiSelectionFilter
					options={categoryFilterOptions}
					selectedOptions={selectedCategories}
					setSelectedOptions={setSelectedCategories}
					onSelection={handleCategoryFilterSelection}
					onReset={handleCategoryFilterReset}
					showDropdown={categories.length > FILTERS_TO_SHOW}
					urlConfigKey='subCategories'
					useUrlUpdates
				/>
			)}
			<RenderOneOf
				positionalConditions={[
					productCardsInfo?.lastUpdatedPageInfo?.total,
					!productCardsInfo?.lastUpdatedPageInfo?.total,
				]}
			>
				<ProductCardGrid
					cityCode={currentCityCode}
					personaAffinityId={currentPersonaId}
					location={location}
					pageSortingParams={pageSortingParams}
					setPageSortingParams={setPageSortingParams}
					productIds={productCardsInfo?.productIdList ?? []}
					nextOffset={
						productCardsInfo?.lastUpdatedPageInfo?.nextOffset ?? 0
					}
					totalItems={
						productCardsInfo?.lastUpdatedPageInfo?.total ?? 0
					}
					isLoading={productCardsInfo?.isFetching ?? false}
					showShowMore={
						!!productCardsInfo?.lastUpdatedPageInfo?.nextOffset
					}
					showMoreClickCallback={fetchProducts}
					isMobile={!isDesktop}
					cardsToLoad={productListLimit}
				/>
				<DummyGrid>
					{Array.from(new Array(isDesktop ? 8 : 3)).map(() => (
						<DummyProductCard
							className={isDesktop ? '' : 'dummy-card-pa'}
						/>
					))}
				</DummyGrid>
			</RenderOneOf>
		</Container>
	);
};

export default FilterBox;
