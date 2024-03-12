import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';

import { StyledCategoryModalDivider } from 'Containers/common/cityCategoryPage/cityCategoryTopExperiences/styles';
import { HeadingSection } from 'Containers/mobile/categoriesPage';
import type { TProductListSortAndCountMobileProps } from 'Containers/mobile/cityCategory/productListSortAndCount/interface';
import { StyledMobileProductListSortAndCountContainer } from 'Containers/mobile/cityCategory/productListSortAndCount/styles';
import {
	CategoryHeadingSection,
	CategoryModalContent,
} from 'Containers/mobile/globalCategoryPage';

import Conditional from 'Components/common/conditional';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { CrossSvg } from 'Assets/svg/crossIcon';
import { SortIconSvg } from 'Assets/svg/sortIcon';

import {
	getFilters,
	getStringifiedQueryFromObject,
	removePageQuery,
	replacePageQuery,
} from 'Utils/urlUtils';

import { QUERY_PARAM } from 'Constants/constants';
import { strings } from 'Constants/strings';

const FloatingButton = dynamic(
	() =>
		import(
			/*webpackChunkName: FloatingButton */ 'Components/common/floatingButton'
		),
);
const PopUpSlide = dynamic(
	() =>
		import(
			/*webpackChunkName: PopUpSlide */ 'Components/mobile/popUpSlide'
		),
	{
		ssr: false,
	},
);
const MobSortOrders = dynamic(
	() =>
		import(
			/*webpackChunkName: MobSortOrders */ 'Components/mobile/sortOrders'
		),
	{
		ssr: false,
	},
);

const ProductListSortAndCount = ({
	isLoading,
	totalItems,
	location,
	setPageSortingParams,
	fetchTopExperiencesProducts,
	cityName,
}: TProductListSortAndCountMobileProps) => {
	const { query } = useRouter();
	const [filters, setFilters] = useState(getFilters(location) || {});
	const [isFilterModalOpen, setIsFilterModalOpen] = useState(
		!!query?.[QUERY_PARAM.OPEN_FILTER_TRAY],
	);

	const onFilterFabClick = () => {
		setIsFilterModalOpen(true);
	};

	const onFilterClose = () => {
		setIsFilterModalOpen(false);
		removePageQuery(QUERY_PARAM.OPEN_FILTER_TRAY);
	};

	const applyFilter = (newFilters: Record<string, string>) => {
		setFilters(newFilters);
		const newQueryObj = Object.assign({}, newFilters);
		const newQuery = getStringifiedQueryFromObject(newQueryObj);
		setPageSortingParams(newQuery);
		replacePageQuery(newQueryObj, false, {});
		fetchTopExperiencesProducts();
		onFilterClose();
	};

	const onSortFiltersChanged = (sortType: string, sortOrder: string) => {
		let newFilters: Record<string, string> = { ...filters };

		if (!sortType || !sortOrder) {
			delete newFilters['sort-order'];
			delete newFilters['sort-type'];
		}

		newFilters = {
			...newFilters,
			'sort-type': sortType,
			'sort-order': sortOrder,
		};

		if (!sortOrder) delete newFilters['sort-order'];
		if (!sortType) delete newFilters['sort-type'];
		applyFilter(newFilters);
	};

	return (
		<StyledMobileProductListSortAndCountContainer>
			<Conditional if={totalItems > 1}>
				<FloatingButton
					clickCallback={onFilterFabClick}
					className='filters-section-container'
				>
					<LSpan className='filters-text'>
						{strings.CPF_SORT_BY}
					</LSpan>
					<SortIconSvg className='sort-icon' />
				</FloatingButton>
			</Conditional>
			<Conditional if={isFilterModalOpen}>
				<PopUpSlide
					visible={isFilterModalOpen}
					onClose={onFilterClose}
					isFiltersModal
				>
					<CategoryModalContent>
						<CategoryHeadingSection>
							<HeadingSection className='modal-heading-section'>
								<LH2 className='name'>
									{strings.CPF_SORT_BY}
								</LH2>
							</HeadingSection>
							<CrossSvg onClick={onFilterClose} />
						</CategoryHeadingSection>
						<StyledCategoryModalDivider />
						<MobSortOrders
							onChange={onSortFiltersChanged}
							filters={filters}
						/>
					</CategoryModalContent>
				</PopUpSlide>
			</Conditional>
			<LP className='city-name'>{cityName}</LP>
			<LP className='product-count-text'>
				{isLoading
					? strings.LOADING
					: totalItems > 1
					? strings.formatString(
							strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCES,
							totalItems || 0,
					  )
					: strings.formatString(
							strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCE,
							totalItems || 0,
					  )}
			</LP>
		</StyledMobileProductListSortAndCountContainer>
	);
};

export default ProductListSortAndCount;
