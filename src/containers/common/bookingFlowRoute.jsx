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
		ssr: false,
	},
);
const OldComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/oldComboSelectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const CheckoutScreenDesktop = dynamic(
	() => import('Containers/desktop/checkoutWrapper'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SvgSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/svgSelectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SvgTourScreenDesktop = dynamic(
	() => import('Containers/desktop/svgTourScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SeatmapSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapSelectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SeatmapTourScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapTourScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SeatmapCheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapCheckoutScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SvgSelectScreenMobile = dynamic(
	() => import('Containers/mobile/svgSelectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SvgTourScreenMobile = dynamic(
	() => import('Containers/mobile/svgTourScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SvgSelectPaxScreen = dynamic(
	() => import('Containers/mobile/svgSelectPaxScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SeatmapSelectScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapSelectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SeatmapTourScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapTourScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const CheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/checkoutScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);
const SelectScreenDesktop = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);

const SelectScreenMobile = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);

const SelectTimeScreenMobile = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);

const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		loading: PageLoader,
		ssr: false,
	},
);

const BroadwaySelectScreenMobile = dynamic(
	() => import('Containers/mobile/broadwaySelectScreen'),
	{ loading: PageLoader, ssr: false },
);
const BroadwaySelectScreenDesktop = dynamic(
	() => import('Containers/desktop/broadwaySelectScreen'),
	{ loading: PageLoader, ssr: false },
);

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
import { getSandboxID } from 'Utils/stateUtils';
import withCookies from 'HOC/withCookies';

/* Constants */
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import { isBroadwayShow } from 'Utils/bookingUtils';

const BookingFlowRouteScreen = ({
	location: { href, query },
	calculatedLocationFromQuery = {},
	errorMessageToShow,
	isCombo,
	comboStep,
	comboSubstep,
}) => {
	if (errorMessageToShow) {
		notify.show(errorMessageToShow, 'error', 8000);
	}
	const { id, lang } = query;
	const stageAsPerUrl = href?.split('/')?.[lang ? 4 : 3] || '';
	const subStageAsPerUrl = href?.split('/')?.[lang ? 5 : 4] || '';
	let finalStage = `${stageAsPerUrl}${
		subStageAsPerUrl ? subStageAsPerUrl : ''
	}`;

	if (calculatedLocationFromQuery) {
		const { calculatedRoute, calculatedHref, calculatedPagesRoute } =
			calculatedLocationFromQuery;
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
		} else if (href !== calculatedHref) {
			Router.replace(calculatedPagesRoute, calculatedRoute);
		}
	}

	const isDesktop = PlatformUtils.isDesktop();
	const isBroadway = isBroadwayShow(id);
	const getDesktopSelectStage = () => {
		switch (true) {
			case isCombo:
				return <ComboSelectScreenDesktop startingStep={comboStep} />;
			case isBroadway:
				return <BroadwaySelectScreenDesktop />;
			default:
				return <SelectScreenDesktop />;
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
				return <BroadwaySelectScreenMobile />;
			default:
				return <SelectScreenMobile />;
		}
	};

	isCombo ? (
		<OldComboSelectScreenMobile
			startingStep={comboStep}
			startingSubstep={comboSubstep}
		/>
	) : (
		<SelectScreenMobile />
	);
	switch (finalStage) {
		case BOOKING_FLOW_STAGE.SELECT:
			return isDesktop ? getDesktopSelectStage() : getMobileSelectStage();

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.TIME}`:
			return isDesktop ? null : (
				<SelectScreenMobile>
					<SelectTimeScreenMobile />
				</SelectScreenMobile>
			);

		case `${BOOKING_FLOW_STAGE.SELECT}${BOOKING_FLOW_SUBSTAGE.PAX}`:
			return isDesktop ? null : (
				<SelectScreenMobile>
					<SelectPaxScreenMobile />
				</SelectScreenMobile>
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
