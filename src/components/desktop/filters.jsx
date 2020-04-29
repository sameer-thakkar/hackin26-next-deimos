import React from 'react';
import PropTypes from 'prop-types';
import { List, Set } from 'immutable';
import { connect } from 'react-redux';
import Router from 'next/router';
import { showCategories } from 'Utils/hostUtils';
import wrapFilters from '../common/wrapFilters';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import StringUtils from 'Utils/stringUtils';
import { getFilters, removeFilterKeys, replacePageQuery } from 'Utils/urlUtils';
import DateUtils from 'Utils/dateUtils';
import CollapsibleSection from '../core/common/collapsibleSection';
import Sticky from '../core/common/sticky';
import CollectionsFilter from './collectionsFilter';
import TimeFilter from '../common/timeFilter';
import DateFilter from '../common/dateFilter';
import PriceFilter from '../common/priceFilter';
import Analytics from 'Utils/analytics';
import Conditional from '../core/common/conditional';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import ProductUtils from 'Utils/productUtils';

class FiltersElements extends React.PureComponent {
	componentWillReceiveProps(nextProps) {
		const { metaData } = nextProps;
		if (metaData) {
			// clear the price filters if they don't make sense anymore
			const { filters } = this.props;
			const { minPrice, maxPrice } = metaData.get('unFilteredMetaData');
			let newFilters = filters;
			if (filters.get('filter-price-low') > maxPrice)
				newFilters = newFilters.delete('filter-price-low');
			if (filters.get('filter-price-high') < minPrice)
				newFilters = newFilters.delete('filter-price-high');
			if (newFilters !== filters) this.onFiltersChanged(newFilters);
		}
	}

	onCategorySelected = category => {
		const { tags, id } = category;
		const { query, asPath, pathname } = this.props.location;
		const { lang } = this.props.params;

		if (query.categoryId) {
			const newQuery = Object.assign({}, query, {
				tags: tags.join(','),
				categoryId: id,
				filters: 1,
			});
			replacePageQuery(pathname, asPath, newQuery);
		} else {
			Router.push(
				`${lang ? '/[lang]' : ''}/category/[id]/[...slug]?filters=1`,
				`${CategoryUtils.getCategoryUrl({
					category,
					paramLang: lang,
					withBase: false,
				})}?filters=1`,
			);
		}
	};

	onTimeFiltersChanged = filterTimesSet => {
		const { filters } = this.props;
		if (filterTimesSet.size === 0) {
			const newFilters = filters.delete('filter-times[]');
			this.onFiltersChanged(newFilters);
			return;
		}
		const filterTimes = `${filterTimesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-times[]', filterTimes);
		this.onFiltersChanged(newFilters);
	};

	onDateFiltersChanged = filterDatesSet => {
		const { filters } = this.props;
		if (filterDatesSet.size === 0) {
			const newFilters = filters.delete('filter-dates[]');
			this.onFiltersChanged(newFilters);
			return;
		}
		const filterDates = `${filterDatesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-dates[]', filterDates);
		this.onFiltersChanged(newFilters);
	};

	onPriceFiltersChanged = filterRange => {
		const { minPrice, maxPrice } = this.props.metaData.get(
			'unFilteredMetaData',
		);
		const { filters } = this.props;
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = filters
				.delete('filter-price-low')
				.delete('filter-price-high');
			this.onFiltersChanged(newFilters);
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

		this.onFiltersChanged(newFilters);
	};

	onFiltersChanged = filters => {
		const { asPath, pathname } = this.props.location;
		this.sendAnalyticsEvent(filters);
		const queryWithoutFilters = removeFilterKeys(this.props.location.query);
		const newQuery = Object.assign({}, queryWithoutFilters, filters.toJS());
		replacePageQuery(pathname, asPath, newQuery);
	};

	onFiltersResetClick = () => {
		const { asPath, pathname } = this.props.location;
		const newQuery = removeFilterKeys(this.props.location.query);
		replacePageQuery(pathname, asPath, newQuery);
	};

	getFilterTimesAsSet = () =>
		new Set(
			StringUtils.getArrayFromString(
				this.props.filters.get('filter-times[]'),
			),
		);

	getFilterDatesAsSet = () =>
		new Set(
			StringUtils.getArrayFromString(
				this.props.filters.get('filter-dates[]'),
			),
		);

	getCategories = () =>
		this.props.superCategoryIds
			.map(
				x =>
					this.props.categoryStore.getIn(['byId', String(x)]) || null,
			)
			.filter(x => x !== null);
	getStartDate = () => {
		if (!this.props.metaData) return new Date();
		const { fromDate } = this.props.metaData.get('unFilteredMetaData');
		return DateUtils.localDateToJsDate(fromDate);
	};

	sendAnalyticsEvent = filters => {
		const { categoryId } = this.props;
		const structuredFilters = ProductUtils.getStructuredFilters(filters);
		// Analytics Desktop Events # Category Filtered
		Analytics.trackEvent({
			eventName: 'Category Filtered',
			categoryId,
			...structuredFilters.toJS(),
		});
	};

	render() {
		const { metaData, categoryId, filters, host } = this.props;
		if (!metaData) return null;
		const { currency, unFilteredMetaData } = metaData;
		const { minPrice, maxPrice } = unFilteredMetaData;
		const startPrice = Number(filters.get('filter-price-low'));
		const endPrice = Number(filters.get('filter-price-high'));
		// How much the sticky element should stick from the top. So, buffer = header height 110px + additional 30px gap.
		return (
			<div style={{ width: '33em' }}>
				<Sticky>
					<div className='filters-wrapper'>
						<div className='filters-header'>
							<h2>
								<LSpan>{strings.CPF_TITLE}</LSpan>
							</h2>
							<div
								className={`filters-reset ${
									filters.size === 0 ? 'disabled' : ''
								}`}
								onClick={this.onFiltersResetClick}
							>
								<LSpan>{strings.CPF_RESET}</LSpan>
							</div>
						</div>
						{showCategories({ host }) ? (
							<CollapsibleSection
								className='collections-filter-section'
								sectionName={strings.CTP_CFP_COLLECTIONS.title}
							>
								<CollectionsFilter
									params={this.props.params}
									categories={this.getCategories()}
									categoryStore={this.props.categoryStore}
									currentCategoryId={categoryId.toString()}
									onCategorySelected={this.onCategorySelected}
								/>
							</CollapsibleSection>
						) : null}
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
									onChange={this.onPriceFiltersChanged}
								/>
							</CollapsibleSection>
						</Conditional>
						<CollapsibleSection
							className='time-filter-section'
							sectionName={strings.CPF_EVENT_TIME}
						>
							<TimeFilter
								filterTimes={this.getFilterTimesAsSet()}
								onChange={this.onTimeFiltersChanged}
							/>
						</CollapsibleSection>
						<CollapsibleSection
							className='date-filter-section'
							sectionName={strings.CPF_EVENT_DATE}
						>
							<DateFilter
								filterDates={this.getFilterDatesAsSet()}
								onChange={this.onDateFiltersChanged}
								startDate={this.getStartDate()}
							/>
						</CollapsibleSection>
					</div>
				</Sticky>
			</div>
		);
	}
}

FiltersElements.propTypes = {
	location: PropTypes.object.isRequired,
	params: PropTypes.object.isRequired,
	metaData: PropTypes.object,
	filters: PropTypes.object.isRequired,
	categoryStore: PropTypes.object,
	categoryIds: PropTypes.instanceOf(List),
	superCategoryIds: PropTypes.instanceOf(List),
	categoryId: PropTypes.number,
	host: PropTypes.string.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = location;
	const params = query;
	const { pageParams } = ownProps;
	const { categoryId, cityCode } = CategoryUtils.getCityAndCategoryId({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const categoryStore = state.get('categoryStore');
	const categoryIds = categoryStore.getIn(['byCityCode', cityCode, 'ids']);
	const superCategoryIds = categoryStore.getIn([
		'byCityCode',
		cityCode,
		'superCategoryIds',
	]);
	const metaData = state.getIn([
		'productList',
		cityCode,
		pageParams,
		'metaData',
	]);
	const filters = getFilters(location);

	return {
		location,
		filters,
		categoryStore,
		categoryIds,
		superCategoryIds,
		metaData,
		params,
		categoryId: Number(categoryId || ''),
		host: StateUtils.getHost(state),
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersElements));

// params/pageParams is the part of the tourList url (string) after the ?
// including the filters. Therefore it is important have a single source of
// truth for this string instead of constructing it here again.
// So, get it from the parent
Filters.propTypes = {
	pageParams: PropTypes.string.isRequired,
	location: PropTypes.object,
};

export default Filters;
