/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { Map, Set } from 'immutable';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import wrapFilters from 'Components/common/wrapFilters';
import SortOrders from 'Components/mobile/sortOrders';
import TimeFilter from 'Components/common/timeFilter';
import DateFilter from 'Components/common/dateFilter';
import PriceFilter from 'Components/common/priceFilter';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import Conditional from 'Components/common/conditional';

/* Utilities */
import { capitalizeFirstLetter, getArrayFromString } from 'Utils/stringUtils';
import {
	getFilters,
	getQueryObject,
	getStringifiedQueryFromObject,
	replacePageQuery,
} from 'Utils/urlUtils';
import { localDateToJsDate } from 'Utils/dateUtils';
import { trackEvent } from 'Utils/analytics';
import { getStructuredFilters } from 'Utils/productUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { FILTER_AND_SORT_KEYS } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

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

const FilterApplyWrapper = styled.div`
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
			filters.size ? colors.GREY_DS.G7 : colors.GREY_DS.G5};
		border-radius: 0.8rem;
		text-align: center;
		height: 4.4rem;
		width: calc(50vw - 2.4em);
		margin-right: 16px;

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			margin-top: -0.2rem;
			color: ${({ filters }) =>
				filters.size ? colors.GREY_DS.G2 : colors.WHITE};
		}
	}
`;

const FiltersSection = props => {
	const {
		metaData,
		location,
		productIds,
		onFetchProductList,
		cityCode,
		setPageSortingParams,
		pageSortingParams,
		onApply,
		lang,
	} = props;

	const [filters, setFilters] = React.useState(
		getFilters(location) || new Map(),
	);

	if (!metaData) return null;

	const query = getQueryObject({
		search: pageSortingParams,
	});
	const onTimeFiltersChanged = filterTimesSet => {
		if (filterTimesSet.size === 0) {
			const newFilters = filters.delete('filter-times[]');
			onFiltersChanged(newFilters);
			return;
		}
		const filterTimes = `${filterTimesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-times[]', filterTimes);
		onFiltersChanged(newFilters);
	};

	const onDateFiltersChanged = filterDatesSet => {
		if (filterDatesSet.size === 0) {
			const newFilters = filters.delete('filter-dates[]');
			onFiltersChanged(newFilters);
			return;
		}
		const filterDates = `${filterDatesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-dates[]', filterDates);
		onFiltersChanged(newFilters);
	};

	const onPriceFiltersChanged = filterRange => {
		const { minPrice, maxPrice } = metaData;
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = filters
				.delete('filter-price-low')
				.delete('filter-price-high');
			onFiltersChanged(newFilters);
			return;
		}
		let newFilters = filters;
		if (filterRange.min)
			newFilters = newFilters.set('filter-price-low', filterRange.min);
		else newFilters = newFilters.delete('filter-price-low');

		if (filterRange.max)
			newFilters = newFilters.set('filter-price-high', filterRange.max);
		else newFilters = newFilters.delete('filter-price-high');
		onFiltersChanged(newFilters);
	};

	const onSortFiltersChanged = (sortType, sortOrder) => {
		let newFilters = filters;
		if (!sortType || !sortOrder) {
			newFilters = newFilters.delete('sort-type').delete('sort-order');
		}
		newFilters = newFilters
			.set('sort-type', sortType)
			.set('sort-order', sortOrder);
		if (!sortOrder) newFilters = newFilters.delete('sort-order');
		if (!sortType) newFilters = newFilters.delete('sort-type');
		onFiltersChanged(newFilters);
	};

	const onFiltersResetClick = () => {
		if (filters.size !== 0) {
			let newFilters = filters;
			FILTER_AND_SORT_KEYS.forEach(filterKey => {
				newFilters = newFilters.delete(filterKey);
			});
			onFiltersChanged(newFilters);
			const newQueryObj = Object.assign({}, newFilters.toJS());
			const newQuery = getStringifiedQueryFromObject(newQueryObj);
			setPageSortingParams(newQuery);
			replacePageQuery(newQueryObj, false);
			onApply();
		}
	};

	const getFilterTimesAsSet = () =>
		new Set(getArrayFromString(filters.get('filter-times[]')));

	const getFilterDatesAsSet = () =>
		new Set(getArrayFromString(filters.get('filter-dates[]')));

	const getStartDate = () => {
		if (!metaData) return new Date();
		const { fromDate } = metaData.get('unFilteredMetaData');
		return localDateToJsDate(fromDate);
	};

	const applyFilter = () => {
		const newQueryObj = Object.assign({}, filters.toJS());
		const newQuery = getStringifiedQueryFromObject(newQueryObj);
		setPageSortingParams(newQuery);
		sendAnalyticsEvent(filters);
		replacePageQuery(newQueryObj, false);
		onFetchProductList({
			cityCode,
			queryParams: newQuery,
			nextPageUrl: null,
		});
		onApply();
	};

	const onFiltersChanged = filters => {
		setFilters(filters);
	};

	const sendAnalyticsEvent = filters => {
		const structuredFilters = getStructuredFilters(filters);
		// Analytics Mobile Events # Category Filtered/Sorted
		const { isSortedFilter } = structuredFilters;
		trackEvent({
			eventName: isSortedFilter ? 'Category Sorted' : 'Category Filtered',
			...structuredFilters.toJS(),
		});
	};

	const { unFilteredMetaData, currency } = metaData;
	const { minPrice, maxPrice } = unFilteredMetaData;
	const startPrice = Number(filters.get('filter-price-low'));
	const endPrice = Number(filters.get('filter-price-high'));
	return (
		<FilterWrapper className='filters-container'>
			<div className='filters-wrapper'>
				<LH3 className='section-name'>{strings.CPF_SORT_BY}</LH3>
				<div className='filter-section-content'>
					<SortOrders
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

FiltersSection.propTypes = {
	location: PropTypes.object,
	metaData: PropTypes.object,
	filters: PropTypes.object,
	onApply: PropTypes.func,
};

const mapStateToProps = (state, ownProps) => {
	const { location, cityCode, pageSortingParams } = ownProps;
	const { query } = location;
	const { lang } = query;
	const params = query;
	const metaData = state.getIn([
		'productList',
		cityCode,
		pageSortingParams,
		'metaData',
	]);
	return {
		metaData,
		location,
		params,
		lang,
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersSection));

export default Filters;
