import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import exitIntentDetector from 'ouibounce';
import StateUtils from 'Utils/stateUtils';
import Analytics from 'Utils/analytics';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import {
	isFlexiTourInfo,
	isSingleDateProduct,
	isSingleTimeProduct,
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import ProductUtils from 'Utils/productUtils';
import ExitIntentExpUtils from 'Utils/exitIntentExperimentUtils';
import { setBookingTourId } from 'Actions/booking';
import BookingFlowTitle from 'Components/common/bookingFlowTitle';
import DateListWrapper from './dateListWrapper';
import ImageModal from 'Components/desktop/imageModal';
import VariantWrapper from './variantWrapper';
import TimeListWrapper from './timeList';
import CheckoutHeader from 'Containers/desktop/checkoutHeader';
import { strings } from 'Constants/strings';
import { VARIANT_FLOW_TYPE } from 'Constants/constants';

class selectScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		host: PropTypes.string.isRequired,
	};

	state = {
		isExitIntentPopupOpen: false,
	};

	componentDidMount() {
		Analytics.sendPageView({ pageType: Analytics.PageTypes.SELECT_SCREEN });
		exitIntentDetector(
			false,
			ExitIntentExpUtils.getOnMouseExitBehaviourConfig(this),
		);
		this.sendAnalyticsEvent();
	}

	componentDidUpdate(prevProps) {
		const { booking } = this.props;
		const {
			booking: {
				selectedDate: prevSelectedDate,
				selectedTime: prevSelectedTime,
			},
		} = prevProps;
		const { selectedDate, selectedTime } = booking;
		if (
			selectedDate !== prevSelectedDate ||
			selectedTime !== prevSelectedTime
		) {
			this.sendAnalyticsEvent();
		}
	}

	sendAnalyticsEvent = () => {
		const { id, booking, pricing } = this.props;
		const { selectedTime, selectedDate } = booking;
		const { inventoryStructure } = pricing;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		if (selectedDate && selectedTime) {
			const structuredVariantList = ProductUtils.getStructuredVariantList(
				selectedDate,
				selectedTime,
				pricing,
			);
			// Analytics Desktop Events # Experience Selected: VARIANT FLOW
			Analytics.trackEvent({
				eventName: 'Experience Selected',
				tourGroupId: id,
				date: selectedDate,
				time: selectedTime,
				variantList: structuredVariantList,
				flowType: isMultiVariant
					? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
					: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
			});
		}
	};

	render() {
		const { id, pricing } = this.props;
		const { inventoryStructure, tourMap } = pricing;
		const isSingleTime = isSingleTimeProduct(inventoryStructure);
		const isSingleDate = isSingleDateProduct(inventoryStructure);
		const isSingleVariant = isSingleVariantProduct(inventoryStructure);
		const { isFlexiHomo } = isFlexiTourInfo(tourMap);
		return (
			<div className='desktop-select-screen-page-container'>
				<CheckoutHeader />
				<div className='desktop-select-screen-page-wrapper'>
					<BookingFlowTitle
						title={
							isSingleTime && isSingleDate
								? strings.VP_TITLE_DATE
								: strings.VP_TITLE_SELECT_DATE
						}
					/>
					<DateListWrapper id={id} />
					{isSingleTime && isSingleDate ? null : (
						<div
							className={
								isFlexiHomo && !isSingleVariant
									? 'hidden-element'
									: ''
							}
						>
							<BookingFlowTitle
								title={
									isSingleTime
										? strings.VP_TITLE_TIME
										: strings.VP_TITLE_SELECT_TIME
								}
							/>
							<TimeListWrapper id={id} />
						</div>
					)}
					{!isSingleVariant ? (
						<BookingFlowTitle
							title={
								(isSingleTime && isSingleDate) ||
								(isFlexiHomo && !isSingleVariant)
									? strings.formatString(
											strings.VP_TITLE_SELECT_VARIANT,
											2,
									  )
									: strings.formatString(
											strings.VP_TITLE_SELECT_VARIANT,
											3,
									  )
							}
						/>
					) : null}
					<VariantWrapper id={id} />
				</div>
				<div style={{ height: '20em' }} />
				{/* Whitespace for footer */}
				<ImageModal
					{...ExitIntentExpUtils.getExitIntentPopupProps(this)}
				/>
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

const mapDispatchToProps = dispatch => ({
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
});

const selectScreenPage = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(selectScreen),
);
export default selectScreenPage;
