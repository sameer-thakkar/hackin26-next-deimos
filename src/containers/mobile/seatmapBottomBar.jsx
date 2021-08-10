import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import moment from 'moment';
import { withRouter } from 'next/router';
import styled from 'styled-components';
/* Utils */
import { getBooking, getPricing } from 'Utils/stateUtils';
import {
	bookingFlowPush,
	isFlexiStart,
	isSingleTourProduct,
} from 'Utils/bookingFlowUtils';
/* Components */
import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
/* Constant */
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';

const BottomBarWrapper = styled.div`
	width: 100%;
	height: 6em;
	border-radius: 1px;
	background-color: #ffffff;
	box-shadow: 0 -0.2em 0.4em 0 rgba(0, 0, 0, 0.1);
	border: solid 0.5px #ebebeb;
	z-index: 1000;
	position: fixed;
	flex-direction: row;
	bottom: 0;
	left: 0;
	padding: 0.5rem;
	align-items: center;
	display: none;

	&.bottom-bar-show {
		display: flex;
	}

	.info {
		padding: 0.5rem 1.5em;
		display: flex;
		flex-direction: column;
		flex: 1;
	}

	.tour {
		font-family: 'Avenir', 'proxima-nova', 'arial', sans-serif;
		font-size: 1.4em;
		font-weight: 900;
		text-align: left;
		color: #545454;
		-webkit-box-orient: vertical;
		display: inline;
		-webkit-line-clamp: 1;
		text-overflow: ellipsis;
		overflow: hidden;
		display: -webkit-box;
	}

	.date-time {
		font-family: 'Avenir', 'proxima-nova', 'arial', sans-serif;
		font-size: 1.4em;
		font-weight: 300;
		color: #545454;
	}

	.call-to-action {
		flex: 1;
		height: 100%;

		&.call-to-action-button {
			height: 100%;
			width: 100%;
			text-transform: capitalize;
		}
	}
`;

const SeatmapBottomBarElements = ({ id, params, booking, pricing, show }) => {
	const onClick = () => {
		const { lang } = params,
			{ selectedDate, selectedTime } = booking;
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

		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		if (isFlexiStart(getTourFromTourId(selectedTourId))) {
			return null;
		}
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return localDateTime.format('LT');
	};

	const getTourFromTourId = tourId =>
		pricing.getIn(['tourMap', String(tourId), 0]);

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
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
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

SeatmapBottomBarElements.propTypes = {
	id: PropTypes.string,
	params: PropTypes.object,
	booking: PropTypes.object,
	pricing: PropTypes.object,
	show: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	params: ownProps.router.query,
	show: ownProps.show,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
});

const SeatmapBottomBar = withRouter(
	connect(mapStateToProps)(SeatmapBottomBarElements),
);

export default SeatmapBottomBar;
