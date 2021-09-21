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

/* Redux Store */
import { SORT_MODE } from 'Models/sort';

/* Constants */
import { EN } from 'Static/labels/english';
import { SORT_FILTER_KEYS } from 'Constants/constants';

/* Styled Components */
const SortOrdersContainer = styled.div`
	position: absolute;
	right: -1.2em;
`;

const SortOrdersElements = props => {
	const { location, productIds, setPageSortingParams, onFetchProductList,  cityCode, pageSortingParams} = props;
	const query = getQueryObject({
		search: pageSortingParams
	});
	const [filters, setFilters] = React.useState(
		getFilters(location)
	);
	const [isSortDropdownOpen, setIsSortDropdownOpen] = React.useState(false);
	const sortType = filters.get('sort-type') || null;
	const sortOrder = filters.get('sort-order') || null;
	const mode = SORT_MODE.valueSeq()
		.toList()
		.filter(mode => {
			if (mode.getIn(['type', 'urlParamValue']) === sortType) {
				if (sortOrder) {
					return mode.get('order')
						? mode.getIn(['order', 'urlParamValue']) === sortOrder
						: false;
				}
				return (
					mode.get('order') === sortOrder ||
					mode.get('order') === mode.getIn(['type', 'defaultOrder'])
				);
			}
			return false;
		})
		.first();

	const onModeClicked = newMode => {
		trackClick(newMode.get('label'));
		changeMode(newMode);
	};

	const changeMode = newMode => {
		if (mode !== newMode) {
			let newFilters = filters;
			if (
				newMode.get('type') &&
				newMode.getIn(['type', 'urlParamValue'])
			) {
				newFilters = newFilters.set(
					'sort-type',
					newMode.getIn(['type', 'urlParamValue']),
				);
			} else {
				newFilters = newFilters.delete('sort-type');
			}
			if (
				newMode.get('order') &&
				newMode.getIn(['order', 'urlParamValue'])
			) {
				newFilters = newFilters.set(
					'sort-order',
					newMode.getIn(['order', 'urlParamValue']),
				);
			} else {
				newFilters = newFilters.delete('sort-order');
			}
			setFilters(newFilters);
			const queryWithoutSortFilters = removeKeysBasedOnConstant(
				query,
				SORT_FILTER_KEYS,
			);
			const newQuery = Object.assign(
				{},
				queryWithoutSortFilters,
				newFilters.toJS(),
			);
			replacePageQuery(newQuery, false);
		}
	};

	React.useEffect(() => {
		const queryWithoutSortFilters = removeKeysBasedOnConstant(
			query,
			SORT_FILTER_KEYS,
		);
		const newQuery = getStringifiedQueryFromObject(
			Object.assign({}, queryWithoutSortFilters, filters.toJS()),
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
			productList: productIds.toJS(),
		});
	};
	const sortModesItemList = SORT_MODE.valueSeq()
		.toList()
		.map(sortMode => sortMode);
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
