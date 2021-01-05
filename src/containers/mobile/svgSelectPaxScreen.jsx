import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import { connect } from 'react-redux';
import { Map } from 'immutable';
import { withRouter } from 'next/router';
import { fetchBreakup } from 'Thunks/breakup';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	PROFILE_TYPE,
} from 'Constants/constants';
import { getPriceProfile } from 'Utils/bookingUtils';
import { getBooking, getHost, getPricing, getProduct } from 'Utils/stateUtils';
import { isServer } from 'Utils/envUtils';
import { setBookingTourId } from 'Actions/booking';
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';
import BottomBar from './bottomBar';
import { strings } from 'Constants/strings';
import { trackEvent } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getBookingFlowRoute,
	getBookingFlowUrl,
	resetBookingFlow,
} from 'Utils/bookingFlowUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import Conditional from 'Components/common/conditional';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';

class SvgSelectPaxScreen extends React.Component {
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
		if (isServer()) {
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
			params: { lang },
			selectedDate,
			onPaxSelectionClose,
			selectedTime,
			booking: { instantCheckout },
		} = this.props;
		if (instantCheckout) {
			Router.back();
		}
		onPaxSelectionClose(id);
		const stage = BOOKING_FLOW_STAGE.SVG_VARIANT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
		});
	};

	sendAnalyticsEvent = () => {
		const { id, booking } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			'Flow Type': BOOKING_FLOW_TYPE.SVG,
		});
	};

	render() {
		const {
			id,
			selectedTourId: selectedVariantId,
			profileType,
			params: { lang },
			selectedTime,
			selectedDate,
			selectionMap,
			groupSize,
			instantCheckout,
			product,
			pricing,
			booking,
			host,
		} = this.props;
		const { name: headerTitle } = product;
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					isFullWidthSlider={instantCheckout}
					isSingleVariantDiscountedFuture={false}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								className='booking-flow-header'
								svgSymbolId='rightArrow'
							>
								<BookingFlowHeader
									title={headerTitle}
									stage={stage}
									pricing={pricing}
									booking={booking}
									host={host}
								/>
							</CustomHeader>
						</>
					</Conditional>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection />
					) : (
						<GroupSelection />
					)}
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedVariantId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					instantCheckout={instantCheckout}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const params = ownProps.router.query;
	const location = getLocationObjectFromRouter(
		ownProps.router.query,
		ownProps.router.pathname,
		ownProps.router.asPath,
	);
	const id = params.id;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { inventoryStructure, inventoryList } = getPricing(state, id);
	const {
		selectedTourId,
		selectedTime,
		selectedDate,
		selectionMap,
		groupSize,
		instantCheckout,
	} = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile.get('type');
	const host = getHost(state);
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
		instantCheckout,
		host,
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

const SelectPaxScreenPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(SvgSelectPaxScreen),
);

export default SelectPaxScreenPage;
