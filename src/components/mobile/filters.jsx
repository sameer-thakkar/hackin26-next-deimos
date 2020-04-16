import React from 'react';
import PropTypes from 'prop-types';
import { List, Map, Set } from 'immutable';
import { connect } from 'react-redux';
import wrapFilters from 'Components/common/wrapFilters';
import StringUtils from 'Utils/stringUtils';
import CategoryUtils from 'Utils/categoryUtils';
import StateUtils from 'Utils/stateUtils';
import { getFilters, removeFilterKeys, replacePageQuery } from 'Utils/urlUtils';
import DateUtils from 'Utils/dateUtils';
import LogUtils from 'Utils/logUtils';
import SortOrders from './sortOrders';
import TimeFilter from 'Components/common/timeFilter';
import DateFilter from 'Components/common/dateFilter';
import PriceFilter from 'Components/common/priceFilter';
import Analytics from 'Utils/analytics';
import Conditional from 'Components/core/common/conditional';
/* Const */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
/* Const */
import { strings } from 'Constants/strings';
import LH3 from 'Components/core/common/localizedTags/localizedHeading3';
import ProductUtils from 'Utils/productUtils';

class FiltersElements extends React.PureComponent {
	static propTypes = {
		categoryId: PropTypes.number,
		productIds: PropTypes.instanceOf(List).isRequired,
	};

	state = {
		filters: new Map(),
	};

	componentWillReceiveProps(nextProps) {
		this.setState({ filters: this.props.filters });
		if (nextProps.metaData) {
			// clear the price filters if they don't make sense anymore
			const { filters } = this.props;
			const { minPrice, maxPrice } = nextProps.metaData.get(
				'unFilteredMetaData',
			);
			let newFilters = filters;
			if (filters.get('filter-price-low') > maxPrice)
				newFilters = newFilters.delete('filter-price-low');
			if (filters.get('filter-price-high') < minPrice)
				newFilters = newFilters.delete('filter-price-high');
			if (newFilters !== filters) {
				this.setState({ filters: newFilters });
				this.applyFilter();
			}
		}
	}

	onTimeFiltersChanged = filterTimesSet => {
		const filters = this.state.filters;
		if (filterTimesSet.size === 0) {
			const newFilters = filters.delete('filter-times[]');
			this.setState({ filters: newFilters });
			return;
		}
		const filterTimes = `${filterTimesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-times[]', filterTimes);
		this.setState({ filters: newFilters });
	};

	onDateFiltersChanged = filterDatesSet => {
		const filters = this.state.filters;
		if (filterDatesSet.size === 0) {
			const newFilters = filters.delete('filter-dates[]');
			this.setState({ filters: newFilters });
			return;
		}
		const filterDates = `${filterDatesSet.toArray().join(',')}`;
		const newFilters = filters.set('filter-dates[]', filterDates);
		this.setState({ filters: newFilters });
	};

	onPriceFiltersChanged = filterRange => {
		LogUtils.log('filter-range', filterRange);
		const { minPrice, maxPrice } = this.props.metaData;
		const filters = this.state.filters;
		if (filterRange.min === minPrice && filterRange.max === maxPrice) {
			const newFilters = filters
				.delete('filter-price-low')
				.delete('filter-price-high');
			this.setState({ filters: newFilters });
			return;
		}
		let newFilters = filters;
		if (filterRange.min)
			newFilters = newFilters.set('filter-price-low', filterRange.min);
		else newFilters = newFilters.delete('filter-price-low');

		if (filterRange.max)
			newFilters = newFilters.set('filter-price-high', filterRange.max);
		else newFilters = newFilters.delete('filter-price-high');

		this.setState({ filters: newFilters });
	};

	onSortFiltersChanged = (sortType, sortOrder) => {
		let newFilters = this.state.filters;
		if (!sortType || !sortOrder) {
			newFilters = newFilters.delete('sort-type').delete('sort-order');
		}
		newFilters = newFilters
			.set('sort-type', sortType)
			.set('sort-order', sortOrder);
		this.setState({ filters: newFilters });
	};

	onFiltersResetClick = () => {
		this.setState({ filters: new Map() });
	};

	getFilterTimesAsSet = () =>
		new Set(
			StringUtils.getArrayFromString(
				this.state.filters.get('filter-times[]'),
			),
		);

	getFilterDatesAsSet = () =>
		new Set(
			StringUtils.getArrayFromString(
				this.state.filters.get('filter-dates[]'),
			),
		);

	getStartDate = () => {
		if (!this.props.metaData) return new Date();
		const { fromDate } = this.props.metaData.get('unFilteredMetaData');
		return DateUtils.localDateToJsDate(fromDate);
	};

	applyFilter = () => {
		const { asPath, pathname, query } = this.props.location;
		const { filters } = this.state;
		const queryWithoutFilters = removeFilterKeys(query);
		const newQuery = Object.assign({}, queryWithoutFilters, filters.toJS());
		this.sendAnalyticsEvent(filters);
		replacePageQuery(pathname, asPath, newQuery);
		this.closeFiltersPopUp();
	};

	sendAnalyticsEvent = filters => {
		const { categoryId } = this.props;
		const structuredFilters = ProductUtils.getStructuredFilters(filters);
		// Analytics Mobile Events # Category Filtered
		Analytics.trackEvent({
			eventName: 'Category Filtered',
			categoryId,
			...structuredFilters.toJS(),
		});
	};

	closeFiltersPopUp = () => {
		const { onApply } = this.props;
		if (onApply) {
			onApply();
		}
	};

	render() {
		const { productIds, metaData } = this.props;
		if (!metaData) return null;

		const filters = this.state.filters;
		const { unFilteredMetaData, currency } = metaData;
		const { minPrice, maxPrice } = unFilteredMetaData;
		const startPrice = Number(filters.get('filter-price-low'));
		const endPrice = Number(filters.get('filter-price-high'));
		return (
			<div className='filters-container'>
				<div className='filters-wrapper'>
					<div className='filters-header'>
						<div
							className={`filters-reset ${
								filters.size === 0 ? 'disabled' : ''
							}`}
							onClick={this.onFiltersResetClick}
						>
							<LSpan>{strings.CPF_RESET}</LSpan>
						</div>
					</div>
					<LSpan className='filter-section-head'>
						{strings.CPF_SORT_BY}
					</LSpan>
					<div className='filter-section-content'>
						<SortOrders
							onChange={this.onSortFiltersChanged}
							filters={filters}
							productIds={productIds}
							filterPage={true}
						/>
					</div>
					<Conditional if={minPrice < maxPrice}>
						<div>
							<LSpan className='filter-section-head'>
								{strings.CPF_PRICE_RANGE}
							</LSpan>
							<div className='filter-section-content'>
								<PriceFilter
									min={minPrice}
									max={maxPrice}
									start={startPrice}
									end={endPrice}
									currency={currency}
									onChange={this.onPriceFiltersChanged}
								/>
							</div>
						</div>
					</Conditional>
					<LSpan className='filter-section-head'>
						{strings.CPF_EVENT_DATE}
					</LSpan>
					<div className='filter-section-content'>
						<DateFilter
							filterDates={this.getFilterDatesAsSet()}
							onChange={this.onDateFiltersChanged}
							startDate={this.getStartDate()}
						/>
					</div>
					<LH3 className='filter-section-head'>
						{strings.CPF_EVENT_TIME}
					</LH3>
					<div className='filter-section-content'>
						<TimeFilter
							filterTimes={this.getFilterTimesAsSet()}
							onChange={this.onTimeFiltersChanged}
						/>
					</div>
				</div>
				<div className='filter-apply-wrapper'>
					<div className='filter-apply' onClick={this.applyFilter}>
						<LSpan>{strings.CPF_CTA}</LSpan>
					</div>
				</div>
			</div>
		);
	}
}

FiltersElements.propTypes = {
	location: PropTypes.object.isRequired,
	metaData: PropTypes.object,
	filters: PropTypes.object.isRequired,
	onApply: PropTypes.func,
};

const mapStateToProps = (state, ownProps) => {
	const { location } = ownProps;
	const { query } = location;
	const params = query;
	const { pageParams } = ownProps;
	const cityCode = CategoryUtils.getCityCode({
		store: StateUtils.getMockStore(state),
		location,
		params,
	});
	const metaData = state.getIn([
		'productList',
		cityCode,
		pageParams,
		'metaData',
	]);
	return {
		filters: getFilters(location),
		metaData,
		location,
	};
};

const Filters = connect(mapStateToProps)(wrapFilters(FiltersElements));

// params/pageParams is the part of the tourList url (string) after the ?
// including the filters. Therefore it is important have a single source of
// truth for this string instead of constructing it here again.
// So, get it from the parent
Filters.propTypes = {
	pageParams: PropTypes.string.isRequired,
	location: PropTypes.object.isRequired,
};

export default Filters;
