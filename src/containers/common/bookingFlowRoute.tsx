import { useEffect, useRef, useState } from 'react';
import { connect, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter, withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import { notify } from 'Components/common/notify';

import { useSetUserCustomField } from 'Hooks/useSetUserCustomField';
import { getFingerprintVisitorId, trackEvent } from 'Utils/analytics';
import { useRiskifiedBeacon } from 'Hooks/useRiskifiedBeacon';
import {
	isExternalSeatmapProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import {
	isDVTBookingFlow,
	validateMobileBookingFlow,
} from 'Utils/bookingUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import { read, write } from 'Utils/sessionStoreUtil';
import {
	getBooking,
	getCalendarInventories,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
	getSeatMapExperimentBucket,
	getSelectedDate,
	getSelectPageExperimentFlow,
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
	BOOKING_FLOW_TYPE,
	HSID_DEFAULT_VALUE,
	QUERY_PARAM,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const BroadwaySelectScreen = dynamic(
	() =>
		import(
			/* webpackChunkName: "BroadwaySelectScreen" */ 'Containers/common/broadwaySelectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ExternalSeatmap = dynamic(
	() =>
		import(
			/* webpackChunkName: "ExternalSeatmap" */ 'Containers/common/externalSeatmap'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ComboSelectScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "ComboSelectScreenDesktop" */ 'Containers/desktop/comboSelectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const OldComboSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "OldComboSelectScreenMobile" */ 'Containers/mobile/oldComboSelectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CheckoutScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "CheckoutScreenDesktop" */ 'Containers/desktop/checkoutWrapper'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgTourScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "SvgTourScreenDesktop" */ 'Containers/desktop/svgTourScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapTourScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "SeatmapTourScreenDesktop" */ 'Containers/desktop/seatmapTourScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapCheckoutScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SeatmapCheckoutScreenMobile" */ 'Containers/mobile/seatmapCheckoutScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SvgSelectScreenMobile" */ 'Containers/mobile/svgSelectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgTourScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SvgTourScreenMobile" */ 'Containers/mobile/svgTourScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgSelectPaxScreen = dynamic(
	() =>
		import(
			/* webpackChunkName: "SvgSelectPaxScreen" */ 'Containers/mobile/svgSelectPaxScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapTourScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SeatmapTourScreenMobile" */ 'Containers/mobile/seatmapTourScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CheckoutScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "CheckoutScreenMobile" */ 'Containers/mobile/checkoutScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "SelectScreenDesktop" */ 'Containers/desktop/selectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SelectScreenMobile" */ 'Containers/mobile/selectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectTimeScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SelectTimeScreenMobile" */ 'Containers/mobile/selectTimeScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectPaxScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SelectPaxScreenMobile" */ 'Containers/mobile/selectPaxScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ReservationDetailsPage = dynamic(
	() =>
		import(
			/* webpackChunkName: "ReservationDetailsPage" */ 'Containers/mobile/reservationDetailsPage'
		),
);

const ComboUpsellScreen = dynamic(
	() =>
		import(
			/* webpackChunkName: "ComboUpsellScreen" */ 'Components/mobile/comboUpsell'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const PrivateAirportTransfersSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "PrivateAirportTransfersSelectScreenMobile" */ 'Containers/mobile/privateAirportTransfers/selectScreenMobile'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const PrivateAirportTransfersSelectScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "PrivateAirportTransfersSelectScreenDesktop" */ 'Containers/desktop/privateAirportTransfers/selectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SharedAirportTransferSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "SharedAirportTransferSelectScreenMobile" */ 'Containers/mobile/sharedAirportTransfers/selectScreenMobile'
		).then(m => m.SharedAirportTransferSelectScreenMobile),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SharedAirportTransferSelectScreenDesktop = dynamic(
	() =>
		import(
			/* webpackChunkName: "SharedAirportTransferSelectScreenDesktop" */ 'Containers/desktop/sharedAirportTransfers/selectScreenDesktop'
		).then(m => m.SharedAirportTransferSelectScreenDesktop),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const HopOnHopOffSelectScreen = dynamic(
	() =>
		import(
			/* webpackChunkName: "HopOnHopOffSelectScreen" */ 'Containers/desktop/hopOnHopOff/selectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const HopOnHopOffSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "HopOnHopOffSelectScreenMobile" */ 'Containers/mobile/hopOnHopOff/selectScreen'
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const MobileSelectScreenWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: "MobileSelectScreenWrapper" */ 'Containers/mobile/mobileSelectScreen'
		).then(({ MobileSelectScreenWrapper }) => MobileSelectScreenWrapper),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const HOHOSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: "HOHOSelectScreenMobile" */ 'Containers/mobile/hohoSelectPaxScreen'
		).then(({ HOHOSelectScreenMobile }) => HOHOSelectScreenMobile),
	{
		loading: () => <BrandLoader isLoading />,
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
	product?: any;
	setFingerprintVisitorDetails?: any;
	booking?: any;
	pricing?: any;
	showFilters?: boolean | null;
	priorityFilterType?: string;
	showCartPage: boolean;
	tourMinInventoryData?: any;
	hsid?: string;
};

const BookingFlowRouteScreen = ({
	location: { href, query },
	calculatedLocationFromQuery = {},
	errorMessageToShow,
	isCombo,
	comboStep,
	comboSubstep,
	booking,
	setFingerprintVisitorDetails,
	showFilters,
	priorityFilterType,
	showCartPage,
	tourMinInventoryData,
	hsid,
}: BookingFlowRouteScreenProps) => {
	const router = useRouter();
	const [bookingFlowMountTime, setBookingFlowMountTime] = useState(0);
	const [isUserFieldsRevampExperiment, setIsUserFieldsRevampExperiment] =
		useState(false);

	if (errorMessageToShow) {
		notify.show({
			text: errorMessageToShow,
			type: 'error',
			timeout: 8000,
		});
	}
	const { id, lang } = query;
	const product = useSelector(state => getProduct(state, id) ?? {});
	const isSelectPageExperimentalFlow = useSelector(state =>
		getSelectPageExperimentFlow(state, id),
	);

	const isOpenDated = isTourGroupOpenDated(product);
	const showSelectPageDwebExperiment = isSelectPageExperimentalFlow?.desktop;
	const showSelectPageMwebExperiment = isSelectPageExperimentalFlow?.mweb;

	const isPrivateAirportTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	const isSharedAirportTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.SHARED_AIRPORT_TRANSFER;

	const isPointToPointTransfer =
		product?.flowType === BOOKING_FLOW_TYPE.POINT_TO_POINT_TRANSPORT;

	const stageAsPerUrl = href?.split('/')?.[lang ? 4 : 3] || '';
	const subStageAsPerUrl = href?.split('/')?.[lang ? 5 : 4] || '';
	let finalStage = `${stageAsPerUrl}${
		subStageAsPerUrl ? subStageAsPerUrl : ''
	}`;
	const isDesktop = PlatformUtils.isDesktop();
	const isBroadway = isReservationFlow(product);

	const isHOHOPaxSelection = useRef(
		query[QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX] === 'true',
	);

	const { pricing, selectedDate, vfsState } = useSelector(state => {
		return {
			pricing: getPricing(state, id) ?? {},
			selectedDate: getSelectedDate(state, id),
			vfsState: getSeatMapExperimentBucket(state),
		};
	});

	useEffect(() => {
		if (
			!read(QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX) &&
			isHOHOPaxSelection.current
		) {
			write(QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX, 'true');
		}

		if (
			read(QUERY_PARAM.HOHO_MWEB_FULL_SCREEN_PAX) === 'true' &&
			!isHOHOPaxSelection.current
		) {
			isHOHOPaxSelection.current = true;
		}
	}, [isHOHOPaxSelection]);

	useSetUserCustomField({ id });

	// REMOVE THIS AFTER FULL ROLLOUT IS STABLE
	useEffect(() => {
		if (String(id) === '3023' && typeof vfsState === 'string') {
			trackEvent({
				eventName: 'Experiment Viewed',
				'Experiment Name': 'view_from_seat',
				'Experiment Variant': vfsState,
			});
		}
	}, [vfsState, id]);

	useEffect(() => {
		if (
			!router?.asPath?.includes('/checkout') ||
			isCombo ||
			String(id) === '3023'
		)
			return;

		if (isDesktop || !hsid || hsid === HSID_DEFAULT_VALUE) return;

		const isUserFieldsRevampExperiment =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.USER_FIELDS_REVAMP,
				hsid,
			) === VARIANTS.TREATMENT;
		setIsUserFieldsRevampExperiment(isUserFieldsRevampExperiment);
	}, [hsid]);

	const checkRoute =
		!showSelectPageMwebExperiment && !isDVTBookingFlow(product)
			? true
			: !href.includes('select');

	const getStagesAsPerQuery = () => {
		if (!calculatedLocationFromQuery || !checkRoute) return {};
		const stage =
			calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
				lang ? 4 : 3
			] || '';
		const subStage =
			calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
				lang ? 5 : 4
			] || '';
		return {
			stage,
			subStage,
			finalStage: `${stage}${subStage ? subStage : ''}`,
		};
	};

	useEffect(() => {
		const { fingerprintVisitorDetails } = booking;
		setBookingFlowMountTime(Date.now());
		const fetchAndSetFingerprintDetails = async () => {
			const details = await getFingerprintVisitorId();
			setFingerprintVisitorDetails({ id, details });
		};
		if (!fingerprintVisitorDetails) {
			fetchAndSetFingerprintDetails();
		}
	}, []);

	// Load Riskified beacon on payment pages (checkout/retry-payment)
	useRiskifiedBeacon();

	useEffect(() => {
		let { stage } = getStagesAsPerQuery();
		if (!checkRoute) {
			const {
				calculatedLocationFromQuery: calculatedLocationFromQueryClient,
			} = validateMobileBookingFlow({
				pricing,
				booking,
				id,
				defaultSelectedDate: selectedDate,
				location: window.location as any,
				lang,
				deviceType: 'MOBILE',
				product,
				tourMinInventoryData,
			});

			calculatedLocationFromQuery = calculatedLocationFromQueryClient;

			stage =
				calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
					lang ? 4 : 3
				] || '';
		} else if (calculatedLocationFromQuery) {
			const { calculatedRoute, calculatedHref, calculatedPagesRoute } =
				calculatedLocationFromQuery;

			if (
				isExternalSeatmapProduct(product) &&
				!booking?.seatMapInfo?.length &&
				calculatedRoute.includes(BOOKING_FLOW_STAGE.CHECKOUT)
			) {
				{
					const updatedRoute = calculatedRoute.replace(
						BOOKING_FLOW_STAGE.CHECKOUT,
						BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT,
					);

					router.replace(calculatedPagesRoute, updatedRoute);
				}
			} else if (stage && stageAsPerUrl !== stage) {
				router.replace(calculatedPagesRoute, calculatedRoute);
			} else if (calculatedHref?.includes('/tour')) {
				router.replace(calculatedPagesRoute, calculatedRoute);
			}
		}
	}, [calculatedLocationFromQuery]);

	const getDesktopSelectStage = () => {
		switch (true) {
			case isCombo:
				return <ComboSelectScreenDesktop />;
			case isBroadway:
				return <BroadwaySelectScreen isDesktop={true} />;
			case isSharedAirportTransfer || isPointToPointTransfer:
				return <SharedAirportTransferSelectScreenDesktop />;
			case isPrivateAirportTransfer:
				return <PrivateAirportTransfersSelectScreenDesktop />;
			case showSelectPageDwebExperiment:
				return <HopOnHopOffSelectScreen />;
			default:
				return (
					<SelectScreenDesktop
						isOpenDated={isOpenDated}
						showFilters={showFilters}
						priorityFilterType={priorityFilterType}
					/>
				);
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
				return <BroadwaySelectScreen isDesktop={false} />;
			case isSharedAirportTransfer || isPointToPointTransfer:
				return (
					<SharedAirportTransferSelectScreenMobile
						subStage={subStageAsPerUrl}
					/>
				);
			case isPrivateAirportTransfer:
				return <PrivateAirportTransfersSelectScreenMobile />;
			case showSelectPageMwebExperiment:
				return (
					<HopOnHopOffSelectScreenMobile
						showCartPage={showCartPage}
					/>
				);
			default:
				return (
					<SelectScreenMobile
						isOpenDated={isOpenDated}
						subStage={subStageAsPerUrl}
						showFilters={showFilters}
						priorityFilterType={priorityFilterType}
					/>
				);
		}
	};

	const getMobileSelectPaxStage = () => {
		if (isHOHOPaxSelection.current) {
			return <HOHOSelectScreenMobile />;
		}

		if (isSharedAirportTransfer || isPointToPointTransfer)
			return (
				<SharedAirportTransferSelectScreenMobile
					subStage={subStageAsPerUrl}
				>
					{/* @ts-expect-error */}
					<SelectPaxScreenMobile isCombo={isCombo} />
				</SharedAirportTransferSelectScreenMobile>
			);
		if (showSelectPageMwebExperiment)
			return (
				<HopOnHopOffSelectScreenMobile showCartPage={showCartPage} />
			);

		return (
			<SelectScreenMobile
				isOpenDated={isOpenDated}
				subStage={subStageAsPerUrl}
				showFilters={showFilters}
				priorityFilterType={priorityFilterType}
				showCartPage={showCartPage}
			/>
		);
	};

	if (calculatedLocationFromQuery?.calculatedHref?.includes('/tour')) {
		return <BrandLoader isLoading />;
	}

	switch (finalStage) {
		case BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT:
			return <ExternalSeatmap isMobile={!isDesktop} />;

		case BOOKING_FLOW_STAGE.SELECT:
		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.VARIANT}`:
			if (isDesktop) return getDesktopSelectStage();
			return getMobileSelectStage();

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.RESERVATION_DETAILS}`:
			return <ReservationDetailsPage isDesktop={isDesktop} />;

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.TIME}`: {
			if (isDesktop) return null;
			if (isSharedAirportTransfer || isPointToPointTransfer)
				return (
					<SharedAirportTransferSelectScreenMobile
						subStage={subStageAsPerUrl}
					>
						<SelectTimeScreenMobile />
					</SharedAirportTransferSelectScreenMobile>
				);
			if (showSelectPageMwebExperiment)
				return (
					<HopOnHopOffSelectScreenMobile
						showCartPage={showCartPage}
					/>
				);

			return (
				<SelectScreenMobile
					subStage={subStageAsPerUrl}
					showFilters={showFilters}
					priorityFilterType={priorityFilterType}
				/>
			);
		}

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : getMobileSelectPaxStage();

		case BOOKING_FLOW_STAGE.CHECKOUT:
			return isDesktop ? (
				<CheckoutScreenDesktop isUserFieldsRevampExperiment={true} />
			) : (
				<CheckoutScreenMobile
					isUserFieldsRevampExperiment={isUserFieldsRevampExperiment}
				/>
			);

		case `${BOOKING_FLOW_STAGE.CHECKOUT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? (
				<CheckoutScreenDesktop isUserFieldsRevampExperiment={true} />
			) : (
				<CheckoutScreenMobile
					isUserFieldsRevampExperiment={isUserFieldsRevampExperiment}
				>
					{/* @ts-expect-error */}
					<SelectPaxScreenMobile isOpenDated={isOpenDated} />
				</CheckoutScreenMobile>
			);

		case BOOKING_FLOW_STAGE.SVG_SELECT:
			return isDesktop ? (
				<SvgTourScreenDesktop />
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
			return <BrandLoader isLoading />;
	}
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { router } = ownProps;
	const { query: params, pathname, asPath } = router;
	const { id } = params ?? {};
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	const hsid = getSandboxID(state);
	const product = getProduct(state, id);
	const pricing = getPricing(state, id);
	const booking = getBooking(state, id);
	const host = getHost(state);
	const tourMinInventoryData = getCalendarInventories(state, id);
	return {
		location,
		hsid,
		booking,
		pricing,
		product,
		host,
		tourMinInventoryData,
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
