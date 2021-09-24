/* Node Dependencies */
import React from 'react';
import dynamic from 'next/dynamic';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import { notify } from 'Components/common/notify';
const ComboSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/comboSelectScreen'),
	{
		loading: PageLoader,
	},
);
const ComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/comboSelectScreen'),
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
const SeatmapSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapSelectScreen'),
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
const SelectScreenDesktopLegacy = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		loading: PageLoader,
	},
);
const SelectScreenDesktopRevamped = dynamic(
	() => import('Containers/desktop/selectScreenRevamped'),
	{
		loading: PageLoader,
	},
);

const SelectScreenMobileLegacy = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		loading: PageLoader,
	},
);
const SelectScreenMobileRevamped = dynamic(
	() => import('Containers/mobile/selectScreenRevamped'),
	{
		loading: PageLoader,
	},
);

const SelectTimeScreenMobileLegacy = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		loading: PageLoader,
	},
);
const SelectTimeScreenMobileRevamped = dynamic(
	() => import('Containers/mobile/selectTimeScreenRevamped'),
	{
		loading: PageLoader,
	},
);

const SelectPaxScreenMobileLegacy = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		loading: PageLoader,
	},
);
const SelectPaxScreenMobileRevamped = dynamic(
	() => import('Containers/mobile/selectPaxScreenRevamped'),
	{
		loading: PageLoader,
	},
);

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

/* Constants */
import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_SUBSTAGE,
	COOKIE,
} from 'Constants/constants';
import { getSandboxID } from 'Utils/stateUtils';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import withCookies from 'HOC/withCookies';

const BookingFlowRouteScreen = props => {
	const {
		location: { href, query },
		calculatedLocationFromQuery = {},
		errorMessageToShow,
		isCombo,
		comboStep,
		comboSubstep,
		sandboxId,
		cookies,
	} = props;
	if (errorMessageToShow) {
		notify.show(errorMessageToShow, 'error', 8000);
	}
	const { lang } = query;
	const stageAsPerUrl = href?.split('/')?.[lang ? 4 : 3] || '';
	const subStageAsPerUrl = href?.split('/')?.[lang ? 5 : 4] || '';
	let finalStage = `${stageAsPerUrl}${
		subStageAsPerUrl ? subStageAsPerUrl : ''
	}`;
	const selectScreenVariantFromQuery =
		query[COOKIE.SELECT_SCREEN_VARIANT] ||
		cookies.get(COOKIE.SELECT_SCREEN_VARIANT);
	const showRevampedFlow = React.useMemo(() => {
		if (!sandboxId) return;
		return (
			(selectScreenVariantFromQuery ||
				getABTestingVariantBySandboxId(
					EXPERIMENT_NAMES.SELECT_SCREEN_REVAMP,
					sandboxId,
				)) === VARIANTS.REVAMPED_SELECT_SCREEN
		);
	}, [sandboxId, selectScreenVariantFromQuery]);

	if (sandboxId === '') return <PageLoader />;

	if (calculatedLocationFromQuery) {
		const {
			calculatedRoute,
			calculatedHref,
			calculatedPagesRoute,
		} = calculatedLocationFromQuery;
		const stageAsPerQuery =
			calculatedHref?.split('/')?.[lang ? 4 : 3] || '';
		const subStageAsPerQuery =
			calculatedHref?.split('/')?.[lang ? 5 : 4] || '';
		if (stageAsPerQuery && stageAsPerUrl !== stageAsPerQuery) {
			finalStage = `${stageAsPerQuery}${
				subStageAsPerQuery ? subStageAsPerQuery : ''
			}`;
			Router.replace(calculatedPagesRoute, calculatedRoute);
		} else if (calculatedHref?.includes('/tour')) {
			Router.replace(calculatedPagesRoute, calculatedRoute);
			return <PageLoader />;
		}
	}
	const isDesktop = PlatformUtils.isDesktop();
	const desktopSelectStage = isCombo ? (
		<ComboSelectScreenDesktop startingStep={comboStep} />
	) : showRevampedFlow ? (
		<SelectScreenDesktopRevamped />
	) : (
		<SelectScreenDesktopLegacy />
	);
	const mobileSelectStage = isCombo ? (
		<ComboSelectScreenMobile
			startingStep={comboStep}
			startingSubstep={comboSubstep}
		/>
	) : showRevampedFlow ? (
		<SelectScreenMobileRevamped />
	) : (
		<SelectScreenMobileLegacy />
	);

	switch (finalStage) {
		case BOOKING_FLOW_STAGE.SELECT:
			return isDesktop ? desktopSelectStage : mobileSelectStage;

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.TIME}`:
			return isDesktop ? null : showRevampedFlow ? (
				<SelectScreenMobileRevamped>
					<SelectTimeScreenMobileRevamped />
				</SelectScreenMobileRevamped>
			) : (
				<SelectScreenMobileLegacy>
					<SelectTimeScreenMobileLegacy />
				</SelectScreenMobileLegacy>
			);

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : showRevampedFlow ? (
				<SelectScreenMobileRevamped>
					<SelectPaxScreenMobileRevamped />
				</SelectScreenMobileRevamped>
			) : (
				<SelectScreenMobileLegacy>
					<SelectPaxScreenMobileLegacy />
				</SelectScreenMobileLegacy>
			);

		case BOOKING_FLOW_STAGE.CHECKOUT:
			return isDesktop ? (
				<CheckoutScreenDesktop />
			) : (
				<CheckoutScreenMobile />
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
					<SvgSelectPaxScreen />
				</SvgTourScreenMobile>
			);

		case BOOKING_FLOW_STAGE.SEATMAP_SELECT:
			return isDesktop ? (
				<SeatmapSelectScreenDesktop />
			) : (
				<SeatmapSelectScreenMobile />
			);

		case BOOKING_FLOW_STAGE.SEATMAP_VARIANT:
			return isDesktop ? (
				<SeatmapTourScreenDesktop />
			) : (
				<SeatmapTourScreenMobile />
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
	const { query: params, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(params, pathname, asPath);
	return {
		location,
		sandboxId: getSandboxID(state),
	};
};

const BookingFlowRoute = withRouter(
	withCookies(connect(mapStateToProps, null)(BookingFlowRouteScreen)),
);

export default BookingFlowRoute;
