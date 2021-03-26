import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router from 'next/router';
import { fromJS, Map } from 'immutable';
import { withRouter } from 'next/router';
import { setBookingTime, setBookingTourId } from 'Actions/booking';
import { fetchBreakup } from 'Thunks/breakup';
import {
	BOOKING_FLOW_STAGE,
	PROFILE_TYPE,
	VARIANT_FLOW_TYPE,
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
	getSelectionMap,
	isDiscountedFutureProductType,
	isSingleVariantDiscountedFuture as isSingleVariantDiscountedFuturefromStateUtils,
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
	isSingleVariantProduct,
} from 'Utils/bookingFlowUtils';
import Conditional from 'Components/common/conditional';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import CancellationInsuranceSection from 'Components/common/cancellationInsuranceSection';
import { getCancellationInsuranceIdsMap, getCancellationInsuranceTours } from 'Utils/variantUtils';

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
		isDiscountedFutureProduct: PropTypes.bool,
		isSingleVariantDiscountedFuture: PropTypes.bool,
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
		const { tourMap } = pricing;
		const {
			selectedDate,
			selectedTime,
			selectedTourId,
			id: bookingId,
		} = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			const stage = BOOKING_FLOW_STAGE.SELECT;
			bookingFlowReplace({
				id,
				lang,
				stage,
			});
		}
		this.sendAnalyticsEvent();
		onFetchBreakup({ id: bookingId, booking, pricing });
		const { cancellationInsuranceTourId, originalTourId } = getCancellationInsuranceIdsMap(
			tourMap,
			selectedTourId,
		);
		if( cancellationInsuranceTourId && originalTourId) {
			let modifiedBooking = fromJS({ ...booking.toJS() });
			modifiedBooking = modifiedBooking.set(
				'selectedTourId',
				String(selectedTourId) === String(originalTourId) ? cancellationInsuranceTourId : originalTourId,
			);
			onFetchBreakup({ id, booking: modifiedBooking, pricing });
		}
	}

	componentDidUpdate(prevProps) {
		const {booking, onFetchBreakup, pricing} = this.props;
		const { selectionMap, groupSize, id, selectedTourId } = booking;
		const { booking: prevBooking } = prevProps;
		if (
			selectionMap !== prevBooking.get('selectionMap') ||
			groupSize !== prevBooking.get('groupSize')
		) {
			const {tourMap} = pricing;
			const { cancellationInsuranceTourId, originalTourId } = getCancellationInsuranceIdsMap(
				tourMap,
				selectedTourId,
			);
			if( cancellationInsuranceTourId && originalTourId) {
				let modifiedBooking = fromJS({ ...booking.toJS() });
				modifiedBooking = modifiedBooking.set(
					'selectedTourId',
					cancellationInsuranceTourId,
				);
				onFetchBreakup({ id, booking: modifiedBooking, pricing });
			}
		}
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
		const isMultiVariant = !isSingleVariantProduct(inventoryStructure);
		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			variantId: selectedTourId,
			'Flow Type': isMultiVariant
				? VARIANT_FLOW_TYPE.MULTI_VARIANT_FLOW
				: VARIANT_FLOW_TYPE.SINGLE_VARIANT_FLOW,
		});
	};

	render() {
		const {
			id,
			profileType,
			params: { lang },
			selectedDate,
			selectedTourId: selectedVariantId,
			selectedTime,
			selectionMap,
			groupSize,
			isDiscountedFutureProduct,
			isSingleVariantDiscountedFuture,
			product,
			pricing,
			booking,
			host,
			location,
			discountedFutureModalStatus,
		} = this.props;
		const { instantCheckout } = booking;
		const {tourMap} = pricing;
		const { name: headerTitle } = product;
		const stage = getCurrentBookingStage(location);
		const nextStage = BOOKING_FLOW_STAGE.CHECKOUT;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage: nextStage,
			date: selectedDate,
			time: selectedTime,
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
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
			isDiscountedFutures: isDiscountedFutureProduct,
		});
		if (!selectedDate || !selectedTime) {
			return null;
		}
		const cancellationInsuranceTours = getCancellationInsuranceTours(tourMap);
		return (
			<div className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					isFullWidthSlider={
						isSingleVariantDiscountedFuture || instantCheckout
					}
					isSingleVariantDiscountedFuture={
						isSingleVariantDiscountedFuture
					}
				>
					<Conditional
						if={isSingleVariantDiscountedFuture || instantCheckout}
					>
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
								/>
							</CustomHeader>
						</>
					</Conditional>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection />
					) : (
						<GroupSelection />
					)}
					<Conditional if={cancellationInsuranceTours && cancellationInsuranceTours.length > 0}>
						<CancellationInsuranceSection id={id} isMobile />
					</Conditional>
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedVariantId && !discountedFutureModalStatus}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
					isDiscountedFutureProduct={isDiscountedFutureProduct}
					instantCheckout={instantCheckout}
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
	const selectedTime = getSelectedTime(state, id);
	const selectionMap = getSelectionMap(state, id);
	const groupSize = getGroupSize(state, id);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile.get('type');
	const isDiscountedFutureProduct = isDiscountedFutureProductType(state);
	const isSingleVariantDiscountedFuture = isSingleVariantDiscountedFuturefromStateUtils(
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
		selectedTime,
		selectionMap,
		groupSize,
		inventoryStructure,
		inventoryList,
		profileType,
		isDiscountedFutureProduct,
		isSingleVariantDiscountedFuture,
		discountedFutureModalStatus,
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

const SelectPaxScreenPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectPaxScreen),
);

export default SelectPaxScreenPage;
