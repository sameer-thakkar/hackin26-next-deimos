import { useEffect, useMemo, useRef, useState } from 'react';
import { connect, useDispatch, useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Router, { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import { RivePageLoader } from 'Components/common/rivePageLoader';

import {
	shouldTriggerScarcityBoosterExperiment,
	useScarcityBoosters,
} from 'Hooks/useScarcityBoosters';
import { useSetUserCustomField } from 'Hooks/useSetUserCustomField';
import { getFingerprintVisitorId, trackEvent } from 'Utils/analytics';
import {
	isExternalSeatmapProduct,
	isTourGroupOpenDated,
} from 'Utils/bookingFlowUtils';
import { validateMobileBookingFlow } from 'Utils/bookingUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import PlatformUtils from 'Utils/platformUtils';
import { isReservationFlow } from 'Utils/reserveUtils';
import { checkSelectPageExperimentEligibility } from 'Utils/select';
import { read, write } from 'Utils/sessionStoreUtil';
import {
	getBooking,
	getCalendarInventories,
	getHost,
	getPricing,
	getProduct,
	getSandboxID,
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
	setVariantFlow,
} from 'Actions/booking';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	BOOKING_FLOW_TYPE,
	HSID_DEFAULT_VALUE,
	QUERY_PARAM,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

const BroadwaySelectScreen = dynamic(
	() => import('Containers/common/broadwaySelectScreen'),
	{
		loading: PageLoader,
	},
);

const ExternalSeatmap = dynamic(
	() => import('Containers/common/externalSeatmap'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ComboSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/comboSelectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const OldComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/oldComboSelectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CheckoutScreenDesktop = dynamic(
	() => import('Containers/desktop/checkoutWrapper'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgTourScreenDesktop = dynamic(
	() => import('Containers/desktop/svgTourScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapTourScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapTourScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapCheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapCheckoutScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgSelectScreenMobile = dynamic(
	() => import('Containers/mobile/svgSelectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgTourScreenMobile = dynamic(
	() => import('Containers/mobile/svgTourScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SvgSelectPaxScreen = dynamic(
	() => import('Containers/mobile/svgSelectPaxScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SeatmapTourScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapTourScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const CheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/checkoutScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectScreenDesktop = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectScreenMobile = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectTimeScreenMobile = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ReservationSelectScreen = dynamic(
	() => import('Containers/common/reservationSelectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const ReservationDetailsPage = dynamic(
	() => import('Containers/mobile/reservationDetailsPage'),
);

const ComboUpsellScreen = dynamic(
	() => import('Components/mobile/comboUpsell'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const PrivateAirportTransfersSelectScreenMobile = dynamic(
	() =>
		import('Containers/mobile/privateAirportTransfers/selectScreenMobile'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const PrivateAirportTransfersSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/privateAirportTransfers/selectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SharedAirportTransferSelectScreenMobile = dynamic(
	() =>
		import(
			'Containers/mobile/sharedAirportTransfers/selectScreenMobile'
		).then(m => m.SharedAirportTransferSelectScreenMobile),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const SharedAirportTransferSelectScreenDesktop = dynamic(
	() =>
		import(
			'Containers/desktop/sharedAirportTransfers/selectScreenDesktop'
		).then(m => m.SharedAirportTransferSelectScreenDesktop),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const HopOnHopOffSelectScreen = dynamic(
	() => import('Containers/desktop/hopOnHopOff/selectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const HopOnHopOffSelectScreenMobile = dynamic(
	() => import('Containers/mobile/hopOnHopOff/selectScreen'),
	{
		loading: () => <BrandLoader isLoading />,
	},
);

const MobileSelectScreenWrapper = dynamic(
	() =>
		import('Containers/mobile/mobileSelectScreen').then(
			({ MobileSelectScreenWrapper }) => MobileSelectScreenWrapper,
		),
	{
		loading: () => <BrandLoader isLoading />,
	},
);
const HOHOSelectScreenMobile = dynamic(
	() =>
		import(
			/* webpackChunkName: 'HOHOSelectScreenMobile' */
			'Containers/mobile/hohoSelectPaxScreen'
		).then(({ HOHOSelectScreenMobile }) => HOHOSelectScreenMobile),
	{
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
	product?: any;
	setFingerprintVisitorDetails?: any;
	booking?: any;
	pricing?: any;
	showRevampExperiment?: boolean;
	showFilters?: boolean | null;
	priorityFilterType?: string;
	showCartPage: boolean;
	showHopOnHopOffRevampExperiment: boolean;
	showHoHoExperimentV2: boolean;
	showBrandLoader?: boolean;
	tourMinInventoryData?: any;
	isEligibleforSelectPageExperiment: boolean;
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
	showRevampExperiment,
	showFilters,
	priorityFilterType,
	showCartPage,
	showHopOnHopOffRevampExperiment,
	showHoHoExperimentV2,
	host,
	hsid,
	tourMinInventoryData,
	showBrandLoader,
	isEligibleforSelectPageExperiment,
}: BookingFlowRouteScreenProps) => {
	const [bookingFlowMountTime, setBookingFlowMountTime] = useState(0);
	const [isBrandLoaderLoading, setIsBrandLoaderLoading] =
		useState(showBrandLoader);
	const [brandLoaderTriggered, setBrandLoaderTriggered] = useState(false);
	const [showLoading, toggleLoading] = useState(
		isEligibleforSelectPageExperiment,
	);
	const isBrandLoaderExperimentTracked = useRef(false);

	if (errorMessageToShow) {
		notify.show(errorMessageToShow, 'error', 8000);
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

	const isHopOnHopOff =
		product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF &&
		host.includes('hop-on-hop-off') &&
		showHoHoExperimentV2;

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

	const { pricing, selectedDate } = useSelector(state => {
		return {
			hsid: getSandboxID(state),
			pricing: getPricing(state, id) ?? {},
			selectedDate: getSelectedDate(state, id),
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

	// @ts-expect-error TS(7034): Variable 'stageAsPerQuery' implicitly has type 'an... Remove this comment to see the full error message
	let stageAsPerQuery, subStageAsPerQuery;

	const checkRoute = !showSelectPageMwebExperiment
		? true
		: !href.includes('select');

	if (calculatedLocationFromQuery && checkRoute) {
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

	const dispatch = useDispatch();

	useEffect(() => {
		if (hsid && hsid !== HSID_DEFAULT_VALUE) {
			if (
				checkSelectPageExperimentEligibility({
					product,
					currentUrl: location?.href,
				})
			) {
				const experimentName = isDesktop
					? EXPERIMENT_NAMES.DWEB_SELECT_FLOW_EXPERIMENT
					: EXPERIMENT_NAMES.SELECT_FLOW_EXPERIMENT;
				const experimentVariant = getABTestingVariantBySandboxId(
					experimentName,
					hsid,
					isDesktop,
				);
				if (experimentVariant) {
					dispatch(
						setVariantFlow({
							id,
							isSelectPageExperimentalFlow: {
								[isDesktop ? 'desktop' : 'mweb']:
									experimentVariant === VARIANTS.TREATMENT,
							},
						}),
					);
				}
			}

			toggleLoading(false);
		}
	}, [hsid]);

	useEffect(() => {
		if (
			product?.flowType === BOOKING_FLOW_TYPE.HOP_ON_HOP_OFF &&
			isDesktop &&
			host.includes('hop-on-hop-off') &&
			hsid &&
			hsid !== HSID_DEFAULT_VALUE &&
			stageAsPerUrl.includes(BOOKING_FLOW_STAGE.SELECT)
		) {
			trackEvent({
				eventName: 'Experiment Viewed',
				[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
					EXPERIMENT_NAMES.HOP_ON_HOP_OFF_DWEB_REVAMP,
				[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]:
					showHopOnHopOffRevampExperiment
						? VARIANTS.TREATMENT
						: VARIANTS.CONTROL,
			});
		}
	}, []);

	const {
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
		toursWithTopLevelXTicketsLeft,
	} = useScarcityBoosters();

	const scarcityBoostersProperties = useMemo(() => {
		let scarcityBoostersProperties: Record<string, any> = {};

		if (
			showDateLevelLikelyToSellOutBooster ||
			toursWithTopLevelLikelyToSellOut.length > 0
		) {
			scarcityBoostersProperties = {
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TOURS]:
					toursWithTopLevelLikelyToSellOut.join(', '),
				[ANALYTICS_PROPERTIES.SCARCITY_BOOSTER_TYPE]:
					showDateLevelLikelyToSellOutBooster
						? 'Global Booster'
						: 'Variant Booster',
			};
		}
		if (Object.keys(toursWithTopLevelXTicketsLeft ?? {}).length > 0) {
			scarcityBoostersProperties = {
				...scarcityBoostersProperties,
				[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER_TOURS]: Object.keys(
					toursWithTopLevelXTicketsLeft ?? {},
				).join(', '),
				[ANALYTICS_PROPERTIES.TICKETS_LEFT]: Object.values(
					toursWithTopLevelXTicketsLeft ?? {},
				).join(', '),
				[ANALYTICS_PROPERTIES.TICKETS_LEFT_BOOSTER]:
					toursWithTopLevelXTicketsLeft,
			};
		}

		return scarcityBoostersProperties;
	}, [
		toursWithTopLevelXTicketsLeft,
		showDateLevelLikelyToSellOutBooster,
		toursWithTopLevelLikelyToSellOut,
	]);

	useEffect(() => {
		if (
			!hsid ||
			hsid === HSID_DEFAULT_VALUE ||
			!shouldTriggerScarcityBoosterExperiment({ pricing, selectedDate })
		)
			return;

		const variant =
			getABTestingVariantBySandboxId(
				EXPERIMENT_NAMES.SCARCITY_BOOSTERS,
				hsid,
				true,
				scarcityBoostersProperties,
			) === VARIANTS.SHOW_SCARCITY_BOOSTERS;
	}, [hsid]);

	useEffect(() => {
		if (!checkRoute) {
			const {
				calculatedLocationFromQuery: calculatedLocationFromQueryClient,
				allSelectionsValid,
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

			stageAsPerQuery =
				calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
					lang ? 4 : 3
				] || '';
			subStageAsPerQuery =
				calculatedLocationFromQuery?.calculatedHref?.split('/')?.[
					lang ? 5 : 4
				] || '';

			finalStage = allSelectionsValid
				? 'selectpax'
				: `${stageAsPerQuery}${
						subStageAsPerQuery ? subStageAsPerQuery : ''
				  }`;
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

					Router.replace(calculatedPagesRoute, updatedRoute);
				}
			}
			// @ts-expect-error TS(7005): Variable 'stageAsPerQuery' implicitly has an 'any'... Remove this comment to see the full error message
			else if (stageAsPerQuery && stageAsPerUrl !== stageAsPerQuery) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			} else if (calculatedHref?.includes('/tour')) {
				Router.replace(calculatedPagesRoute, calculatedRoute);
			}
		}
	}, [calculatedLocationFromQuery]);

	const getDesktopSelectStage = () => {
		switch (true) {
			case isCombo:
				return <ComboSelectScreenDesktop />;
			case isBroadway:
				return <BroadwaySelectScreen isDesktop={true} />;
			case isSharedAirportTransfer:
				return <SharedAirportTransferSelectScreenDesktop />;
			case isPrivateAirportTransfer:
				return <PrivateAirportTransfersSelectScreenDesktop />;
			case showHopOnHopOffRevampExperiment ||
				showSelectPageDwebExperiment:
				return (
					<HopOnHopOffSelectScreen
						showHoHoExperimentV2={false}
						showHopOnHopOffRevampExperiment
					/>
				);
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
			case isSharedAirportTransfer:
				return (
					<SharedAirportTransferSelectScreenMobile
						subStage={subStageAsPerUrl}
					/>
				);
			case isPrivateAirportTransfer:
				return <PrivateAirportTransfersSelectScreenMobile />;
			case isHopOnHopOff || showSelectPageMwebExperiment:
				return (
					<HopOnHopOffSelectScreenMobile
						isNewSelectPage={showSelectPageMwebExperiment}
						showHoHoExperimentV2={showHoHoExperimentV2}
						showHopOnHopOffRevampExperiment={
							showHopOnHopOffRevampExperiment
						}
					/>
				);
			case showRevampExperiment:
				return (
					<MobileSelectScreenWrapper
						isRouteToRecommendationsPage={showCartPage}
					/>
				);
			default:
				return (
					<SelectScreenMobile
						isOpenDated={isOpenDated}
						subStage={subStageAsPerUrl}
						showRevampExperiment={showRevampExperiment}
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

		if (isSharedAirportTransfer)
			return (
				<SharedAirportTransferSelectScreenMobile
					subStage={subStageAsPerUrl}
				>
					{/* @ts-expect-error */}
					<SelectPaxScreenMobile isCombo={isCombo} />
				</SharedAirportTransferSelectScreenMobile>
			);
		if (isHopOnHopOff || showSelectPageMwebExperiment)
			return (
				<HopOnHopOffSelectScreenMobile
					isNewSelectPage={showSelectPageMwebExperiment}
					isPaxSelection
					showHoHoExperimentV2={showHoHoExperimentV2}
					showHopOnHopOffRevampExperiment={
						showHopOnHopOffRevampExperiment
					}
				>
					{/* <CombinedDateAndPaxSelectionDrawer /> */}
					<SelectPaxScreenMobile />
				</HopOnHopOffSelectScreenMobile>
			);

		if (showRevampExperiment)
			return (
				<MobileSelectScreenWrapper
					isRouteToRecommendationsPage={showCartPage}
				/>
			);

		return (
			<SelectScreenMobile
				isOpenDated={isOpenDated}
				subStage={subStageAsPerUrl}
				showRevampExperiment={showRevampExperiment}
				showFilters={showFilters}
				priorityFilterType={priorityFilterType}
			>
				<SelectPaxScreenMobile
					// @ts-expect-error
					isRouteToRecommendationsPage={showCartPage}
					isCombo={isCombo}
				/>
			</SelectScreenMobile>
		);
	};

	if (
		calculatedLocationFromQuery?.calculatedHref?.includes('/tour') ||
		showLoading
	) {
		return <BrandLoader isLoading />;
	}

	switch (finalStage) {
		case BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT:
			return <ExternalSeatmap isMobile={!isDesktop} />;

		case BOOKING_FLOW_STAGE.SELECT:
			if (isDesktop) return getDesktopSelectStage();
			if (!isBrandLoaderExperimentTracked.current) {
				trackEvent({
					eventName: 'Experiment Viewed',
					[ANALYTICS_PROPERTIES.EXPERIMENT_NAME]:
						EXPERIMENT_NAMES.BRAND_LOADER_EXP,
					[ANALYTICS_PROPERTIES.EXPERIMENT_VARIANT]: showBrandLoader
						? VARIANTS.TREATMENT
						: VARIANTS.CONTROL,
				});
				isBrandLoaderExperimentTracked.current = true;
			}
			return (
				<>
					<Conditional
						if={isBrandLoaderLoading && !brandLoaderTriggered}
					>
						<RivePageLoader
							closeLoading={() => {
								trackEvent({
									eventName: 'Brand Loader Finished',
								});
								setIsBrandLoaderLoading(false);
								setBrandLoaderTriggered(true);
							}}
						/>
					</Conditional>
					{getMobileSelectStage()}
				</>
			);

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.RESERVATION_DETAILS}`:
			return <ReservationDetailsPage isDesktop={isDesktop} />;

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.TIME}`: {
			if (isDesktop) return null;
			if (isSharedAirportTransfer)
				return (
					<SharedAirportTransferSelectScreenMobile
						subStage={subStageAsPerUrl}
					>
						<SelectTimeScreenMobile />
					</SharedAirportTransferSelectScreenMobile>
				);
			if (isHopOnHopOff || showSelectPageMwebExperiment)
				return (
					<HopOnHopOffSelectScreenMobile
						isPaxSelection={!showSelectPageMwebExperiment}
						isNewSelectPage={showSelectPageMwebExperiment}
						showHoHoExperimentV2={showHoHoExperimentV2}
						showHopOnHopOffRevampExperiment={
							showHopOnHopOffRevampExperiment
						}
					>
						{/* <CombinedDateAndPaxSelectionDrawer /> */}
						<SelectTimeScreenMobile />
					</HopOnHopOffSelectScreenMobile>
				);

			if (showRevampExperiment) return <MobileSelectScreenWrapper />;

			return (
				<SelectScreenMobile
					showRevampExperiment={showRevampExperiment}
					subStage={subStageAsPerUrl}
					showFilters={showFilters}
					priorityFilterType={priorityFilterType}
				>
					<SelectTimeScreenMobile />
				</SelectScreenMobile>
			);
		}

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : getMobileSelectPaxStage();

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
