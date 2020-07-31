import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import StateUtils from 'Utils/stateUtils';
import {
	bookingFlowReplace,
	getBookingFlowRoute,
	getBookingFlowUrl,
} from 'Utils/bookingFlowUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import TimeList from './timeList';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

class selectTimeScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onTimeListClose: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedTime: PropTypes.string,
	};

	componentDidMount() {
		const {
			id,
			booking: { selectedDate, selectedTourId },
			params: { lang },
		} = this.props;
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
			params: { lang },
			onTimeListClose,
			selectedDate,
		} = this.props;
		onTimeListClose(id);
		const stage = BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
		});
	};

	render() {
		const {
			id,
			selectedDate,
			selectedTourId: selectedVariantId,
			selectedTime,
			params: { lang },
		} = this.props;
		const stage = BOOKING_FLOW_STAGE.SELECT;
		const subStage = BOOKING_FLOW_SUBSTAGE.PAX;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			subStage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
		});
		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={selectedVariantId !== null}
					heading={strings.VP_YOUR_STARTING_TIME}
					onClose={this.onTimeListClose}
				>
					<TimeList id={id} variantId={selectedVariantId} />
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedVariantId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id } = query;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const product = StateUtils.getProduct(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	const {
		selectedDate,
		selectedTourId,
		selectedTime,
	} = StateUtils.getBooking(state, id);
	return {
		id,
		params: query,
		location,
		product,
		pricing,
		booking,
		selectedDate,
		selectedTourId,
		selectedTime,
	};
};

const mapDispatchToProps = dispatch => ({
	onTimeListClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
});

const SelectTimeScreenPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectTimeScreen),
);

export default SelectTimeScreenPage;
