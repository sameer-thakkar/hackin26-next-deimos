
import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import DateFilter from 'Components/common/dateFilter';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceFilter from 'Components/common/priceFilter';
import TimeFilter from 'Components/common/timeFilter';
import wrapFilters from 'Components/common/wrapFilters';
import SortOrders from 'Components/mobile/sortOrders';

import { trackEvent } from 'Utils/analytics';
import { localDateToJsDate } from 'Utils/dateUtils';
import { getStructuredFilters } from 'Utils/productUtils';
import { capitalizeFirstLetter, getArrayFromString } from 'Utils/stringUtils';
import {
	getFilters,
	getStringifiedQueryFromObject,
	replacePageQuery,
} from 'Utils/urlUtils';

import { FILTER_AND_SORT_KEYS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const FilterWrapper = styled.div`
	height: calc(100vh - 12.1em);

	h3.section-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}

	.cta-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

const FilterApplyWrapper = styled.div<{ filters?: Record<string, any>[] }>`
	position: fixed;
	left: 0;
	right: 0;
	bottom: 65px;
	border-top: 1px solid ${colors.GREY_DS.G6};
	display: flex;
	padding: 1.4rem 2.4rem;
	background: ${colors.WHITE};
	z-index: 9999999999999;

	.filter-apply {
		display: flex;
		justify-content: center;
		align-items: center;
		background-color: ${colors.PURPS};
		border-radius: 0.8rem;
		height: 4.4rem;
		width: calc(50vw - 2.4em);

		&.with-filters {
			width: calc(50vw - 2.4em);
		}

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			margin-top: -0.2rem;
			color: ${colors.WHITE};
		}
	}

	.filter-reset {
		display: flex;
		justify-content: center;
		align-items: center;
		background: ${({ filters }) =>
			filters?.length ? colors.GREY_DS.G7 : colors.GREY_DS.G5};
		border-radius: 0.8rem;
		text-align: center;
		height: 4.4rem;
		width: calc(50vw - 2.4em);
		margin-right: 16px;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			margin-top: -0.2rem;
			color: ${({ filters }) =>
				filters?.length ? colors.GREY_DS.G2 : colors.WHITE};
		}
	}
`;

type FiltersSectionProps = {
	location?: any;
	metaData?: any;
	filters?: any;
	onApply?: (...args: any[]) => any;
};

const FiltersSection = (props: FiltersSectionProps) => {
	const {
		metaData,
		location,
		// @ts-expect-error TS(2339): Property 'productIds' does not exist on type 'Filt... Remove this comment to see the full error message
		productIds,
		// @ts-expect-error TS(2339): Property 'onFetchProductList' does not exist on ty... Remove this comment to see the full error message
		onFetchProductList,
		// @ts-expect-error TS(2339): Property 'cityCode' does not exist on type 'Filter... Remove this comment to see the full error message
		cityCode,
		// @ts-expect-error TS(2339): Property 'setPageSortingParams' does not exist on ... Remove this comment to see the full error message
		setPageSortingParams,
		onApply,
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'FiltersSec... Remove this comment to see the full error message
		lang,
	} = props;
	const [filters, setFilters] = React.useState(getFilters(location) || {});

	if (!metaData) return null;

	const onTimeFiltersChanged = (filterTimesSet: any) => {
		if (filterTimesSet.length === 0) {
			const newFilters = { ...filters };
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-times[]'];
			onFiltersChanged(newFilters);
			return;
		}
		const filterTimes = `${filterTimesSet.join(',')}`;
		const newFilters = {
			...filters,
			'filter-times[]': filterTimes,
		};
		onFiltersChanged(newFilters);
	};

	const onDateFiltersChanged = (filterDatesSet: any) => {
		if (filterDatesSet.length === 0) {
			const newFilters = { ...filters };
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-dates[]'];
			onFiltersChanged(newFilters);
			return;
		}
		const filterDates = `${filterDatesSet.join(',')}`;
		const newFilters = {
			...filters,
			'filter-dates[]': filterDates,
		};
		onFiltersChanged(newFilters);
	};

	const onPriceFiltersChanged = (filterRange: any) => {
		const { minPrice, maxPrice } = metaData;
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = { ...filters };
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-high'];
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-low'];
			onFiltersChanged(newFilters);
			return;
		}
		let newFilters = filters;
		if (filterRange.min)
			newFilters = {
				...newFilters,
				'filter-price-low': filterRange.min,
			};
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		else delete newFilters['filter-price-low'];

		if (filterRange.max)
			newFilters = {
				...newFilters,
				'filter-price-high': filterRange.max,
			};
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		else delete newFilters['filter-price-high'];
		onFiltersChanged(newFilters);
	};

	const onSortFiltersChanged = (sortType: any, sortOrder: any) => {
		let newFilters = filters;
		if (!sortType || !sortOrder) {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['sort-order'];
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['sort-type'];
		}
		newFilters = {
			...newFilters,
			'sort-type': sortType,
			'sort-order': sortOrder,
		};
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (!sortOrder) delete newFilters['sort-order'];
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		if (!sortType) delete newFilters['sort-type'];
		onFiltersChanged(newFilters);
	};

	const onFiltersResetClick = () => {
		if ((filters as any).length !== 0) {
			let newFilters = filters;
			FILTER_AND_SORT_KEYS.forEach(filterKey => {
				// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
				delete newFilters[filterKey];
			});
			onFiltersChanged(newFilters);
			const newQueryObj = Object.assign({}, newFilters);
			const newQuery = getStringifiedQueryFromObject(newQueryObj);
			setPageSortingParams(newQuery);
			// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
			replacePageQuery(newQueryObj, false);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onApply();
		}
	};

	const getFilterTimesAsSet = () =>
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		getArrayFromString(filters?.['filter-times[]']);

	const getFilterDatesAsSet = () =>
		// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
		getArrayFromString(filters?.['filter-dates[]']);

	const getStartDate = () => {
		if (!metaData) return new Date();
		const { fromDate } = metaData?.unFilteredMetaData || {};
		return localDateToJsDate(fromDate);
	};

	const applyFilter = () => {
		const newQueryObj = Object.assign({}, filters);
		const newQuery = getStringifiedQueryFromObject(newQueryObj);
		setPageSortingParams(newQuery);
		sendAnalyticsEvent(filters);
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
		replacePageQuery(newQueryObj, false);
		onFetchProductList({
			cityCode,
			queryParams: newQuery,
			nextPageUrl: null,
		});
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onApply();
	};

	const onFiltersChanged = (filters: any) => {
		setFilters(filters);
	};

	const sendAnalyticsEvent = (filters: any) => {
		const structuredFilters = getStructuredFilters(filters);
		// Analytics Mobile Events # Category Filtered/Sorted
		// @ts-expect-error TS(2339): Property 'isSortedFilter' does not exist on type '... Remove this comment to see the full error message
		const { isSortedFilter } = structuredFilters;
		trackEvent({
			eventName: isSortedFilter ? 'Category Sorted' : 'Category Filtered',
			...structuredFilters,
		});
	};

	const { unFilteredMetaData, currency } = metaData;
	const { minPrice, maxPrice } = unFilteredMetaData;
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const startPrice = Number(filters?.['filter-price-low']);
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const endPrice = Number(filters?.['filter-price-high']);
	return (
		<FilterWrapper className='filters-container'>
			<div className='filters-wrapper'>
				<LH3 className='section-name'>{strings.CPF_SORT_BY}</LH3>
				<div className='filter-section-content'>
					<SortOrders
						// @ts-expect-error TS(2322): Type '{ onChange: (sortType: any, sortOrder: any) ... Remove this comment to see the full error message
						onChange={onSortFiltersChanged}
						filters={filters}
						productIds={productIds}
						filterPage={true}
					/>
				</div>
				<LH3 className='section-name'>{strings.CPF_EVENT_DATE}</LH3>
				<div className='filter-section-content'>
					<DateFilter
						filterDates={getFilterDatesAsSet()}
						onChange={onDateFiltersChanged}
						startDate={getStartDate()}
						// @ts-expect-error TS(2769): No overload matches this call.
						lang={lang}
					/>
				</div>
				<LH3 className='section-name'>{strings.CPF_EVENT_TIME}</LH3>
				<div className='filter-section-content'>
					<TimeFilter
						filterTimes={getFilterTimesAsSet()}
						onChange={onTimeFiltersChanged}
					/>
				</div>

				<Conditional if={minPrice < maxPrice}>
					<div>
						<LH3 className='section-name'>
							{strings.CPF_PRICE_RANGE}
						</LH3>
						<div className='filter-section-content'>
							<PriceFilter
								min={minPrice}
								max={maxPrice}
								start={startPrice}
								end={endPrice}
								currency={currency}
								onChange={onPriceFiltersChanged}
							/>
						</div>
					</div>
				</Conditional>
			</div>
			<FilterApplyWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				filters={filters}
				className='filter-apply-wrapper'
			>
				<div className='filter-reset' onClick={onFiltersResetClick}>
					<LSpan className={'cta-text text'}>
						{capitalizeFirstLetter(strings.CATEGORY_PAGE.RESET)}
					</LSpan>
				</div>
				<div className='filter-apply' onClick={applyFilter}>
					<LSpan className={'cta-text text'}>
						{strings.CATEGORY_PAGE.APPLY}
					</LSpan>
				</div>
			</FilterApplyWrapper>
		</FilterWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { location, cityCode, pageSortingParams } = ownProps;
	const { query } = location;
	const { lang } = query;
	const params = query;
	const metaData =
		state?.productList?.[cityCode]?.[pageSortingParams]?.metaData;
	return {
		metaData,
		location,
		params,
		lang,
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersSection));

export default Filters;
