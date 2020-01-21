import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import EmbedSvg from 'Components/core/common/embedSVG';
import { PRODUCT_BOOKING_STAGE } from 'Constants/constants';
import Gen from 'Utils/gen';
import DateUtils from 'Utils/dateUtils';
import PricingUtils from 'Utils/pricingUtils';
import UrlUtils from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';

/**
 * Shows the availability for next seven days
 * Click behaviour is exactly the same as ContentBookButton
 * Hence exported with makeContentBookButton
 */
class WeekAvailabilityElements extends React.PureComponent {
	static propTypes = {
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object,
		location: PropTypes.object.isRequired,
	};

	onClick = () => {
		browserHistory.push(
			UrlUtils.getBookingStageUrl(
				this.props.location,
				PRODUCT_BOOKING_STAGE.SELECT,
			),
		);
	};

	getWeekAvailability = () => {
		if (!this.props.pricing) return null;
		const { fromDate: fromDateAsString } = this.props.pricing;
		const fromDate = DateUtils.localDateToJsDate(fromDateAsString);
		const availableDates = PricingUtils.getAvailableDates(
			this.props.pricing,
		).map(dateAsString => DateUtils.localDateToJsDate(dateAsString));
		const weekAvailability = Gen.range(0, 7)
			.map(i => DateUtils.addDay(fromDate, i))
			.map(date => {
				const dayOfWeek = DateUtils.format(date, 'ddd').slice(0, 2);
				const availability = availableDates.includes(date);
				return { dayOfWeek, availability };
			});
		const isAvailableThisWeek = weekAvailability.reduce(
			(result, { availability }) => result || availability,
			false,
		);
		return isAvailableThisWeek ? weekAvailability : null;
	};

	tourListPageSVG = require('../../../static/svg/product.svg');

	render() {
		const weekAvailability = this.getWeekAvailability();
		return weekAvailability ? (
			<div className='week-availability-wrapper'>
				<div className='week-availability-header sub-header'>
					<span>Schedule</span>
				</div>
				<div className='week-availability-card' onClick={this.onClick}>
					<div className='week-availability'>
						{weekAvailability.map(({ dayOfWeek, availability }) => (
							<div
								key={dayOfWeek}
								className={`day-availability ${
									availability ? 'available' : ''
								}`}
							>
								<span>{dayOfWeek}</span>
							</div>
						))}
					</div>
					<EmbedSvg
						path={this.tourListPageSVG}
						symbolID='right-arrow-thin'
					/>
				</div>
			</div>
		) : (
			<div className='week-availability-wrapper hidden' />
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	product: StateUtils.getProduct(state, ownProps.params.id),
	pricing: StateUtils.getPricing(state, ownProps.params.id),
});

const WeekAvailability = withRouter(
	connect(mapStateToProps)(WeekAvailabilityElements),
);

export default WeekAvailability;
