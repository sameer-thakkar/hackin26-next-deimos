import React from 'react';
import { connect } from 'react-redux';
import Router from 'next/router';
import PropTypes from 'prop-types';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';

import { trackBookingFlowCTAClick } from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	isFlexiStart,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getOpenDatedValidity } from 'Utils/productUtils';
import {
	getBooking,
	getCheckoutMetadataById,
	getCurrentCityTimeZone,
	getDomainConfig,
	getPricing,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledBottomBar = styled.div`
	width: 100%;
	border-radius: 1px;
	background-color: ${colors.WHITE};
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	z-index: 1000;
	position: fixed;
	flex-direction: row;
	bottom: 0;
	left: 0;
	padding: 1.4rem 2.4rem;
	align-items: center;
	display: grid;
	grid-column-gap: 1.6rem;
	grid-template-columns: 1fr 1fr;
	justify-content: space-between;
	.info {
		display: flex;
		flex-direction: column;
		row-gap: 0.4rem;
		flex: 1;
	}
	.tour {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		text-align: left;
		color: ${colors.GREY_DS.G2};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		color: ${colors.GREY_DS.G3};
	}
`;

const Button = styled.div`
	background-color: ${({
		// @ts-expect-error TS(2339): Property 'deactivateNextButton' does not exist on ... Remove this comment to see the full error message
		deactivateNextButton,
	}) => (deactivateNextButton ? colors.GREY_DS.G5 : colors.PURPS)};
	display: flex;
	padding: 1.2rem 5rem;
	height: fit-content;
	align-self: center;
	text-align: center;
	border-radius: 0.8rem;
	cursor: pointer;
	box-shadow: ${({
		// @ts-expect-error TS(2339): Property 'deactivateNextButton' does not exist on ... Remove this comment to see the full error message
		deactivateNextButton,
	}) => (deactivateNextButton ? '' : '0px 8px 15px rgba(128, 0, 255, 0.3)')};
	justify-content: center;

	.button-text {
		color: ${colors.WHITE};
		${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	}
`;

const BottomBarElements = ({
	booking,
	error,
	show,
	id,
	nextUrl,
	nextRoute,
	pricing,
	isDigitalExperienceCity,
	instantCheckout,
	deactivateNextButton,
	domainConfig,
	drawerType,
	isOpenDated,
	checkoutMetadata,
	experienceTimeZone,
}: any) => {
	const onClick = () => {
		if (error) {
			notify.show(error, 'error', 3000);
		} else if (nextUrl) {
			Router.push(nextRoute, nextUrl);
		} else {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			// @ts-expect-error TS(2345): Argument of type '{ id: any; stage: string; }' is ... Remove this comment to see the full error message
			Router.push({ id, stage });
		}
		// @ts-expect-error TS(2554): Expected 2 arguments, but got 1.
		const flowType = getAnalyticsFlowType(pricing);
		const mbName =
			domainConfig.name === 'Headout' ? null : domainConfig.name;
		trackBookingFlowCTAClick({
			label: EN.NEXT,
			tgid: id,
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
			flowType,
			[ANALYTICS_PROPERTIES.MB_NAME]: mbName,
			drawerType,
		});
	};

	/* Subtitle displays: 1. Date time in Fixed start case & Mt. Only time in Fixed start & St case.
	 * Don't display anything if flexi start and St.
	 * */
	const getSubtitleText = () => {
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (isOpenDated) {
			return getOpenDatedValidity({
				checkoutMetadata,
				experienceTimeZone,
				selectedTourId,
			});
		}
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(getTourFromTourId(selectedTourId));
		const hasSingleTour = isSingleTourProduct(pricing?.inventoryStructure);
		if (isFlexStart) {
			return null;
		}
		const timeZone = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';
		const localDateTime = dayjs(`${selectedDate} ${selectedTime || ''}`);
		return hasSingleTour
			? localDateTime.format(
					`LT`.concat(timeZone ? ` [${timeZone}]` : ''),
			  )
			: localDateTime.format(
					`MMM D, LT`.concat(timeZone ? ` [${timeZone}]` : ''),
			  );
	};

	const getTourFromTourId = (tourId: any) =>
		pricing?.tourMap?.[String(tourId)]?.[0];

	/**
	 * Title displays:
	 * 1. Tour name in Mt case
	 * 2. Date in St case
	 */
	const getTitleText = () => {
		const { selectedDate, selectedTourId } = booking;
		if (!selectedTourId) {
			return null;
		}
		if (isSingleTourProduct(pricing?.inventoryStructure)) {
			return selectedDate && !instantCheckout
				? dayjs(selectedDate).format('ddd, MMM D, YYYY')
				: null;
		}
		return getTourFromTourId(selectedTourId)?.variantName;
	};

	return (
		/* Note: Fix: Always append wrapper in class-name for top level div class */
		<StyledBottomBar className={show ? 'bottom-bar-show' : ''}>
			<div className='info'>
				<Conditional if={!isOpenDated}>
					<LSpan className='tour'>{getTitleText()}</LSpan>
				</Conditional>

				<Conditional if={!instantCheckout}>
					<LSpan className='date-time block'>
						{getSubtitleText()}
					</LSpan>
				</Conditional>
			</div>
			<Button
				onClick={onClick}
				// @ts-expect-error TS(2769): No overload matches this call.
				deactivateNextButton={deactivateNextButton}
			>
				<LSpan className='block button-text'>{strings.NEXT}</LSpan>
			</Button>
		</StyledBottomBar>
	);
};

BottomBarElements.PropTypes = {
	id: PropTypes.string,
	booking: PropTypes.object,
	pricing: PropTypes.object,
	nextUrl: PropTypes.string,
	nextRoute: PropTypes.string,
	replaceUrl: PropTypes.bool,
	show: PropTypes.bool,
	onClick: PropTypes.func,
	isDigitalExperienceCity: PropTypes.bool,
	domainConfig: PropTypes.object,
};

BottomBarElements.defaultProps = {
	replaceUrl: false,
};

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
	domainConfig: getDomainConfig(state),
	experienceTimeZone: getCurrentCityTimeZone(state),
	checkoutMetadata: getCheckoutMetadataById({ state, id: ownProps.id }),
});

const BottomBar = connect(mapStateToProps)(BottomBarElements);

export default BottomBar;
