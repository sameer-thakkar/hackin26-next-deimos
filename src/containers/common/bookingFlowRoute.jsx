/* Node Dependencies */
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { connect, useSelector } from 'react-redux';
import Router, { withRouter } from 'next/router';
import { setFingerprintVisitorDetails } from 'Actions/booking';
import { getFingerprintVisitorId } from 'Utils/bookingUtils';
import { isProductionEnvironment } from 'Utils/envUtils';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import { notify } from 'Components/common/notify';
const ComboSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/comboSelectScreen'),
	{
		loading: PageLoader,
	},
);
const OldComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/oldComboSelectScreen'),
	{
		loading: PageLoader,
	},
);
const CheckoutScreenDesktop = dynamic(
	() => import('Containers/desktop/checkoutWrapper'),
	{
		loading: PageLoader,
	},
);
const SvgSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/svgSelectScreen'),
	{
		loading: PageLoader,
	},
);
const SvgTourScreenDesktop = dynamic(
	() => import('Containers/desktop/svgTourScreen'),
	{
		loading: PageLoader,
	},
);
const SeatmapTourScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapTourScreen'),
	{
		loading: PageLoader,
	},
);
const SeatmapCheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapCheckoutScreen'),
	{
		loading: PageLoader,
	},
);
const SvgSelectScreenMobile = dynamic(
	() => import('Containers/mobile/svgSelectScreen'),
	{
		loading: PageLoader,
	},
);
const SvgTourScreenMobile = dynamic(
	() => import('Containers/mobile/svgTourScreen'),
	{
		loading: PageLoader,
	},
);
const SvgSelectPaxScreen = dynamic(
	() => import('Containers/mobile/svgSelectPaxScreen'),
	{
		loading: PageLoader,
	},
);
const SeatmapSelectScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapSelectScreen'),
	{
		loading: PageLoader,
	},
);
const SeatmapTourScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapTourScreen'),
	{
		loading: PageLoader,
	},
);
const CheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/checkoutScreen'),
	{
		loading: PageLoader,
	},
);
const SelectScreenDesktopTreatment = dynamic(
	() => import('Containers/desktop/selectScreenTreatment'),
	{
		loading: PageLoader,
		ssr: false,
	},
);

const SelectScreenDesktop = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		loading: PageLoader,
	},
);

const SelectScreenMobile = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		loading: PageLoader,
	},
);

const SelectTimeScreenMobile = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		loading: PageLoader,
	},
);

const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		loading: PageLoader,
	},
);

const ReservationSelectScreen = dynamic(
	() => import('Containers/common/reservationSelectScreen'),
	{
		loading: PageLoader,
	},
);

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import {
	getHost,
	getProduct,
	getPricing,
	getSandboxID,
	getBooking,
} from 'Utils/stateUtils';
import withCookies from 'HOC/withCookies';
import { isWhitelabel } from 'Utils/hostUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getFlowType as getProductFlowType } from 'Utils/productUtils';
import {
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setBookingDate,
	setBookingSlot,
} from 'Actions/booking';
/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	HSID_DEFAULT_VALUE,
	NORMAL_BOOKING_FLOW,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';

const BookingFlowRouteScreen = ({
	location: { href, query },
	calculatedLocationFromQuery = {},
	errorMessageToShow,
	isCombo,
	comboStep,
	comboSubstep,
	hsid,
	host,
	flowType,
	setFingerprintVisitorDetails,
	booking,
	pricing,
}) => {
	const [bookingFlowMountTime, setBookingFlowMountTime] = useState(0);
	if (errorMessageToShow) {
		notify.show(errorMessageToShow, 'error', 8000);
	}
	const { id, lang } = query;
	const product = useSelector(state => getProduct(state, id) ?? {});

	const isOpenDated = isTourGroupOpenDated(product);

	const stageAsPerUrl = href?.split('/')?.[lang ? 4 : 3] || '';
	const subStageAsPerUrl = href?.split('/')?.[lang ? 5 : 4] || '';
	let finalStage = `${stageAsPerUrl}${
		subStageAsPerUrl ? subStageAsPerUrl : ''
	}`;
	const isDesktop = PlatformUtils.isDesktop();
	const isBroadway = isReservationFlow(product);
	const isWhitelabelHost = isWhitelabel({ host });

	let stageAsPerQuery, subStageAsPerQuery;

	if (calculatedLocationFromQuery) {
		stageAsPerQuery =
			calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
				lang ? 4 : 3
			] || '';
		subStageAsPerQuery =
			calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
				lang ? 5 : 4
			] || '';

		finalStage = `${stageAsPerQuery}${
			subStageAsPerQuery ? subStageAsPerQuery : ''
		}`;
	}

	const isPaxOnSelectPage =
		isWhitelabelHost &&
		flowType === NORMAL_BOOKING_FLOW &&
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.SELECT_SCREEN_PAX,
			hsid,
			true,
		) === VARIANTS.SELECT_PAX_ON_SELECT_SCREEN;

	React.useEffect(() => {
		const { fingerprintVisitorDetails } = booking;
		setBookingFlowMountTime(Date.now());
		// const fetchAndSetFingerprintDetails = async () => {
		// 	const details = await getFingerprintVisitorId();
		// 	setFingerprintVisitorDetails({ id, details });
		// };
		// if (!fingerprintVisitorDetails && isProductionEnvironment()) {
		// 	fetchAndSetFingerprintDetails();
		// }
	}, []);

	React.useEffect(() => {
		if (calculatedLocationFromQuery) {
			const { calculatedRoute, calculatedHref, calculatedPagesRoute } =
				calculatedLocationFromQuery;

			if (stageAsPerQuery && stageAsPerUrl !== stageAsPerQuery) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			} else if (calculatedHref?.includes('/tour')) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			}
		}
	}, [calculatedLocationFromQuery]);

	if (hsid === HSID_DEFAULT_VALUE) return <PageLoader />;

	const getDesktopSelectStage = () => {
		switch (true) {
			case isCombo:
				return <ComboSelectScreenDesktop startingStep={comboStep} />;
			case isBroadway:
				return <ReservationSelectScreen isDesktop />;
			case isPaxOnSelectPage:
				return <SelectScreenDesktopTreatment />;
			default:
				return <SelectScreenDesktop isOpenDated={isOpenDated} />;
		}
	};

	const getMobileSelectStage = () => {
		switch (true) {
			case isCombo:
				return (
					<OldComboSelectScreenMobile
						startingStep={comboStep}
						startingSubstep={comboSubstep}
					/>
				);
			case isBroadway:
				return <ReservationSelectScreen isDesktop={false} />;
			default:
				return (
					<SelectScreenMobile
						isOpenDated={isOpenDated}
						subStage={subStageAsPerUrl}
					/>
				);
		}
	};

	if (calculatedLocationFromQuery?.calculatedHref?.includes('/tour')) {
		return <PageLoader />;
	}

	switch (finalStage) {
		case BOOKING_FLOW_STAGE.SELECT:
			return isDesktop ? getDesktopSelectStage() : getMobileSelectStage();

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.TIME}`:
			return isDesktop ? null : (
				<SelectScreenMobile subStage={subStageAsPerUrl}>
					<SelectTimeScreenMobile />
				</SelectScreenMobile>
			);

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : (
				<SelectScreenMobile subStage={subStageAsPerUrl}>
					<SelectPaxScreenMobile isCombo={isCombo} />
				</SelectScreenMobile>
			);

		case BOOKING_FLOW_STAGE.CHECKOUT:
			return isDesktop ? (
				<CheckoutScreenDesktop />
			) : (
				<CheckoutScreenMobile />
			);

		case `${BOOKING_FLOW_STAGE.CHECKOUT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return (
				<CheckoutScreenMobile>
					<SelectPaxScreenMobile isOpenDated={isOpenDated} />
				</CheckoutScreenMobile>
			);

		case BOOKING_FLOW_STAGE.SVG_SELECT:
			return isDesktop ? (
				<SvgSelectScreenDesktop />
			) : (
				<SvgSelectScreenMobile />
			);

		case BOOKING_FLOW_STAGE.SVG_VARIANT:
			return isDesktop ? (
				<SvgTourScreenDesktop />
			) : (
				<SvgTourScreenMobile />
			);

		case `${BOOKING_FLOW_STAGE.SVG_VARIANT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : (
				<SvgTourScreenMobile>
					<SvgSelectPaxScreen isCombo={isCombo} />
				</SvgTourScreenMobile>
			);

		case BOOKING_FLOW_STAGE.SEATMAP_SELECT:
			return isDesktop ? (
				<SelectScreenDesktop preSelectFirstAvailableTour />
			) : (
				<SeatmapSelectScreenMobile />
			);
		case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
			return isDesktop ? (
				<SeatmapTourScreenDesktop
					bookingFlowMountTime={bookingFlowMountTime}
				/>
			) : (
				<SeatmapTourScreenMobile
					bookingFlowMountTime={bookingFlowMountTime}
				/>
			);

		case BOOKING_FLOW_STAGE.SEATMAP_CHECKOUT:
			return isDesktop ? null : <SeatmapCheckoutScreenMobile />;

		default:
			return <PageLoader />;
	}
};

BookingFlowRouteScreen.propTypes = {
	location: PropTypes.object,
	calculatedLocationFromQuery: PropTypes.object,
	isServer: PropTypes.bool,
	isCombo: PropTypes.bool,
	comboStep: PropTypes.number,
	comboSubstep: PropTypes.string,
	errorMessageToShow: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => {
	const { router } = ownProps;
	const { query: params, pathname, asPath } = router;
	const { id } = params ?? {};
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const hsid = getSandboxID(state);
	const host = getHost(state);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const flowType = getProductFlowType(product);
	const booking = getBooking(state, id);
	return {
		location,
		hsid,
		host,
		flowType,
		booking,
		pricing,
	};
};

const mapDispatchToProps = {
	setFingerprintVisitorDetails,
	setBookingTime,
	setBookingVariantId,
	setBookingTourId,
	setBookingDate,
	setBookingSlot,
};

const BookingFlowRoute = withRouter(
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BookingFlowRouteScreen),
	),
);

export default BookingFlowRoute;
