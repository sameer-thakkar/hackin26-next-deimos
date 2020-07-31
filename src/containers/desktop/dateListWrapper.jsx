import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
/* Utils */
import StateUtils from 'Utils/stateUtils';
import { isSingleDateProduct } from 'Utils/bookingFlowUtils';

import HorizontalDateList from './horizontalDateList';
import SingleDateBlock from '../common/singleDate';

// whyDidYouUpdate(React, {include: /^HorizontalDateList/, exclude: /^Connect/});

class DateListWrapperElem extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		isDiscountedFutureProduct: PropTypes.bool,
	};

	constructor(props) {
		super(props);
		this.state = {
			isCalendarOpen: false,
			calendarComp: null,
			showLoader: false,
		};
	}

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
		const { id, inventoryStructure } = this.props;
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

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.id;
	const pricing = StateUtils.getPricing(state, id);
	const { inventoryStructure } = pricing;
	return {
		product: StateUtils.getProduct(state, id),
		inventoryStructure,
	};
};

const DateListWrapper = connect(mapStateToProps)(DateListWrapperElem);

export default DateListWrapper;
