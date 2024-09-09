import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import SortingDropdown from 'Components/desktop/sortingDropdown';

import { trackEvent } from 'Utils/analytics';
import {
	getFilters,
	getQueryObject,
	getStringifiedQueryFromObject,
	removeKeysBasedOnConstant,
	replacePageQuery,
} from 'Utils/urlUtils';

import { SORT_FILTER_KEYS, SORT_MODE } from 'Constants/constants';

import { EN } from 'Static/labels/english';

/* Styled Components */
const SortOrdersContainer = styled.div``;

const SortOrdersElements = (props: any) => {
	const {
		location,
		productIds,
		setPageSortingParams,
		onFetchProductList,
		cityCode,
		pageSortingParams,
		totalItems,
	} = props;
	const query = getQueryObject({
		search: pageSortingParams,
	});
	const [filters, setFilters] = React.useState(getFilters(location));
	const [isSortDropdownOpen, setIsSortDropdownOpen] = React.useState(false);
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const sortType = filters?.['sort-type'] || null;
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const sortOrder = filters?.['sort-order'] || null;
	const initialModeValue = Object.keys(SORT_MODE).filter(modeValue => {
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		const modeObj = SORT_MODE[modeValue];
		if (modeObj?.type?.urlParamValue === sortType) {
			if (sortOrder) {
				return modeObj?.order === sortOrder;
			}
			return (
				modeObj?.order === sortOrder ||
				modeObj?.order === modeObj?.type?.defaultOrder
			);
		}
		return false;
	})[0];
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const [mode, setModeValue] = React.useState(SORT_MODE[initialModeValue]);
	const onModeClicked = (newMode: any) => {
		trackClick(newMode?.label);
		changeMode(newMode);
	};
	const changeMode = (newMode: any) => {
		if (mode !== newMode) {
			const { key, type, order } = newMode;
			let newFilters = { ...filters };
			if (type && type?.urlParamValue) {
				newFilters = {
					...newFilters,
					'sort-type': type?.urlParamValue,
				};
			} else {
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
				delete newFilters['sort-type'];
			}
			if (order) {
				newFilters = {
					...newFilters,
					'sort-order': order,
				};
			} else {
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
				delete newFilters['sort-order'];
			}
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			setModeValue(SORT_MODE[key]);
			setFilters(newFilters);
			const newQuery = Object.assign({}, newFilters);
			// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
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
		setIsSortDropdownOpen(false);
	}, [filters]);

	const trackClick = (sortLabel: any) => {
		trackEvent({
			eventName: 'Category Sorted',
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			sortType: EN[sortLabel],
			productList: productIds,
		});
	};

	const sortModesItemList = Object.keys(SORT_MODE).map(
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		sortMode => SORT_MODE[sortMode],
	);

	if (totalItems <= 1) return null;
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
