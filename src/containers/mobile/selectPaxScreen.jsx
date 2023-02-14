import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
} from 'Actions/booking';
import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import {
	BOOKING_FLOW_STAGE,
	MWEB_DRAWER_TYPES,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { getPriceProfile, hasCustomerCountChanged } from 'Utils/bookingUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getDiscountedFutureModalStatus,
	getDomainConfig,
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
import SlideUpPopup from 'Components/mobile/slideUpPopup';
import { strings } from 'Constants/strings';
import { trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCurrentBookingStage,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getCheckoutMetadataRequestObject } from 'Utils/checkoutScreenUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import Conditional from 'Components/common/conditional';
import CustomHeader from 'Components/mobile/customHeader';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import colors from 'Static/typography/colors';
import PersonSelection, {
	CorePersonSelection,
} from 'Containers/mobile/personSelection';
import GroupSelection from 'Containers/mobile/groupSelection';
import BottomBar from 'Containers/mobile/bottomBar';
import BookPageBanner from 'Components/common/bookPageBanner';
import { RightArrowSvg } from 'Assets/svg/product';
import { getCustomerCount, validateAllSelections } from 'Utils/validationUtils';
import { ANALYTICS_PROPERTIES } from 'Constants/analytics';

const PaxSelectionWrapper = styled.div`
	${CorePersonSelection} {
		grid-row-gap: 1.6rem;
		.person-profile {
			margin: 0;
			width: 100%;
			padding-bottom: 2rem;
			border-bottom: 1px dashed ${colors.GREY_DS.G6};
		}
		.person-profile:last-child {
			border-bottom: none;
			padding-bottom: 0;
		}
		.action-handle {
			svg:not(.disabled-icon) {
				circle {
					fill: ${colors.PURPS_LEVEL_10};
				}
				line {
					stroke: ${colors.PURPS};
				}
			}
		}
	}
	.total-price-wrapper {
		padding: 1.6rem 0;
	}

	.instructions-banner {
		margin-bottom: 2.4rem;
	}
`;

class selectPaxScreen extends React.PureComponent {
	static propTypes = {
		id: PropTypes.string.isRequired,
		params: PropTypes.object.isRequired,
		location: PropTypes.object.isRequired,
		product: PropTypes.object.isRequired,
		pricing: PropTypes.object.isRequired,
		booking: PropTypes.object.isRequired,
		onFetchBreakup: PropTypes.func.isRequired,
		profileType: PropTypes.string.isRequired,
		inventoryStructure: PropTypes.string.isRequired,
		availabilities: PropTypes.object.isRequired,
		setBookingTour: PropTypes.func.isRequired,
		selectedDate: PropTypes.string,
		selectedTourId: PropTypes.number,
		selectedVariantId: PropTypes.number,
		selectedTime: PropTypes.string,
		selectionMap: PropTypes.any,
		groupSize: PropTypes.number,
		isDiscountedFutureProduct: PropTypes.bool,
		isSingleTourDiscountedFuture: PropTypes.bool,
		host: PropTypes.string,
		discountedFutureModalStatus: PropTypes.bool,
		isCombo: PropTypes.bool,
	};

	componentDidMount() {
		const {
			id,
			booking,
			pricing,
			onFetchBreakup,
			onFetchCheckoutMetadata,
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
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
		if (validateAllSelections({ booking, pricing }))
			onFetchBreakup({ id, booking, pricing });
	}

	componentDidUpdate(prevProps) {
		const { id, booking, pricing, onFetchBreakup } = this.props;
		if (hasCustomerCountChanged(booking, prevProps.booking)) {
			onFetchBreakup({ id, booking, pricing });
		}
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params: { lang, couponCode },
			selectedDate,
			booking: { instantCheckout },
			pricing,
			mbName,
			isOpenDated,
		} = this.props;
		if (instantCheckout) {
			Router.back();
		}
		trackMwebDrawer({
			isOpen: false,
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		const stage = isOpenDated
			? BOOKING_FLOW_STAGE.CHECKOUT
			: BOOKING_FLOW_STAGE.SELECT;
		bookingFlowReplace({
			id,
			lang,
			stage,
			date: selectedDate,
			couponCode,
		});
	};

	sendAnalyticsEvent = () => {
		const { id, booking, inventoryStructure, pricing } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const isMultiTour = !isSingleTourProduct(inventoryStructure);
		const flowType = isMultiTour
			? TOUR_FLOW_TYPE.MULTI_TOUR_FLOW
			: TOUR_FLOW_TYPE.SINGLE_TOUR_FLOW;

		trackMwebDrawer({
			isOpen: true,
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			flowType: getAnalyticsFlowType(pricing),
			tgid: id,
		});

		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': flowType,
		});
	};

	render() {
		const {
			id,
			profileType,
			params: { lang, couponCode },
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
			checkoutMetadata,
			isCombo,
			isOpenDated,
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
			couponCode,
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
			couponCode,
		});
		if (!selectedDate || !selectedTime) {
			return null;
		}

		let paxError = '';
		if (getCustomerCount({ selectionMap, groupSize }) < 1) {
			paxError = strings.CP_VALIDATION_TEXT.SINGULAR;
		}
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const hasPaxSelectionInfo = !!paxSelectionInfo;
		return (
			<PaxSelectionWrapper>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					headerPaddingBottom={hasPaxSelectionInfo ? 1.6 : 2.4}
					showCloseButton={!isOpenDated}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								instantCheckout={instantCheckout}
								className='booking-flow-header'
								icon={<RightArrowSvg />}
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
					<Conditional if={hasPaxSelectionInfo}>
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					</Conditional>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						<PersonSelection isCombo={isCombo} />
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
					drawerType={MWEB_DRAWER_TYPES.PAX_DRAWER}
					deactivateNextButton={
						getCustomerCount({ selectionMap, groupSize }) < 1
					}
					isOpenDated={isOpenDated}
				/>
			</PaxSelectionWrapper>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { id } = ownProps.router.query;
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const { inventoryStructure, availabilities } = getPricing(state, id);
	const selectedDate = getSelectedDate(state, id);
	const selectedTourId = getSelectedTourId(state, id);
	const selectedVariantId = getSelectedVariantId(state, id);
	const selectedTime = getSelectedTime(state, id);
	const selectionMap = getSelectionMap(state, id);
	const groupSize = getGroupSize(state, id);
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;
	const isDiscountedFutureProduct = isDiscountedFutureProductType(state);
	const isSingleTourDiscountedFuture =
		isSingleTourDiscountedFuturefromStateUtils(state);
	const host = getHost(state);
	const discountedFutureModalStatus = getDiscountedFutureModalStatus(state);
	const breakup = getBreakup(state, id);
	const { name } = getDomainConfig(state) ?? {};
	const checkoutMetadata = getCheckoutMetadataById({ state, id });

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
		availabilities,
		profileType,
		isDiscountedFutureProduct,
		isSingleTourDiscountedFuture,
		discountedFutureModalStatus,
		breakup,
		mbName: name,
		checkoutMetadata,
	};
};

const mapDispatchToProps = dispatch => ({
	setBookingTour(id, tourId) {
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

const SelectPaxPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectPaxScreen),
);

export default SelectPaxPage;
