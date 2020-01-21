import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { browserHistory, withRouter } from 'react-router';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { fetchBreakup } from 'Thunks/breakup';
import {
	BOOKING_FLOW_STAGE,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
} from 'Constants/constants';
import BookingUtils from 'Utils/bookingUtils';
import StateUtils from 'Utils/stateUtils';
import EnvUtils from 'Utils/envUtils';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import noSSR from 'Components/core/common/noSSR';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';
import * as BookingFlowUtils from 'Utils/bookingFlowUtils';
import { getBookingFlowUrl } from 'Utils/bookingFlowUtils';
import UrlUtils from 'Utils/urlUtils';

class selectPaxScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onPaxSelectionClose: PropTypes.func.isRequired,
		onFetchBreakup: PropTypes.func.isRequired,
		profileType: PropTypes.string.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		inventoryList: PropTypes.object.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedTime: PropTypes.string,
		selectionMap: PropTypes.instanceOf(Map),
		groupSize: PropTypes.number,
	};

	componentDidMount() {
		if (EnvUtils.isServer()) {
			return;
		}
		const {
			id,
			booking,
			pricing,
			onFetchBreakup,
			params: { lang: paramLang },
		} = this.props;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			id: bookingId,
		} = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			const langPrefix = paramLang ? `/${paramLang}` : '';
			const initUrl = getBookingFlowUrl({
				productId: id,
				lang: langPrefix,
				stage: BOOKING_FLOW_STAGE.SELECT,
			});
			browserHistory.replace(initUrl);
		}
		this.sendAnalyticsEvent();
		onFetchBreakup({ id: bookingId, booking, pricing });
	}

	onPaxSelectionClose = () => {
		const { id, params, onPaxSelectionClose, selectedDate } = this.props;
		onPaxSelectionClose(id);
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const prevUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SELECT,
			date: selectedDate,
		});
		browserHistory.replace(prevUrl);
	};

	sendAnalyticsEvent = () => {
		const { id, booking, inventoryStructure } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiVariant = !BookingFlowUtils.isSingleVariantProduct(
			inventoryStructure,
		);
		// Analytics Mobile Events # Pax Viewed: VARIANT FLOW
		Analytics.trackEvent({
			eventName: 'Pax Viewed',
			tourGroupID: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			flowType: isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
		});
	};

	render() {
		const {
			id,
			profileType,
			params,
			selectedDate,
			selectedTourId: selectedVariantId,
			selectedTime,
			selectionMap,
			groupSize,
		} = this.props;
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const nextUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.CHECKOUT,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
			pax: UrlUtils.getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		if (!selectedDate || !selectedTime) {
			return null;
		}
		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
				>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection />
					) : (
						<GroupSelection />
					)}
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
	const { inventoryStructure, inventoryList } = StateUtils.getPricing(
		state,
		id,
	);
	const selectedDate = StateUtils.getSelectedDate(state, id);
	const selectedTourId = StateUtils.getSelectedTourId(state, id);
	const selectedTime = StateUtils.getSelectedTime(state, id);
	const selectionMap = StateUtils.getSelectionMap(state, id);
	const groupSize = StateUtils.getGroupSize(state, id);
	const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
	const profileType = priceProfile.get('type');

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
		selectionMap,
		groupSize,
		inventoryStructure,
		inventoryList,
		profileType,
	};
};

const mapDispatchToProps = dispatch => ({
	onPaxSelectionClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
});

const selectPaxScreenPage = noSSR(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(selectPaxScreen),
	),
);

const DeferredPageComp = loaderUntilDeferred(selectPaxScreenPage, PageLoader);

export default DeferredPageComp;
