/* Node modules */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { browserHistory, withRouter } from 'react-router';
import { fetchBreakup } from 'Thunks/breakup';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import BookingUtils from 'Utils/bookingUtils';

/* Utilities */
import StateUtils from 'Utils/stateUtils';
import EnvUtils from 'Utils/envUtils';

/* Actions */
import { setBookingTourId } from 'Actions/booking';

/* Components */
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import PageLoader from 'Components/core/common/pageLoader';
import loaderUntilDeferred from 'Components/core/common/loaderUntilDeferred';
import noSSR from 'Components/core/common/noSSR';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import Analytics from 'Utils/analytics';
import { getBookingFlowUrl, resetBookingFlow } from 'Utils/bookingFlowUtils';
import UrlUtils from 'Utils/urlUtils';

class svgSelectPaxScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onPaxSelectionClose: PropTypes.func.isRequired,
		fetchBreakup: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTime: PropTypes.string,
		profileType: PropTypes.string.isRequired,
		selectedTourId: PropTypes.number,
		inventoryStructure: PropTypes.string.isRequired,
		inventoryList: PropTypes.object.isRequired,
		setBookingVariant: PropTypes.func.isRequired,
		selectionMap: PropTypes.instanceOf(Map),
		groupSize: PropTypes.number,
	};

	componentDidMount() {
		if (EnvUtils.isServer()) {
			return;
		}
		const { id, booking, pricing, params } = this.props;
		const lang = params && params.lang;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			resetBookingFlow({ id, lang, pricing });
		}
		this.sendAnalyticsEvent();
		this.props.fetchBreakup({ id, booking, pricing });
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params,
			selectedDate,
			onPaxSelectionClose,
			selectedTime,
		} = this.props;
		onPaxSelectionClose(id);
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const prevUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SVG_VARIANT,
			date: selectedDate,
			time: selectedTime,
		});
		browserHistory.replace(prevUrl);
	};

	sendAnalyticsEvent = () => {
		const { id, booking } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		// Analytics Mobile Events # Pax Viewed: VARIANT FLOW
		Analytics.trackEvent({
			eventName: 'Pax Viewed',
			tourGroupId: id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			flowType: BOOKING_FLOW_TYPE.SVG,
		});
	};

	render() {
		const {
			id,
			selectedTourId: selectedVariantId,
			profileType,
			params,
			selectedTime,
			selectedDate,
			selectionMap,
			groupSize,
		} = this.props;
		const langPrefix = params.lang ? `/${params.lang}` : '';
		const nextUrl = getBookingFlowUrl({
			productId: id,
			lang: langPrefix,
			stage: BOOKING_FLOW_STAGE.SVG_CHECKOUT,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
			pax: UrlUtils.getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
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
	const params = ownProps.params;
	const location = ownProps.location;
	const id = params.id;
	const product = StateUtils.getProduct(state, id);
	const pricing = StateUtils.getPricing(state, id);
	const booking = StateUtils.getBooking(state, id);
	const { inventoryStructure, inventoryList } = StateUtils.getPricing(
		state,
		id,
	);
	const {
		selectedTourId,
		selectedTime,
		selectedDate,
		selectionMap,
		groupSize,
	} = booking;
	const priceProfile = BookingUtils.getPriceProfile(pricing, booking);
	const profileType = priceProfile.get('type');

	return {
		id,
		params,
		location,
		product,
		pricing,
		booking,
		selectedTourId,
		selectedTime,
		selectionMap,
		groupSize,
		inventoryStructure,
		inventoryList,
		profileType,
		selectedDate,
	};
};

const mapDispatchToProps = dispatch => ({
	onPaxSelectionClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
	},
	setBookingVariant(id, variantId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(variantId, 10) }));
	},
	fetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
});

const selectPaxScreenPage = noSSR(
	withRouter(
		connect(
			mapStateToProps,
			mapDispatchToProps,
		)(svgSelectPaxScreen),
	),
);
const DeferredPageComp = loaderUntilDeferred(selectPaxScreenPage, PageLoader);
export default DeferredPageComp;
