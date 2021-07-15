/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { Map, Set } from 'immutable';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Components/Containers */
import wrapFilters from 'Components/common/wrapFilters';
import CollapsibleSection from 'Components/common/collapsibleSection';
import Sticky from 'Components/common/sticky';
import TimeFilter from 'Components/common/timeFilter';
import DateFilter from 'Components/common/dateFilter';
import PriceFilter from 'Components/common/priceFilter';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LH2 from 'Components/common/localizedTags/localizedHeading2';

/* Utilities */
import { showCategories } from 'Utils/categoryUtils';
import { getStructuredFilters } from 'Utils/productUtils';
import { getHost, getSubCategoriesInfoById } from 'Utils/stateUtils';
import { getArrayFromString } from 'Utils/stringUtils';
import {
	getFilters,
	getQueryObject,
	getStringifiedQueryFromObject,
	removeFilterKeys,
	replacePageQuery
} from 'Utils/urlUtils';
import { localDateToJsDate } from 'Utils/dateUtils';
import { trackEvent } from 'Utils/analytics';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';

/* Constants */
import { strings } from 'Constants/strings';
import { ALL_COLLECTIONS, FILTER_KEYS, FILTER_VIEW_PAGE_TYPE } from 'Constants/constants';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

/* Styled Components */
const FilterSection = styled.div`
	margin-top: 0.8em;
`;

const FiltersWrapper = styled.div`
`;

const FiltersHeader = styled.div`
	display: flex;
	justify-content: space-between;
	padding-bottom: 1.6em;
	border-bottom: 1px solid ${colors.GREY['E2']};
	.text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE_LARGE)};
	}
	.reset {
		color: ${colors.PINK};
		cursor: pointer;
	}
`;

const CategoryFilterSection = styled.div``;

const CategoryContainer = styled.div`
	&.category-filters-link{
		font-size: 10px;
		line-height: 1em;
	}
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 1.2em;
	cursor: pointer;
	&:hover,
	&.selected {
		.category-name {
			color: ${colors.PINK};
		}
	}
	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const CategoryNamesSection = ({ category, selectedCategoryId }) => {
	const { name, as, isCategory, id } = category;
	const isSelectedCategory = selectedCategoryId == id
	const categoryClassName = classNames({
		'category-filters-link': true,
		selected: isSelectedCategory,
	});
	return (
		isCategory && (
			<>
			<Conditional if={isSelectedCategory}>
				<CategoryContainer className={categoryClassName} as={'a'}>
					<LSpan className={'category-name'}>{name}</LSpan>
				</CategoryContainer>
			</Conditional>
			<Conditional if={!isSelectedCategory}>
				<CategoryContainer className={categoryClassName} as={'a'} href={as} key={id}>
					<LSpan className={'category-name'}>{name}</LSpan>
				</CategoryContainer>
			</Conditional>
			</>
		)
	);
};

const FiltersSection = props => {
	const {
		host,
		metaData,
		location,
		categoryId,
		categoriesAndSubCategoriesInfo,
		onFetchProductList,
		cityCode,
		setPageSortingParams,
		pageSortingParams,
		subCategoryInfo,
		pageType,
		lang
	} = props;
	if (!metaData) return <FilterSection style={{ width: '28.2em' }} />;
	const query = getQueryObject({
		search: pageSortingParams
	});
	let highlightedCategoryId;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			highlightedCategoryId = categoryId;
			break;
		case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			highlightedCategoryId = subCategoryInfo?.get('categoryId');
			break;
		default:
			highlightedCategoryId = ALL_COLLECTIONS;
			break;
	}
	const [selectedCategoryId] = React.useState(highlightedCategoryId);
	const [filters, setFilters] = React.useState(
		getFilters(location) || new Map(),
	);
	React.useEffect(() => {
		const queryWithoutFilters = removeFilterKeys(query);
		const newQuery = getStringifiedQueryFromObject(Object.assign({}, queryWithoutFilters, filters.toJS()));
		onFetchProductList({
			cityCode,
			queryParams: newQuery,
			nextPageUrl: null,
			categoryId,
		});
		window.scrollTo({
			top: 0,
			left: 0,
			behavior: 'smooth',
		});
	}, [filters]);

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
		const { minPrice, maxPrice } = metaData.get('unFilteredMetaData');
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = filters
				.delete('filter-price-low')
				.delete('filter-price-high');
			onFiltersChanged(newFilters);
			return;
		}
		let newFilters = filters;
		if (filterRange.min) {
			newFilters = newFilters.set('filter-price-low', filterRange.min);
		} else {
			newFilters = newFilters.delete('filter-price-low');
		}

		if (filterRange.max) {
			newFilters = newFilters.set('filter-price-high', filterRange.max);
		} else {
			newFilters = newFilters.delete('filter-price-high');
		}
		onFiltersChanged(newFilters);
	};

	const onFiltersChanged = filters => {
		setFilters(filters);
		sendAnalyticsEvent(filters);
		const queryWithoutFilters = removeFilterKeys(query);
		const newQuery = Object.assign({}, queryWithoutFilters, filters.toJS());
		setPageSortingParams(getStringifiedQueryFromObject(newQuery));
		replacePageQuery(newQuery, false);
	};

	const onFiltersResetClick = () => {
		let newFilters = filters;
		FILTER_KEYS.forEach(filterKey => {
			newFilters = newFilters.delete(filterKey);
		})
		onFiltersChanged(newFilters);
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

	const sendAnalyticsEvent = filters => {
		const structuredFilters = getStructuredFilters(filters);
		// Analytics Desktop Events # Category Filtered
		trackEvent({
			eventName: 'Category Filtered',
			...structuredFilters.toJS(),
		});
	};

	const { currency, unFilteredMetaData } = metaData;
	const { minPrice, maxPrice } = unFilteredMetaData;
	const startPrice = Number(filters.get('filter-price-low'));
	const endPrice = Number(filters.get('filter-price-high'));
	return (
		<FilterSection style={{ width: '28.2em' }}>
			<Sticky>
				<FiltersWrapper>
					<FiltersHeader>
						<LH2 className='text'>
							{strings.CPF_TITLE.toUpperCase()}
						</LH2>
						<Conditional if={filters.size !== 0}>
							<LSpan
								onClick={onFiltersResetClick}
								className={'reset text'}
							>
								{strings.CATEGORY_PAGE.RESET}
							</LSpan>
						</Conditional>
					</FiltersHeader>
					{showCategories({ host }) ? (
						<CollapsibleSection
							className='collections-filter-section'
							sectionName={strings.CATEGORIES}
						>
							<CategoryFilterSection
								className={'collections-filter'}
							>
								{categoriesAndSubCategoriesInfo.map(
									(category, index) => (
										<CategoryNamesSection
											key={index}
											category={category}
											selectedCategoryId={
												selectedCategoryId
											}
										/>
									),
								)}
							</CategoryFilterSection>
						</CollapsibleSection>
					) : null}
					<CollapsibleSection
						className='date-filter-section'
						sectionName={strings.CPF_EVENT_DATE}
					>
						<DateFilter
							filterDates={getFilterDatesAsSet()}
							onChange={onDateFiltersChanged}
							startDate={getStartDate()}
							lang={lang}
						/>
					</CollapsibleSection>
					<CollapsibleSection
						className='time-filter-section'
						sectionName={strings.CPF_EVENT_TIME}
					>
						<TimeFilter
							filterTimes={getFilterTimesAsSet()}
							onChange={onTimeFiltersChanged}
						/>
					</CollapsibleSection>
					<Conditional if={minPrice < maxPrice}>
						<CollapsibleSection
							className='price-filter-section'
							sectionName={strings.CPF_PRICE_RANGE}
						>
							<PriceFilter
								min={minPrice}
								max={maxPrice}
								start={startPrice}
								end={endPrice}
								currency={currency}
								onChange={onPriceFiltersChanged}
							/>
						</CollapsibleSection>
					</Conditional>
				</FiltersWrapper>
			</Sticky>
		</FilterSection>
	);
};

FiltersSection.propTypes = {
	location: PropTypes.object,
	params: PropTypes.object,
	metaData: PropTypes.object,
	filters: PropTypes.object,
	categoryId: PropTypes.number,
	host: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const { location, cityCode, pageSortingParams, subCategoryId, isSubCategoryPage } = ownProps;
	const { query } = location;
	const params = query;
	const { lang, id: categoryId } = query;
	const metaData = state.getIn([
		'productList',
		cityCode,
		pageSortingParams,
		'metaData',
	]);
	const host = getHost(state);
	const categoriesAndSubCategoriesInfo = getCategoriesAndSubCategoriesInfo(
		state,
		{
			cityCode,
			isFilters: true,
			lang,
		},
	);
	const subCategoryInfo = isSubCategoryPage ? getSubCategoriesInfoById(state, subCategoryId, cityCode) :  null;
	return {
		lang,
		location,
		metaData,
		params,
		categoryId,
		host,
		categoriesAndSubCategoriesInfo,
		subCategoryInfo
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersSection));

export default Filters;
