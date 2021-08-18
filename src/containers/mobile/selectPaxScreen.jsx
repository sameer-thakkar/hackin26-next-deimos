import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import { Map } from 'immutable';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { fetchBreakup } from 'Thunks/breakup';
import {
	BOOKING_FLOW_STAGE,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { getPriceProfile } from 'Utils/bookingUtils';
import {
	getBooking,
	getDiscountedFutureModalStatus,
	getGroupSize,
	getHost,
	getPricing,
	getProduct,
	getSelectedDate,
	getSelectedTime,
	getSelectedTourId,
	getSelectedVariantId,
	getSelectionMap,
	isDiscountedFutureProductType,
	isSingleTourDiscountedFuture as isSingleTourDiscountedFuturefromStateUtils,
} from 'Utils/stateUtils';
import { isServer } from 'Utils/envUtils';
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
	getCurrentBookingStage,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { getCustomerCount } from 'Utils/validationUtils';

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
		setBookingTour: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		selectedTime: PropTypes.string,
		selectionMap: PropTypes.instanceOf(Map),
		groupSize: PropTypes.number,
		isDiscountedFutureProduct: PropTypes.bool,
		isSingleTourDiscountedFuture: PropTypes.bool,
		host: PropTypes.string,
		discountedFutureModalStatus: PropTypes.bool,
	};

	componentDidMount() {
		if (isServer()) {
			return;
		}
		const {
			id,
			booking,
			pricing,
			onFetchBreakup,
			params: { lang },
		} = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
		this.sendAnalyticsEvent();
		onFetchBreakup({ id, booking, pricing });
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params: { lang },
			onPaxSelectionClose,
			selectedDate,
			booking: { instantCheckout },
		} = this.props;
		if (instantCheckout) {
			Router.back();
		}
		onPaxSelectionClose(id);
		const stage = BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
		});
	};

	sendAnalyticsEvent = () => {
		const { id, booking, inventoryStructure } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': isMultiTour
				? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
				: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW,
		});
	};

	render() {
		const {
			id,
			profileType,
			params: { lang },
			selectedDate,
			selectedTourId,
			selectedVariantId,
			selectedTime,
			selectionMap,
			groupSize,
			isDiscountedFutureProduct,
			product,
			pricing,
			booking,
			host,
			location,
			discountedFutureModalStatus,
		} = this.props;
		const { instantCheckout } = booking;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);
		const nextStage = BOOKING_FLOW_STAGE.CHECKOUT;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
			isDiscountedFutures: isDiscountedFutureProduct,
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage: nextStage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
			isDiscountedFutures: isDiscountedFutureProduct,
		});

		if (!selectedDate || !selectedTime) {
			return null;
		}

		let paxError = '';
		if (getCustomerCount({ selectionMap, groupSize }) < 1) {
			paxError = strings.CP_VALIDATION_TEXT.SINGULAR;
		}

		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					isFullWidthSlider={instantCheckout}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								instantCheckout={instantCheckout}
								className='booking-flow-header'
								svgSymbolId='rightArrow'
							>
								<BookingFlowHeader
									title={headerTitle}
									stage={stage}
									pricing={pricing}
									booking={booking}
									host={host}
									product={product}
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
					show={!!selectedTourId && !discountedFutureModalStatus}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					isDiscountedFutureProduct={isDiscountedFutureProduct}
					instantCheckout={instantCheckout}
					error={paxError}
				/>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { inventoryStructure, inventoryList } = getPricing(state, id);
	const selectedDate = getSelectedDate(state, id);
	const selectedTourId = getSelectedTourId(state, id);
	const selectedVariantId = getSelectedVariantId(state, id);
	const selectedTime = getSelectedTime(state, id);
	const selectionMap = getSelectionMap(state, id);
	const groupSize = getGroupSize(state, id);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile.get('type');
	const isDiscountedFutureProduct = isDiscountedFutureProductType(state);
	const isSingleTourDiscountedFuture = isSingleTourDiscountedFuturefromStateUtils(
		state,
	);
	const host = getHost(state);
	const discountedFutureModalStatus = getDiscountedFutureModalStatus(state);
	return {
		id,
		params: ownProps.router.query,
		location: getLocationObjectFromRouter(
			ownProps.router.query,
			ownProps.router.pathname,
			ownProps.router.asPath,
		),
		product,
		pricing,
		booking,
		host,
		selectedDate,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectionMap,
		groupSize,
		inventoryStructure,
		inventoryList,
		profileType,
		isDiscountedFutureProduct,
		isSingleTourDiscountedFuture,
		discountedFutureModalStatus,
	};
};

const mapDispatchToProps = dispatch => ({
	onPaxSelectionClose(id) {
		dispatch(setBookingTourId({ id, tourId: null }));
		dispatch(setBookingVariantId({ id, variantId: null }));
		dispatch(setBookingTime({ id, time: null }));
	},
	setBookingTour(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
});

const SelectPaxPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectPaxScreen),
);

export default SelectPaxPage;
