import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Button from 'Components/common/button';
import { getPartTwoStartTime } from 'Components/common/customHarryPotter';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { trackBookingFlowCTAClick } from 'Utils/analytics';
import {
	bookingFlowPush,
	getAnalyticsFlowType,
	isFlexiStart,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
import dayjs from 'Utils/dayjsUtil';
import { getBooking, getDomainConfig, getPricing } from 'Utils/stateUtils';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const BottomBarWrapper = styled.div`
	width: 100%;
	height: 7.2em;
	background-color: #ffffff;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
	z-index: 1000;
	position: fixed;
	flex-direction: row;
	bottom: 0;
	left: 0;
	padding: 1.2rem 2.4rem;
	justify-content: space-between;
	display: none;

	&.bottom-bar-show {
		display: flex;
	}

	.info {
		display: flex;
		flex-direction: column;
	}

	.tour {
		color: ${colors.GREY_DS.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		color: ${colors.GREY_DS.G3};
		margin-top: 0.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}

	.call-to-action {
		height: 100%;
		border-radius: 0.8rem;
		height: 4.4rem;
		margin-top: 0.2rem;
		box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);

		&.call-to-action-button {
			padding: 1.1rem 6.1rem 1.3rem;
			text-transform: capitalize;

			span {
				${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
			}
		}
	}
`;

type SeatmapBottomBarElementsProps = {
	id?: string;
	params?: any;
	booking?: any;
	pricing?: any;
	show?: boolean;
	domainConfig?: any;
};

const SeatmapBottomBarElements = ({
	id,
	params,
	booking,
	pricing,
	show,
	domainConfig,
}: SeatmapBottomBarElementsProps) => {
	const onClick = () => {
		const { lang } = params,
			{ selectedDate, selectedTime } = booking;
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
			// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
			drawerType: 'Selected Seats Drawer',
		});
		bookingFlowPush({
			id,
			lang,
			stage: BOOKING_FLOW_STAGE.SEATMAP_VARIANT,
			date: selectedDate,
			time: selectedTime,
		});
	};

	/* Subtitle displays: 1. Date time in Fixed start case & Mt. Only time in Fixed start & St case.
	 * Dont display anything if flexi start and St.
	 */
	const getSubtitleText = () => {
		const { selectedDate, selectedTime, selectedTourId } = booking;
		const displayPartTwoTime = getPartTwoStartTime(
			selectedTime,
			String(id),
		);
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		if (isFlexiStart(getTourFromTourId(selectedTourId))) {
			return null;
		}
		const localDateTime = dayjs(`${selectedDate} ${selectedTime || ''}`);
		return `${localDateTime.format('LT')} ${displayPartTwoTime}`;
	};

	const getTourFromTourId = (tourId: any) =>
		pricing?.tourMap?.[String(tourId)]?.[0];

	// Title displays: 1. Tour name in Mt case, 2. Date in St case
	const getTitleText = () => {
		const { selectedDate, selectedTime, selectedTourId } = booking,
			{ inventoryStructure } = pricing;

		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(getTourFromTourId(selectedTourId));
		const hasSingleTour = isSingleTourProduct(inventoryStructure);
		if (isFlexStart) {
			return null;
		}
		const localDateTime = dayjs(`${selectedDate} ${selectedTime || ''}`);
		return hasSingleTour
			? localDateTime.format('LT')
			: localDateTime.format('ddd, MMM D, YYYY');
	};

	return (
		<BottomBarWrapper className={show ? 'bottom-bar-show' : ''}>
			<div className='info'>
				<LSpan className='tour'>{getTitleText()}</LSpan>
				<LSpan className='date-time'>{getSubtitleText()}</LSpan>
			</div>
			<Button
				styleClassName='call-to-action call-to-action-button'
				onClick={onClick}
			>
				<LSpan>{strings.CMN_NEXT.toLowerCase()}</LSpan>
			</Button>
		</BottomBarWrapper>
	);
};

const mapStateToProps = (state: any, ownProps: any) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	show: ownProps.show,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	domainConfig: getDomainConfig(state),
});

const SeatmapBottomBar = withRouter(
	connect(mapStateToProps)(SeatmapBottomBarElements),
);

export default SeatmapBottomBar;
