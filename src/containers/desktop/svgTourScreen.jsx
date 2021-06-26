import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import exitIntentDetector from 'ouibounce';
import {
	getExperiencePolicyInfo,
	getOperationalHours,
} from 'Utils/bookingFlowUtils';
import { formatTime } from 'Utils/dateUtils';

import { getBooking, getHost, getPricing, getProduct } from 'Utils/stateUtils';
import {
	getExitIntentPopupProps,
	getOnMouseExitBehaviourConfig,
} from 'Utils/exitIntentExperimentUtils';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';
import TimeSelectorWrapper from './timeSelectorWrapper';
import DateSelector from './dateSelector';
import SvgTourWrapper from './svgTourWrapper';
import { strings } from 'Constants/strings';
import { PAGE_TYPE, DESCRIPTORS } from 'Constants/constants';
import BookingFlowHeader from 'Containers/desktop/bookingFlowHeader';
import { trackPageView } from 'Utils/analytics';
import SelectionAndCheckoutFaqs from 'Components/common/selectionAndCheckoutFaqs';

class SvgTourScreen extends React.Component {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		isExitIntentPopupOpen: false,
	};

	componentDidMount = () => {
		trackPageView({
			pageType: PAGE_TYPE.TOURS,
		});
		exitIntentDetector(false, getOnMouseExitBehaviourConfig(this));
	};

	render() {
		const { id, booking, product, pricing } = this.props;
		const { cancellation } = product;
		const isInstantlyConfirmable =
			product.getIn(['descriptors', 0, 'code']) ===
			DESCRIPTORS.INSTANT_CONFIRMATION;
		const {
			isStrictBookingPolicy,
			amendableUntil,
		} = getExperiencePolicyInfo(pricing, booking, product);
		const operationalHours = getOperationalHours(pricing, booking);
		return (
			<div className={`desktop-booking-flow-entry-wrapper pad-top`}>
				<BookingFlowHeader />
				<div className='desktop-svg-select-screen-page-container'>
					<div className='desktop-svg-select-screen-page-wrapper'>
						<div className='date-time-wrapper'>
							<div className='date-time-content'>
								<div className='wrap-with-title date-wrap'>
									<TitleSelectScreen text='Date' />
									<DateSelector />
								</div>
								<div className='wrap-with-title time-wrap'>
									<TitleSelectScreen text='Showtime' />
									<TimeSelectorWrapper id={id} />
								</div>
							</div>
						</div>
						<div className='preference-wrapper'>
							<div className='wrap-with-title tour-wrap'>
								<TitleSelectScreen text='Preference' />
								<SvgTourWrapper />
							</div>
						</div>
					</div>
					<SelectionAndCheckoutFaqs
						id={id}
						selectionPageData={{
							cancellationPolicy: cancellation,
							operationalHours: operationalHours
								? strings.formatString(
										strings.FROM_TO_TIME,
										formatTime(operationalHours.startTime),
										formatTime(operationalHours.endTime),
								  )
								: null,
							isInstantlyConfirmable,
							isStrictBookingPolicy,
							amendableUntil,
						}}
					/>
					<ImageModal {...getExitIntentPopupProps(this)} />
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.router.query.id,
	pricing: getPricing(state, ownProps.router.query.id),
	product: getProduct(state, ownProps.router.query.id),
	booking: getBooking(state, ownProps.router.query.id),
	host: getHost(state),
});

const SvgTourPage = withRouter(connect(mapStateToProps, null)(SvgTourScreen));

export default SvgTourPage;
