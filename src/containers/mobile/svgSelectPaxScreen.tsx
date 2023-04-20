import React from 'react';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import BookingFlowHeader from 'Components/mobile/bookingFlowHeader';
import CustomHeader from 'Components/mobile/customHeader';
import SlideUpPopup from 'Components/mobile/slideUpPopup';

import { RightArrowSvg } from 'Assets/svg/product';

import { trackEvent, trackMwebDrawer } from 'Utils/analytics';
import {
	bookingFlowReplace,
	getAnalyticsFlowType,
	getBookingFlowRoute,
	getBookingFlowUrl,
	getCheckoutMetadataRequestObject,
	resetBookingFlow,
} from 'Utils/bookingFlowUtils';
import { getPriceProfile, hasCustomerCountChanged } from 'Utils/bookingUtils';
import { getPaxSelectionDataByTourId } from 'Utils/checkoutMetadata';
import { isServer } from 'Utils/envUtils';
import {
	getBooking,
	getBreakup,
	getCheckoutMetadataById,
	getDomainConfig,
	getHost,
	getPricing,
	getProduct,
} from 'Utils/stateUtils';
import {
	getLocationObjectFromRouter,
	getSanitizedPaxQuery,
} from 'Utils/urlUtils';

import { fetchBreakup } from 'Thunks/breakup';
import { fetchCheckoutMetadata } from 'Thunks/checkoutMetadata';
import { setBookingTourId } from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	MWEB_DRAWER_TYPES,
	PROFILE_TYPE,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import BottomBar from './bottomBar';
import GroupSelection from './groupSelection';
import PersonSelection from './personSelection';

const SVGSelectPaxScreenContainer = styled.div`
	.slideup-popup-content-wrapper {
		border-radius: 2rem 2rem 0 0;
	}

	.select-screen-popup-header {
		padding: 2.4rem 2.4rem 2.2rem;
		flex-direction: row-reverse;
		justify-content: space-between;

		.popup-header-text {
			flex-grow: unset;
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}

		svg {
			width: 1.6rem;
			height: 1.6rem;
		}
	}

	.mobile-person-selection {
		.person-profile {
			margin: 1rem 0 0.6rem;
			width: 100%;
		}

		.total-price-wrapper {
			margin-top: 0;
			border-top: none;
			padding: 1rem 0 1.6rem;
			display: flex;
			align-items: center;

			.price-label {
				font-size: 1.8rem;
				line-height: 2.4rem;
			}
		}
	}

	.instructions-banner {
		margin: 0 0 1.4rem;
	}
	.person-profile:last-child {
		border-bottom: none;
		padding-bottom: 0;
	}
`;

type SvgSelectPaxScreenProps = {
	id?: string;
	params?: any;
	location?: any;
	product?: any;
	pricing?: any;
	booking?: any;
	onFetchBreakup?: (...args: any[]) => any;
	selectedDate?: string;
	selectedTime?: string;
	profileType?: string;
	selectedTourId?: number;
	selectedVariantId?: number;
	inventoryStructure: string;
	availabilities: any;
	setBookingTour: (...args: any[]) => any;
	groupSize?: number;
};

class SvgSelectPaxScreen extends React.Component<SvgSelectPaxScreenProps> {
	componentDidMount() {
		if (isServer()) {
			return;
		}
		const {
			id,
			booking,
			pricing,
			params,
			onFetchBreakup,
			// @ts-expect-error TS(2339): Property 'onFetchCheckoutMetadata' does not exist ... Remove this comment to see the full error message
			onFetchCheckoutMetadata,
		} = this.props;
		const lang = params && params.lang;
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			resetBookingFlow({ id, lang, pricing });
		}
		this.sendAnalyticsEvent();
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchBreakup({ id, booking, pricing });
		const checkoutMetadataRequestObject = getCheckoutMetadataRequestObject({
			booking,
			pricing,
		});
		onFetchCheckoutMetadata({ ...checkoutMetadataRequestObject });
	}

	componentDidUpdate(prevProps: SvgSelectPaxScreenProps) {
		const { id, booking, pricing, onFetchBreakup } = this.props;

		if (hasCustomerCountChanged(booking, prevProps.booking)) {
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onFetchBreakup({ id, booking, pricing });
		}
	}

	onPaxSelectionClose = () => {
		const {
			id,
			params: { lang },
			selectedDate,
			selectedTime,
			booking: { instantCheckout },
			pricing,
			// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
			mbName,
		} = this.props;
		trackMwebDrawer({
			isOpen: false,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});
		if (instantCheckout) {
			Router.back();
		}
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
		// @ts-expect-error TS(2339): Property 'mbName' does not exist on type 'Readonly... Remove this comment to see the full error message
		const { id, booking, pricing, mbName } = this.props;
		const { selectedDate, selectedTime, selectedTourId } = booking;

		trackMwebDrawer({
			isOpen: true,
			// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
			flowType: getAnalyticsFlowType(pricing),
			tgid: Number(id),
			type: MWEB_DRAWER_TYPES.PAX_DRAWER,
			[ANALYTICS_PROPERTIES.MB_NAME]:
				mbName === 'Headout' ? null : mbName,
		});

		trackEvent({
			eventName: 'Pax Viewed',
			'Tour Group ID': id,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			'Flow Type': BOOKING_FLOW_TYPE.SVG,
		});
	};

	render() {
		const {
			id,
			selectedTourId,
			selectedVariantId,
			profileType,
			params: { lang },
			selectedTime,
			selectedDate,
			// @ts-expect-error TS(2339): Property 'selectionMap' does not exist on type 'Re... Remove this comment to see the full error message
			selectionMap,
			groupSize,
			// @ts-expect-error TS(2339): Property 'instantCheckout' does not exist on type ... Remove this comment to see the full error message
			instantCheckout,
			product,
			pricing,
			booking,
			// @ts-expect-error TS(2339): Property 'host' does not exist on type 'Readonly<S... Remove this comment to see the full error message
			host,
			// @ts-expect-error TS(2339): Property 'isCombo' does not exist on type 'Readonl... Remove this comment to see the full error message
			isCombo,
			// @ts-expect-error TS(2339): Property 'checkoutMetadata' does not exist on type... Remove this comment to see the full error message
			checkoutMetadata,
		} = this.props;
		const { name: headerTitle } = product;
		const stage = BOOKING_FLOW_STAGE.CHECKOUT;
		const nextRoute = getBookingFlowRoute({
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		const nextUrl = getBookingFlowUrl({
			id,
			lang,
			stage,
			date: selectedDate,
			time: selectedTime,
			tourId: selectedTourId,
			variantId: selectedVariantId,
			pax: getSanitizedPaxQuery({ selectionMap, groupSize }),
		});
		const paxSelectionInfo = getPaxSelectionDataByTourId({
			checkoutMetadata,
			tourId: selectedTourId,
		});
		const hasPaxSelectionInfo = !!paxSelectionInfo;

		return (
			<SVGSelectPaxScreenContainer className='p-lr-20 p-b-20'>
				<SlideUpPopup
					visible={true}
					heading={strings.CP_SELECT_NUMBER_OF_TIX}
					onClose={this.onPaxSelectionClose}
					isFullWidthSlider={instantCheckout}
					headerPaddingBottom={hasPaxSelectionInfo ? 1.6 : 2.4}
				>
					<Conditional if={instantCheckout}>
						<>
							<CustomHeader
								onSVGClick={this.onPaxSelectionClose}
								className='booking-flow-header'
								// @ts-expect-error TS(2769): No overload matches this call.
								icon={<RightArrowSvg />}
							>
								<BookingFlowHeader
									// @ts-expect-error TS(2322): Type '{ title: any; stage: string; pricing: any; b... Remove this comment to see the full error message
									title={headerTitle}
									stage={stage}
									pricing={pricing}
									booking={booking}
									host={host}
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
					drawerType={MWEB_DRAWER_TYPES.SEATS_DRAWER}
				/>
			</SVGSelectPaxScreenContainer>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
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
	const { inventoryStructure, availabilities } = getPricing(state, id);
	const {
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectedDate,
		selectionMap,
		groupSize,
		instantCheckout,
	} = booking;
	const priceProfile = getPriceProfile(pricing, booking);
	const profileType = priceProfile?.priceProfileType;
	const host = getHost(state);
	const breakup = getBreakup(state, id);
	const { name } = getDomainConfig(state);
	const checkoutMetadata = getCheckoutMetadataById({ state, id });

	return {
		id,
		params,
		location,
		product,
		pricing,
		booking,
		selectedTourId,
		selectedVariantId,
		selectedTime,
		selectionMap,
		groupSize,
		inventoryStructure,
		availabilities,
		profileType,
		selectedDate,
		instantCheckout,
		host,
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
	connect(mapStateToProps, mapDispatchToProps)(SvgSelectPaxScreen),
);

export default SelectPaxPage;
