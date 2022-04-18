/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import classNames from 'classnames';

/* Components/Containers */
import HorizontalDateList from 'Containers/desktop/horizontalDateList';
import SingleDateBlock from 'Containers/common/singleDate';

/* Utilities */
import { getCalendarInventories } from 'Utils/stateUtils';
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';

// whyDidYouUpdate(React, {include: /^HorizontalDateList/, exclude: /^Connect/});

class DateListWrapperElem extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string,
		inventoryData: PropTypes.object,
		isDiscountedFutureProduct: PropTypes.bool,
	};

	state = {
		isCalendarOpen: false,
		calendarComp: null,
		showLoader: false,
	};

	onCalendarClose = () => {
		this.setState({ isCalendarOpen: !this.state.isCalendarOpen });
	};

	onMoreDatesClick = () => {
		this.setState({
			showLoader: true,
			isCalendarOpen: !this.state.isCalendarOpen,
		});
	};

	render() {
		const {
			id,
			isComparisonTable,
			lang,
			comparisonTableProductInfo,
			inventoryData: { inventoryStructure },
		} = this.props;
		const { isCalendarOpen } = this.state;
		const dateListWrapperClassName = classNames({
			'date-list-wrapper': true,
			'comparison-table': isComparisonTable,
		});
		return (
			<div className={dateListWrapperClassName}>
				{isSingleDateProduct(inventoryStructure) ? (
					<SingleDateBlock id={id} />
				) : (
					<HorizontalDateList
						id={id}
						onClickMoreDates={this.onMoreDatesClick}
						isCalendarOpen={isCalendarOpen}
						onClose={this.onCalendarClose}
						isComparisonTable={isComparisonTable}
						lang={lang}
						comparisonTableProductInfo={comparisonTableProductInfo}
					/>
				)}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	inventoryData: getCalendarInventories(state, ownProps.id),
});

const DateListWrapper = connect(mapStateToProps)(DateListWrapperElem);

export default DateListWrapper;
