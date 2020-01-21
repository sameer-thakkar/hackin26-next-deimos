import React from 'react';
import { List, Record } from 'immutable';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import UrlUtils from 'Utils/urlUtils';
import { SORT_MODE } from 'Models/sort';
import Analytics from 'Utils/analytics';
import LSpan from '../core/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { EN } from '../../../static/labels/english';

/**
 * The component that allows user to change the sorting order
 * of the product cards in tour list page
 */
class SortOrdersElements extends React.PureComponent {
	static propTypes = {
		productIds: PropTypes.instanceOf(List).isRequired,
	};

	onModeClicked = newMode => {
		this.trackClick(newMode.label);
		this.changeMode(newMode);
	};

	changeMode = newMode => {
		const { mode, location } = this.props;
		if (mode !== newMode) {
			const queryWithoutFilters = UrlUtils.removeFilterKeys(
				location.query,
			);
			const filters = {};
			if (newMode.type && newMode.type.urlParamValue) {
				filters['sort-type'] = newMode.type.urlParamValue;
			}
			if (newMode.order && newMode.order.urlParamValue) {
				filters['sort-order'] = newMode.order.urlParamValue;
			}
			const newQuery = Object.assign({}, queryWithoutFilters, filters);
			UrlUtils.replacePageQuery(newQuery);
		}
	};

	trackClick = sortLabel => {
		// Analytics Desktop Events # Category Sorted
		Analytics.trackEvent({
			eventName: 'Category Sorted',
			sortType: EN[sortLabel],
			productList: this.props.productIds.toJS(),
		});
	};

	render() {
		const { mode } = this.props;
		const sortModesUI = SORT_MODE.valueSeq()
			.toList()
			.map(sortMode => (
				<div
					key={sortMode.key}
					className={`sort-orders-item ${
						mode === sortMode ? 'highlighted' : ''
					}`}
					onClick={() => this.onModeClicked(sortMode)}
				>
					<LSpan>{strings[sortMode.label]}</LSpan>
				</div>
			))
			.interpose(<span className='sort-orders-item-divider'>|</span>);
		return (
			<div className='sort-orders'>
				<div key='sort-orders-header' className='sort-orders-header'>
					<LSpan>{strings.CPF_SORT_BY}</LSpan>
				</div>
				{sortModesUI}
			</div>
		);
	}
}

SortOrdersElements.propTypes = {
	mode: PropTypes.instanceOf(Record),
	location: PropTypes.object.isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const filters = UrlUtils.getFilters(ownProps.location);
	// `|| null` is required cause our models define no value urlParamValue as NULL and we do a '===' comparison.
	const sortType = filters.get('sort-type') || null;
	const sortOrder = filters.get('sort-order') || null;
	// TODO: There is a logical flaw with the case when sort order is specified and it correlates to the default order for the type
	// but the mode has not specified any order. Maybe we need to consider having a default order for mode or a diff concept.
	// This case is not required right now so ignoring it.
	const sortMode = SORT_MODE.valueSeq()
		.toList()
		.filter(mode => {
			// Does the Type urlParamValue match?
			if (mode.type.urlParamValue === sortType) {
				// If we have a valid sort-order specified, does it match the order's urlParamValue?
				if (sortOrder) {
					return mode.order
						? mode.order.urlParamValue === sortOrder
						: false;
				}
				// If not then is the mode order also not specified OR is the current mode order equal to the default order for the type?
				return (
					mode.order === sortOrder ||
					mode.order === mode.type.defaultOrder
				);
			}
			return false;
		})
		.first();
	return {
		mode: sortMode,
	};
};

export const SortOrders = withRouter(
	connect(mapStateToProps)(SortOrdersElements),
);
