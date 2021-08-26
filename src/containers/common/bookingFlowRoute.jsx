/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';

/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import { notify } from 'Components/common/notify';
const SelectScreenDesktop = dynamic(
	() => import('Containers/desktop/selectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const ComboSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/comboSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const ComboSelectScreenMobile = dynamic(
	() => import('Containers/mobile/comboSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const CheckoutScreenDesktop = dynamic(
	() => import('Containers/desktop/checkoutWrapper'),
	{
		loading: () => <PageLoader />,
	},
);
const SvgSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/svgSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SvgTourScreenDesktop = dynamic(
	() => import('Containers/desktop/svgTourScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SeatmapSelectScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SeatmapTourScreenDesktop = dynamic(
	() => import('Containers/desktop/seatmapTourScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SeatmapCheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapCheckoutScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SelectScreenMobile = dynamic(
	() => import('Containers/mobile/selectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SelectTimeScreenMobile = dynamic(
	() => import('Containers/mobile/selectTimeScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SelectPaxScreenMobile = dynamic(
	() => import('Containers/mobile/selectPaxScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SvgSelectScreenMobile = dynamic(
	() => import('Containers/mobile/svgSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SvgTourScreenMobile = dynamic(
	() => import('Containers/mobile/svgTourScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SvgSelectPaxScreen = dynamic(
	() => import('Containers/mobile/svgSelectPaxScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SeatmapSelectScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapSelectScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const SeatmapTourScreenMobile = dynamic(
	() => import('Containers/mobile/seatmapTourScreen'),
	{
		loading: () => <PageLoader />,
	},
);
const CheckoutScreenMobile = dynamic(
	() => import('Containers/mobile/checkoutScreen'),
	{
		loading: () => <PageLoader />,
	},
);

/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

/* Constants */
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';
import dynamic from 'next/dynamic';

const BookingFlowRouteScreen = props => {
	const {
		location: { href, query },
		calculatedLocationFromQuery = {},
		errorMessageToShow,
		isCombo,
		comboStep,
		comboSubstep,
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
	) : (
		<SelectScreenDesktop />
	);
	const mobileSelectStage = isCombo ? (
		<ComboSelectScreenMobile
			startingStep={comboStep}
			startingSubstep={comboSubstep}
		/>
	) : (
		<SelectScreenMobile />
	);

	switch (finalStage) {
		case BOOKING_FLOW_STAGE.SELECT:
			return isDesktop ? desktopSelectStage : mobileSelectStage;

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
	};
};

const BookingFlowRoute = withRouter(
	connect(mapStateToProps, null)(BookingFlowRouteScreen),
);

export default BookingFlowRoute;
