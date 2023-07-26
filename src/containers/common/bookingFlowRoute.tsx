import React, { useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';

import { isTourGroupOpenDated } from 'Utils/bookingFlowUtils';
import { getFingerprintVisitorId } from 'Utils/bookingUtils';
import { isProductionEnvironment } from 'Utils/envUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { isWhitelabel } from 'Utils/hostUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getFlowType as getProductFlowType } from 'Utils/productUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import {
	getBooking,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import {
	setBookingDate,
	setBookingSlot,
	setBookingTime,
	setBookingTourId,
	setBookingVariantId,
	setFingerprintVisitorDetails,
} from 'Actions/booking';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	NORMAL_BOOKING_FLOW,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const ComboSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/comboSelectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const OldComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/oldComboSelectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const CheckoutScreenDesktop = dynamic(
	() => import('Containers/desktop/checkoutWrapper'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SvgSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/svgSelectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SvgTourScreenDesktop = dynamic(
	() => import('Containers/desktop/svgTourScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SeatmapTourScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapTourScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SeatmapCheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapCheckoutScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SvgSelectScreenMobile = dynamic(
	() => import('Containers/mobile/svgSelectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SvgTourScreenMobile = dynamic(
	() => import('Containers/mobile/svgTourScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SvgSelectPaxScreen = dynamic(
	() => import('Containers/mobile/svgSelectPaxScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SeatmapTourScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapTourScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const CheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/checkoutScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);
const SelectScreenDesktopTreatment = dynamic(
	() => import('Containers/desktop/selectScreenTreatment'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
		ssr: false,
	},
);

const SelectScreenDesktop = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const SelectScreenMobile = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const SelectTimeScreenMobile = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const ReservationSelectScreen = dynamic(
	() => import('Containers/common/reservationSelectScreen'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

const ComboUpsellScreen = dynamic(
	() => import('Components/mobile/comboUpsell'),
	{
		// @ts-expect-error TS(2322): Type '({ className, textToDisplay }: Props) => JSX... Remove this comment to see the full error message
		loading: PageLoader,
	},
);

type BookingFlowRouteScreenProps = {
	location?: any;
	calculatedLocationFromQuery?: any;
	isServer?: boolean;
	isCombo?: boolean;
	comboStep?: number;
	comboSubstep?: string;
	errorMessageToShow?: string;
	hsid?: any;
	host?: any;
	flowType?: any;
	setFingerprintVisitorDetails?: any;
	booking?: any;
	pricing?: any;
};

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
	booking,
	setFingerprintVisitorDetails,
}: BookingFlowRouteScreenProps) => {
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

	// @ts-expect-error TS(7034): Variable 'stageAsPerQuery' implicitly has type 'an... Remove this comment to see the full error message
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
		const fetchAndSetFingerprintDetails = async () => {
			const details = await getFingerprintVisitorId();
			setFingerprintVisitorDetails({ id, details });
		};
		if (!fingerprintVisitorDetails && isProductionEnvironment()) {
			fetchAndSetFingerprintDetails();
		}
	}, []);

	React.useEffect(() => {
		if (calculatedLocationFromQuery) {
			const { calculatedRoute, calculatedHref, calculatedPagesRoute } =
				calculatedLocationFromQuery;

			// @ts-expect-error TS(7005): Variable 'stageAsPerQuery' implicitly has an 'any'... Remove this comment to see the full error message
			if (stageAsPerQuery && stageAsPerUrl !== stageAsPerQuery) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			} else if (calculatedHref?.includes('/tour')) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			}
		}
	}, [calculatedLocationFromQuery]);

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
					{/* @ts-expect-error */}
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
					{/* @ts-expect-error */}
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
				<SeatmapTourScreenDesktop
					bookingFlowMountTime={bookingFlowMountTime}
				/>
			) : (
				<SeatmapTourScreenMobile
					bookingFlowMountTime={bookingFlowMountTime}
				/>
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

		case BOOKING_FLOW_STAGE.COMBO_UPSELL:
			return isDesktop ? null : <ComboUpsellScreen />;

		default:
			return <PageLoader />;
	}
};

const mapStateToProps = (state: any, ownProps: any) => {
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
	// @ts-expect-error TS(2345): Argument of type 'typeof (Anonymous class)' is not... Remove this comment to see the full error message
	withCookies(
		connect(mapStateToProps, mapDispatchToProps)(BookingFlowRouteScreen),
	),
);

export default BookingFlowRoute;
