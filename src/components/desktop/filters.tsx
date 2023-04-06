
import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import CollapsibleSection from 'Components/common/collapsibleSection';
import Conditional from 'Components/common/conditional';
import DateFilter from 'Components/common/dateFilter';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PriceFilter from 'Components/common/priceFilter';
import Sticky from 'Components/common/sticky';
import TimeFilter from 'Components/common/timeFilter';
import wrapFilters from 'Components/common/wrapFilters';

import { trackEvent } from 'Utils/analytics';
import { showCategories } from 'Utils/categoryUtils';
import { getCategoriesAndSubCategoriesInfo } from 'Utils/collectionsUtils';
import { localDateToJsDate } from 'Utils/dateUtils';
import { getStructuredFilters } from 'Utils/productUtils';
import { getHost, getSubCategoriesInfoById } from 'Utils/stateUtils';
import { getArrayFromString } from 'Utils/stringUtils';
import {
	getFilters,
	getQueryObject,
	getStringifiedQueryFromObject,
	replacePageQuery,
} from 'Utils/urlUtils';

import {
	ALL_COLLECTIONS,
	FILTER_KEYS,
	FILTER_VIEW_PAGE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

/* Styled Components */
const FilterSection = styled.div`
	margin-top: 0.8em;
`;

const FiltersWrapper = styled.div``;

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
		color: ${colors.PURPS};
		cursor: pointer;
	}
`;

const CategoryFilterSection = styled.div``;

const CategoryContainer = styled.div`
	&.category-filters-link {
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
			color: ${colors.PURPS};
		}
	}

	.category-name {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	}
`;

const CategoryNamesSection = ({ category, selectedCategoryId }: any) => {
	const { name, as, isCategory, id } = category;
	const isSelectedCategory = selectedCategoryId === id;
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
					<CategoryContainer
						className={categoryClassName}
						as={'a'}
						href={as}
						key={id}
					>
						<LSpan className={'category-name'}>{name}</LSpan>
					</CategoryContainer>
				</Conditional>
			</>
		)
	);
};

type FiltersSectionProps = {
	location?: any;
	params?: any;
	metaData?: any;
	filters?: any;
	categoryId?: number;
	host?: string;
};

const FiltersSection = (props: FiltersSectionProps) => {
	const {
		host,
		metaData,
		location,
		categoryId,
		// @ts-expect-error TS(2339): Property 'categoriesAndSubCategoriesInfo' does not... Remove this comment to see the full error message
		categoriesAndSubCategoriesInfo,
		// @ts-expect-error TS(2339): Property 'onFetchProductList' does not exist on ty... Remove this comment to see the full error message
		onFetchProductList,
		// @ts-expect-error TS(2339): Property 'cityCode' does not exist on type 'Filter... Remove this comment to see the full error message
		cityCode,
		// @ts-expect-error TS(2339): Property 'setPageSortingParams' does not exist on ... Remove this comment to see the full error message
		setPageSortingParams,
		// @ts-expect-error TS(2339): Property 'pageSortingParams' does not exist on typ... Remove this comment to see the full error message
		pageSortingParams,
		// @ts-expect-error TS(2339): Property 'subCategoryInfo' does not exist on type ... Remove this comment to see the full error message
		subCategoryInfo,
		// @ts-expect-error TS(2339): Property 'pageType' does not exist on type 'Filter... Remove this comment to see the full error message
		pageType,
		// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'FiltersSec... Remove this comment to see the full error message
		lang,
	} = props;
	let highlightedCategoryId;
	switch (pageType) {
		case FILTER_VIEW_PAGE_TYPE.CATEGORY:
			highlightedCategoryId = categoryId;
			break;
		case FILTER_VIEW_PAGE_TYPE.SUB_CATEGORY:
			highlightedCategoryId = subCategoryInfo?.categoryId;
			break;
		default:
			highlightedCategoryId = ALL_COLLECTIONS;
			break;
	}

	const [selectedCategoryId] = React.useState(highlightedCategoryId);
	const [filters, setFilters] = React.useState(getFilters(location) || {});
	const query = getQueryObject({
		search: pageSortingParams,
	});
	React.useEffect(() => {
		const newQuery = getStringifiedQueryFromObject(
			Object.assign({}, filters),
		);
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
	}, [filters]);

	if (!metaData) return <FilterSection style={{ width: '28.2em' }} />;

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
		const { minPrice, maxPrice } = metaData?.unFilteredMetaData || {};
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = { ...filters };
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-low'];
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-high'];

			onFiltersChanged(newFilters);
			return;
		}
		let newFilters = filters;
		if (filterRange.min) {
			newFilters = {
				...newFilters,
				'filter-price-low': filterRange.min,
			};
		} else {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-low'];
		}

		if (filterRange.max) {
			newFilters = {
				...newFilters,
				'filter-price-high': filterRange.max,
			};
		} else {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters['filter-price-high'];
		}
		onFiltersChanged(newFilters);
	};

	const onFiltersChanged = (filters: any) => {
		setFilters(filters);
		sendAnalyticsEvent(filters);
		const newQuery = Object.assign({}, filters);
		setPageSortingParams(getStringifiedQueryFromObject(newQuery));
		// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
		replacePageQuery(newQuery, false);
	};

	const onFiltersResetClick = () => {
		let newFilters = filters;
		FILTER_KEYS.forEach(filterKey => {
			// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
			delete newFilters[filterKey];
		});
		onFiltersChanged(newFilters);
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

	const sendAnalyticsEvent = (filters: any) => {
		const structuredFilters = getStructuredFilters(filters);
		// Analytics Desktop Events # Category Filtered
		trackEvent({
			eventName: 'Category Filtered',
			...structuredFilters,
		});
	};

	const { currency, unFilteredMetaData } = metaData;
	const { minPrice, maxPrice } = unFilteredMetaData;
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const startPrice = Number(filters?.['filter-price-low']);
	// @ts-expect-error TS(7053): Element implicitly has an 'any' type because expre... Remove this comment to see the full error message
	const endPrice = Number(filters?.['filter-price-high']);
	return (
		<FilterSection style={{ width: '28.2em' }}>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<Sticky>
				<FiltersWrapper>
					<FiltersHeader>
						<LH2 className='text'>
							{strings.CPF_TITLE.toUpperCase()}
						</LH2>

						<Conditional if={Object.keys(filters)?.length !== 0}>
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
									(category: any, index: any) => (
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
							// @ts-expect-error TS(2769): No overload matches this call.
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

const mapStateToProps = (state: any, ownProps: any) => {
	const {
		location,
		cityCode,
		pageSortingParams,
		subCategoryId,
		isSubCategoryPage,
	} = ownProps;
	const { query } = location;
	const params = query;
	const { lang, id: categoryId } = query;
	const metaData =
		state?.productList?.[cityCode]?.[pageSortingParams]?.metaData;
	const host = getHost(state);
	const categoriesAndSubCategoriesInfo = getCategoriesAndSubCategoriesInfo(
		state,
		{
			cityCode,
			isFilters: true,
			lang,
		},
	);
	const subCategoryInfo = isSubCategoryPage
		? getSubCategoriesInfoById(state, subCategoryId, cityCode)
		: null;
	return {
		lang,
		location,
		metaData,
		params,
		categoryId,
		host,
		categoriesAndSubCategoriesInfo,
		subCategoryInfo,
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersSection));

export default Filters;
