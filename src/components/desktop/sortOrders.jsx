/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';

/* Components/Containers */
import SortingDropdown from 'Components/desktop/sortingDropdown';

/* Utilities */
import {
	getFilters,
	getQueryObject,
	getStringifiedQueryFromObject,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';
import { trackEvent } from 'Utils/analytics';

/* Constants */
import { SORT_MODE } from 'Constants/constants';
import { EN } from 'Static/labels/english';
import { SORT_FILTER_KEYS } from 'Constants/constants';

/* Styled Components */
const SortOrdersContainer = styled.div``;

const SortOrdersElements = props => {
	const {
		location,
		productIds,
		setPageSortingParams,
		onFetchProductList,
		cityCode,
		pageSortingParams,
	} = props;
	const query = getQueryObject({
		search: pageSortingParams,
	});
	const [filters, setFilters] = React.useState(getFilters(location));
	const [isSortDropdownOpen, setIsSortDropdownOpen] = React.useState(false);
	const sortType = filters?.['sort-type'] || null;
	const sortOrder = filters?.['sort-order'] || null;
	const initialModeValue = Object.keys(SORT_MODE).filter(modeValue => {
		const modeObj = SORT_MODE[modeValue];
		if (modeObj?.type?.urlParamValue === sortType) {
			if (sortOrder) {
				return modeObj?.order
					? modeObj?.order?.urlParamValue === sortOrder
					: false;
			}
			return (
				modeObj?.order === sortOrder ||
				modeObj?.order === modeObj?.type?.defaultOrder
			);
		}
		return false;
	})[0];
	const [mode, setModeValue] = React.useState(SORT_MODE[initialModeValue]);
	const onModeClicked = newMode => {
		trackClick(newMode?.label);
		changeMode(newMode);
	};
	const changeMode = newMode => {
		if (mode !== newMode) {
			const { key, type, order } = newMode;
			let newFilters = { ...filters };
			if (type && type?.urlParamValue) {
				newFilters = {
					...newFilters,
					'sort-type': type?.urlParamValue,
				};
			} else {
				delete newFilters['sort-type'];
			}
			if (order) {
				newFilters = {
					...newFilters,
					'sort-order': order,
				};
			} else {
				delete newFilters['sort-order'];
			}
			setModeValue(SORT_MODE[key]);
			setFilters(newFilters);
			const newQuery = Object.assign({}, newFilters);
			replacePageQuery(newQuery, false);
		}
	};

	React.useEffect(() => {
		const queryWithoutSortFilters = removeKeysBasedOnConstant(
			query,
			SORT_FILTER_KEYS,
		);
		const newQuery = getStringifiedQueryFromObject(
			Object.assign({}, queryWithoutSortFilters, filters),
		);
		setPageSortingParams(newQuery);
		onFetchProductList({
			cityCode,
			queryParams: newQuery,
			nextPageUrl: null,
		});
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
		setIsSortDropdownOpen(false);
	}, [filters]);

	const trackClick = sortLabel => {
		trackEvent({
			eventName: 'Category Sorted',
			sortType: EN[sortLabel],
			productList: productIds,
		});
	};

	const sortModesItemList = Object.keys(SORT_MODE).map(
		sortMode => SORT_MODE[sortMode],
	);
	return (
		<SortOrdersContainer className='sort-orders'>
			<SortingDropdown
				isSortDropdownOpen={isSortDropdownOpen}
				setIsSortDropdownOpen={setIsSortDropdownOpen}
				sortModesList={sortModesItemList}
				selectedMode={mode}
				onModeClick={onModeClicked}
			/>
		</SortOrdersContainer>
	);
};

export const SortOrders = SortOrdersElements;
