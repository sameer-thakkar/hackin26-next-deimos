import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import {
	getBooking,
	getDomainConfig,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import TimeList from './timeList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	MWEB_DRAWER_TYPES,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { trackMwebDrawer } from 'Utils/analytics';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

class SelectTimeScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string,
		params: PropTypes.object,
		location: PropTypes.object,
		product: PropTypes.object,
		pricing: PropTypes.object,
		booking: PropTypes.object,
		onTimeListClose: PropTypes.func,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		selectedTime: PropTypes.string,
	};

	componentDidMount() {
		const {
			id,
			booking: { selectedDate, selectedTourId },
			params: { lang },
			pricing,
		} = this.props;

		trackMwebDrawer({
			isOpen: true,
			type: MWEB_DRAWER_TYPES.TIME_DRAWER,
			flowType: getAnalyticsFlowType(pricing),
			tgid: id,
		});
		if (!selectedDate || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
	}

	onTimeListClose = () => {
		const {
			id,
			params: { lang, couponCode },
			onTimeListClose,
			selectedDate,
			pricing,
			mbName,
		} = this.props;
		onTimeListClose(id);
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		const stage = BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			couponCode,
		});
	};

	render() {
		const {
			id,
			selectedDate,
			selectedTime,
			selectedTourId,
			selectedVariantId,
			timeSlots,
			params: { lang, couponCode },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const timeError = !selectedTime ? strings.SELECT_PREFERRED_TIME : '';
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			couponCode,
		});
		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={selectedTourId !== null}
					heading={
						timeSlots?.length > 1
							? strings.SELECT_TIME
							: strings.SINGLE_TIME
					}
					onClose={this.onTimeListClose}
				>
					<TimeList id={id} tourId={selectedTourId} />
				</SlideUpPopup>
				<BottomBar
					id={id}
					error={timeError}
					show={!!selectedTourId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					drawerType={MWEB_DRAWER_TYPES.TIME_DRAWER}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { selectedDate, selectedTime, selectedTourId, selectedVariantId } =
		booking;

	const timeSlots =
		pricing?.inventoryMap?.[selectedDate]?.[String(selectedTourId)];
	const { name } = getDomainConfig(state) ?? {};
	return {
		id,
		params: query,
		location,
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		timeSlots,
		mbName: name,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeListClose(id) {
		dispatch(
			setBookingTourId({ id, tourId: null, defaultSelection: true }),
		);
		dispatch(
			setBookingVariantId({
				id,
				variantId: null,
				defaultSelection: true,
			}),
		);
		dispatch(setBookingTime({ id, time: null, defaultSelection: true }));
	},
});

const SelectTimePage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SelectTimeScreen),
);

export default SelectTimePage;
