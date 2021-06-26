import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { getPricing } from 'Utils/stateUtils';
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';
import HorizontalDateList from './horizontalDateList';
import SingleDateBlock from '../common/singleDate';

class DateListWrapperElem extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		pricing: PropTypes.object.isRequired,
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
			pricing: { inventoryStructure },
		} = this.props;
		const { isCalendarOpen } = this.state;
		return (
			<div className='date-list-wrapper'>
				{isSingleDateProduct(inventoryStructure) ? (
					<SingleDateBlock id={id} />
				) : (
					<HorizontalDateList
						id={id}
						onClickMoreDates={this.onMoreDatesClick}
						isCalendarOpen={isCalendarOpen}
						onClose={this.onCalendarClose}
					/>
				)}
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	pricing: getPricing(state, ownProps.id),
});

const DateListWrapper = connect(mapStateToProps)(DateListWrapperElem);

export default DateListWrapper;
