import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import exitIntentDetector from 'ouibounce';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import ProductUtils from 'Utils/productUtils';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import ImageModal from 'Components/desktop/imageModal';
import TitleSelectScreen from 'Components/desktop/titleSelectScreen';
import TimeSelectorWrapper from './timeSelectorWrapper';
import DateSelector from './dateSelector';
import SvgVariantWrapper from './svgVariantWrapper';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import PageLoader from 'Components/core/common/pageLoader';
import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import CheckoutHeader from 'Containers/desktop/checkoutHeader';
import { BOOKING_FLOW_STAGES_WITH_HEADER } from 'Constants/constants';

class svgVariantScreen extends React.PureComponent {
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
		Analytics.sendPageView({ pageType: Analytics.PageTypes.SELECT_SCREEN });
		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
	};

	componentDidUpdate(prevProps) {
		const { booking } = this.props;
		const { selectedTime, selectedDate } = booking;
		if (
			selectedTime !== prevProps.booking.get('selectedTime') ||
			selectedDate !== prevProps.booking.get('selectedDate')
		) {
			this.sendAnalyticsEvent();
		}
	}

	sendAnalyticsEvent = () => {
		const { id, booking, pricing } = this.props;
		const { selectedTime, selectedDate } = booking;
		if (selectedTime && selectedTime) {
			const structuredVariantList = ProductUtils.getStructuredVariantList(
				selectedDate,
				selectedTime,
				pricing,
			);
			// Analytics Desktop Events # Experience Selected: SVG FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupID: id,
				date: selectedDate,
				time: selectedTime,
				variantList: structuredVariantList,
				flowType: BOOKING_FLOW_TYPE.SVG,
			});
		}
	};
	shouldShowDesktopHeader = stage =>
		BOOKING_FLOW_STAGES_WITH_HEADER.includes(stage);

	render() {
		const { id } = this.props;

		return (
			<div className={`desktop-booking-flow-entry-wrapper pad-top`}>
				<CheckoutHeader />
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
							<div className='wrap-with-title variant-wrap'>
								<TitleSelectScreen text='Preference' />
								<SvgVariantWrapper />
							</div>
						</div>
					</div>
					<ImageModal
						{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
					/>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.params.id,
	pricing: StateUtils.getPricing(state, ownProps.params.id),
	product: StateUtils.getProduct(state, ownProps.params.id),
	booking: StateUtils.getBooking(state, ownProps.params.id),
	host: StateUtils.getHost(state),
});

const svgVariantScreenPage = withRouter(
	connect(
		mapStateToProps,
		null,
	)(svgVariantScreen),
);
const DeferredPageComp = loaderUntilDeferred(svgVariantScreenPage, PageLoader);
export default DeferredPageComp;
