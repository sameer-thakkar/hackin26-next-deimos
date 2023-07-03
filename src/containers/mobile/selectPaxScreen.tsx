import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

import BottomBar from 'Containers/mobile/bottomBar';
import GroupSelection from 'Containers/mobile/groupSelection';
import PersonSelection, {
	CorePersonSelection,
} from 'Containers/mobile/personSelection';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import {
	LivePriceStripContainer,
	Title,
} from 'Components/common/iconTextStrip';
import LivePriceDisclaimer from 'Components/common/livePriceDisclaimer';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { RightArrowSvg } from 'Assets/svg/product';

import { checkIsMicroband, trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	getCurrentBookingStage,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile, hasCustomerCountChanged } from 'Utils/bookingUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { checkIsLivePricingEnabled } from 'Utils/livePricingUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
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
} from 'Utils/stateUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';
import { getCustomerCount, validateAllSelections } from 'Utils/validationUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { setBookingTourId } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	MWEB_DRAWER_TYPES,
	PAGE_TYPE,
	PROFILE_TYPE,
	TOUR_FLOW_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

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
					fill: ${colors.PURPS_LEVEL[10]};
				}
				line {
					stroke: ${colors.PURPS};
				}
			}
		}
	}
	${LivePriceStripContainer} {
		margin: 0 -2.4rem 2.4rem;
		padding: 1.2rem 2.4rem;
		background-color: ${colors.GREY_DS.G8};
	}
	${Title} {
		color: ${colors.PURPS_DARK};
	}
	.total-price-wrapper {
		padding: 1.6rem 0;
	}

	.instructions-banner {
		margin-bottom: 2.4rem;
	}
`;

type selectPaxScreenProps = {
	id: string;
	params: any;
	location: any;
	product: any;
	pricing: any;
	booking: any;
	breakup: any;
	onFetchBreakup: (...args: any[]) => any;
	profileType: string;
	inventoryStructure: string;
	availabilities: any;
	setBookingTour: (...args: any[]) => any;
	selectedDate?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	selectedTime?: string;
	selectionMap?: any;
	groupSize?: number;
	host?: string;
	isCombo?: boolean;
};

class selectPaxScreen extends React.PureComponent<selectPaxScreenProps> {
	componentDidMount() {
		const {
			id,
			booking,
			pricing,
			onFetchBreakup,
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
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

	componentDidUpdate(prevProps: selectPaxScreenProps) {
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
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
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
			[ANALYTICS_PROPERTIES.MB_NAME]: checkIsMicroband(mbName),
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
			product,
			pricing,
			booking,
			host,
			location,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
			isCombo,
			// @ts-expect-error TS(2339): Property 'isOpenDated' does not exist on type 'Rea... Remove this comment to see the full error message
			isOpenDated,
			breakup,
		} = this.props;
		const { instantCheckout } = booking;
		const { name: headerTitle, livePricingSupported } = product;

		const isLivePricingEnabled = checkIsLivePricingEnabled(
			PAGE_TYPE.CHECKOUT,
			livePricingSupported,
		);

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
								// @ts-expect-error TS(2769): No overload matches this call.
								icon={<RightArrowSvg />}
							>
								<BookingFlowHeader
									// @ts-expect-error TS(2322): Type '{ title: any; stage: any; pricing: any; book... Remove this comment to see the full error message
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
						{/* @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message */}
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					</Conditional>
					<Conditional if={isLivePricingEnabled}>
						<LivePriceDisclaimer breakup={breakup} />
					</Conditional>
					{profileType === PROFILE_TYPE.PER_PERSON ? (
						// @ts-expect-error TS(2769): No overload matches this call.
						<PersonSelection isCombo={isCombo} />
					) : (
						<GroupSelection />
					)}
				</SlideUpPopup>
				<BottomBar
					id={id}
					show={!!selectedTourId}
					nextRoute={nextRoute}
					nextUrl={nextUrl}
					replaceUrl={true}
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

const mapStateToProps = (state: any, ownProps: any) => {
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
	const host = getHost(state);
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
		breakup,
		mbName: name,
		checkoutMetadata,
	};
};

const mapDispatchToProps = (dispatch: any) => ({
	setBookingTour(id: any, tourId: any) {
		// @ts-expect-error TS(2345): Argument of type '{ id: any; tourId: number; }' is... Remove this comment to see the full error message
		dispatch(setBookingTourId({ id, tourId: parseInt(tourId, 10) }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchBreakup({ id, booking, pricing }) {
		dispatch(fetchBreakup({ id, booking, pricing, applyingPromo: false }));
	},
	// @ts-expect-error TS(7031): Binding element 'id' implicitly has an 'any' type.
	onFetchCheckoutMetadata({ id, requestArray }) {
		dispatch(fetchCheckoutMetadata({ id, requestArray }));
	},
});

const SelectPaxPage = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(selectPaxScreen),
);

export default SelectPaxPage;
