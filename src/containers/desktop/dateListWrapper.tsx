
import React from 'react';
import { connect } from 'react-redux';
import classNames from 'classnames';

import SingleDateBlock from 'Containers/common/singleDate';
import HorizontalDateList from 'Containers/desktop/horizontalDateList';

import { isSingleDateProduct } from 'Utils/bookingFlowUtils';
import { getCalendarInventories } from 'Utils/stateUtils';

type DateListWrapperElemProps = {
	id?: string;
	inventoryData?: any;
};

type DateListWrapperElemState = any;

// whyDidYouUpdate(React, {include: /^HorizontalDateList/, exclude: /^Connect/});

class DateListWrapperElem extends React.PureComponent<
	DateListWrapperElemProps,
	DateListWrapperElemState
> {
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
			// @ts-expect-error TS(2339): Property 'isComparisonTable' does not exist on typ... Remove this comment to see the full error message
			isComparisonTable,
			// @ts-expect-error TS(2339): Property 'lang' does not exist on type 'Readonly<D... Remove this comment to see the full error message
			lang,
			// @ts-expect-error TS(2339): Property 'comparisonTableProductInfo' does not exi... Remove this comment to see the full error message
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
						// @ts-expect-error TS(2769): No overload matches this call.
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

const mapStateToProps = (state: any, ownProps: any) => ({
	inventoryData: getCalendarInventories(state, ownProps.id),
});

const DateListWrapper = connect(mapStateToProps)(DateListWrapperElem);

export default DateListWrapper;
