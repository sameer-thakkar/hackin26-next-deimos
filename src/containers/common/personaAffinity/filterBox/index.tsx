import {
	HTMLAttributes,
	useCallback,
	useEffect,
	useRef,
	useState,
} from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import DummyProductCard from 'Components/common/dummyProductCard';
import MultiSelectionDropDown from 'Components/common/multiSelectionDropdown';
import PillSingleSelector from 'Components/common/pillSingleSelector';
import ProductCardGrid from 'Components/common/productCardGrid';
import RenderOneOf from 'Components/common/renderOneOf';
import { ArrowButton } from 'Components/desktop/carousel';

import { LeftArrowSvg, RightArrowSvg } from 'Assets/svg/productPage';

import useOnScreen from 'Hooks/useOnScreen';
import { trackEvent, trackSectionViews } from 'Utils/analytics';
import { getCategoryIconUrl } from 'Utils/imageUtils';
import {
	getCategoriesByPersonaId,
	getCurrentCity,
	getCurrentCityCode,
	getDeviceType,
	getProductListByPersona,
} from 'Utils/stateUtils';

import { fetchProductListByPersonaId } from 'Thunks/productList';
import { TCategory } from 'ReduxTypes/persona';

import {
	ANALYTICS_EVENTS,
	ANALYTICS_PROPERTIES,
	PERSONA_PAGE,
} from 'Constants/analytics';
import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { Container, DummyGrid, Heading, SwiperContainer } from './styles';
import { TProps } from './types';

function Arrow(
	props: HTMLAttributes<HTMLButtonElement> & { isNext?: boolean },
) {
	const { className, onClick, isNext = false } = props;
	return (
		<ArrowButton
			right={isNext}
			left={!isNext}
			className={className}
			onClick={onClick}
			aria-label={isNext ? 'Next slide' : 'Previous slide'}
		>
			{isNext ? (
				<RightArrowSvg className='next-button' />
			) : (
				<LeftArrowSvg className='prev-button' />
			)}
		</ArrowButton>
	);
}

const FilterBox = ({
	currentPersonaId,
	location,
	paginationParams,
}: TProps) => {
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

	const { categories, currentCityCode, isDesktop, cityName } = useSelector(
		state => {
			const currentCityCode = getCurrentCityCode(state);
			const cityName = getCurrentCity(state)?.displayName;
			const categories = getCategoriesByPersonaId(
				state,
				currentCityCode,
				currentPersonaId,
			);
			const isDesktop = getDeviceType(state) === DEVICE_TYPE.DESKTOP;
			return {
				categories,
				currentCityCode,
				isDesktop,
				cityName,
			};
		},
		shallowEqual,
	);

	const [selectedCategories, setSelectedCategories] = useState<boolean[]>(
		categories.map(() => false),
	);

	const [shownCategories, setShownCategories] = useState<Array<number>>(
		categories.slice(0, Math.min(5, categories.length)).map(({ id }) => id),
	);

	const [
		lastSelectedFromShownCategories,
		setLastSelectedFromShownCategories,
	] = useState(-1);

	const { productCardsInfo } = useSelector(state => {
		const productCardsInfo = getProductListByPersona(
			state,
			currentCityCode,
			currentPersonaId,
			categories
				?.filter(({ rank }) => selectedCategories[rank - 1])
				.map(({ id }) => id),
		);

		return { productCardsInfo };
	});

	const dispatch = useDispatch();

	const fetchProducts = useCallback(
		(params?: { offset: number; limit: number }) => {
			dispatch(
				fetchProductListByPersonaId({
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
					...params,
				}),
			);
		},
		[selectedCategories, categories],
	);

	useEffect(() => {
		if (!categories) return;
		fetchProducts();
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

	useEffect(() => {
		if (lastSelectedFromShownCategories === -1) return;
		const element = document.querySelector(
			`[data-selector='pa-slider-${lastSelectedFromShownCategories}']`,
		);
		element?.scrollIntoView({
			behavior: 'smooth',
			block: 'nearest',
			inline: 'center',
		});
	}, [lastSelectedFromShownCategories]);

	const trackCategoryFilter = (
		category: TCategory,
		position: 'Dropdown' | 'Horizontal Carousel' | 'Drawer',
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

	const changeCategory = ({
		rank,
		isSelected,
		position = 'Horizontal Carousel',
		move = true,
	}: Pick<TCategory, 'rank'> & {
		isSelected: boolean;
		position?: 'Dropdown' | 'Horizontal Carousel' | 'Drawer';
		move?: boolean;
	}) => {
		const updatedSelectedCategories = selectedCategories.map(
			(isCategorySelected, index) =>
				index === rank - 1 ? isSelected : isCategorySelected,
		);
		const category = categories.find(category => category.rank === rank);
		if (category) {
			trackCategoryFilter(category, position, isSelected);
			if (shownCategories.includes(category.id)) {
				setShownCategories(shownCategories =>
					shownCategories.sort((a, b) => {
						const isASelected = updatedSelectedCategories[
							categories.find(({ id }) => id === a)!.rank - 1
						]
							? 1
							: 0;
						const isBSelected = updatedSelectedCategories[
							categories.find(({ id }) => id === b)!.rank - 1
						]
							? 1
							: 0;
						return isBSelected - isASelected;
					}),
				);
				if (move && isSelected) {
					/**
					 * need to wait for animation to end, because
					 * the size of category pill is changing and also
					 * wait for product cards to load, because they are
					 * stopping the animation once rendered
					 */
					setTimeout(
						() => setLastSelectedFromShownCategories(category.id),
						315,
					);
				}
			}
		}
		setSelectedCategories(updatedSelectedCategories);
	};

	const reset = () => {
		selectedCategories.forEach((isSelected, index) => {
			if (!isSelected) return;
			const rank = index + 1;
			const category = categories.find(
				category => category.rank === rank,
			);
			if (category) {
				trackCategoryFilter(
					category,
					isDesktop ? 'Dropdown' : 'Drawer',
					false,
				);
			}
		});
		setSelectedCategories(categories.map(() => false));
	};

	const shownCategoryPills = shownCategories.map(id => {
		const { isCategory, displayName, rank } = categories.find(
			category => category.id === id,
		)!;
		return (
			<PillSingleSelector
				dataSelector={`pa-slider-${id}`}
				className='pa-slider-item'
				text={displayName}
				icon={{
					url: getCategoryIconUrl({
						entityId: id,
						isCategory,
					}),
				}}
				isSelected={selectedCategories[rank - 1]}
				onSelect={() =>
					changeCategory({
						rank,
						isSelected: true,
					})
				}
				onDeselect={() =>
					changeCategory({
						rank,
						isSelected: false,
					})
				}
			/>
		);
	});

	const showCategorySelectors = categories && categories.length > 1;

	return (
		<Container ref={ref}>
			<Heading>
				{strings.formatString(strings.COLLECTIONS_PAGE.TOP_EXPERIENCES)}
			</Heading>
			{showCategorySelectors && (
				<SwiperContainer>
					<Conditional if={categories.length > 5}>
						<MultiSelectionDropDown
							options={categories.map(
								({ id, displayName, isCategory }) => ({
									identifier: id,
									title: displayName,
									iconUrl: getCategoryIconUrl({
										entityId: id,
										isCategory,
									}),
								}),
							)}
							optionsStates={selectedCategories}
							onSelect={(index, isSelected) => {
								changeCategory({
									rank: index + 1,
									isSelected,
									position: isDesktop ? 'Dropdown' : 'Drawer',
									move: false,
								});
							}}
							onReset={reset}
							className='pa-slider-item'
							isDesktop={isDesktop}
						/>
					</Conditional>
					<>{shownCategoryPills}</>
				</SwiperContainer>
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
					numberOfOnlyIndexableProducts={
						productCardsInfo?.lastUpdatedPageInfo?.nextOffset === 24
							? 12
							: 0
					}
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
