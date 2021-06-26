/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Router, { withRouter } from 'next/router';
/* Components/Containers */
import PageLoader from 'Components/common/pageLoader';
import { notify } from 'Components/common/notify';
import SelectScreenDesktop from 'Containers/desktop/selectScreen';
import ComboSelectScreenDesktop from 'Containers/desktop/comboSelectScreen';
import ComboSelectScreenMobile from 'Containers/mobile/comboSelectScreen';
import CheckoutScreenDesktop from 'Containers/desktop/checkoutWrapper';
import SvgSelectScreenDesktop from 'Containers/desktop/svgSelectScreen';
import SvgTourScreenDesktop from 'Containers/desktop/svgTourScreen';
import SeatmapSelectScreenDesktop from 'Containers/desktop/seatmapSelectScreen';
import SeatmapTourScreenDesktop from 'Containers/desktop/seatmapTourScreen';
import SeatmapCheckoutScreenMobile from 'Containers/mobile/seatmapCheckoutScreen';
import SelectScreenMobile from 'Containers/mobile/selectScreen';
import SelectTimeScreenMobile from 'Containers/mobile/selectTimeScreen';
import SelectPaxScreenMobile from 'Containers/mobile/selectPaxScreen';
import SvgSelectScreenMobile from 'Containers/mobile/svgSelectScreen';
import SvgTourScreenMobile from 'Containers/mobile/svgTourScreen';
import SvgSelectPaxScreen from 'Containers/mobile/svgSelectPaxScreen';
import SeatmapSelectScreenMobile from 'Containers/mobile/seatmapSelectScreen';
import SeatmapTourScreenMobile from 'Containers/mobile/seatmapTourScreen';
import CheckoutScreenMobile from 'Containers/mobile/checkoutScreen';
/* Utilities */
import PlatformUtils from 'Utils/platformUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';
/* Constants */
import { BOOKING_FLOW_STAGE, BOOKING_FLOW_SUBSTAGE } from 'Constants/constants';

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
