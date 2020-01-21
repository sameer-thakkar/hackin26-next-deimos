import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { browserHistory, withRouter } from 'react-router';
import StateUtils from 'Utils/stateUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import TimeList from './timeList';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import noSSR from 'Components/core/common/noSSR';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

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
			params,
		} = this.props;
		if (!selectedDate || !selectedTourId) {
			const langPrefix = params.lang ? `/${params.lang}` : '';
			const initUrl = getBookingFlowUrl({
				productId: id,
				lang: langPrefix,
				stage: BOOKING_FLOW_STAGE.SELECT,
			});
			browserHistory.replace(initUrl);
		}
	}

	onTimeListClose = () => {
		const { id, params, onTimeListClose, selectedDate } = this.props;
		onTimeListClose(id);
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const prevUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SELECT,
			date: selectedDate,
		});
		browserHistory.replace(prevUrl);
	};

	render() {
		const {
			id,
			selectedDate,
			selectedTourId: selectedVariantId,
			selectedTime,
			params,
		} = this.props;
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const nextUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SELECT,
			subStage: BOOKING_FLOW_SUBSTAGE.PAX,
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
					nextUrl={nextUrl}
					replaceUrl={true}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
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
		params: ownProps.params,
		location: ownProps.location,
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

const selectTimeScreenPage = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(noSSR(selectTimeScreen)),
);
const DeferredPageComp = loaderUntilDeferred(selectTimeScreenPage, PageLoader);
export default DeferredPageComp;
