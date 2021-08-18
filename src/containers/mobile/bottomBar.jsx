import React from 'react';
import PropTypes from 'prop-types';
import Router from 'next/router';
import { connect } from 'react-redux';
import moment from 'moment';
import styled from 'styled-components';

import {
	getBooking,
	getCurrentLanguageCode,
	getPricing,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';
import { isFlexiStart, isSingleTourProduct } from 'Utils/bookingFlowUtils';
import Button from 'Components/common/button';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { BOOKING_FLOW_STAGE, DAY_DATE_MONTH_FORMAT } from 'Constants/constants';
import { getLocalTimezoneSuffix } from 'Utils/dateUtils';
import Conditional from 'Components/common/conditional';
import { notify } from 'Components/common/notify';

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

const BottomBarElements = ({
	id,
	booking,
	pricing,
	nextUrl,
	nextRoute,
	error,
	show,
	isDigitalExperienceCity,
	instantCheckout,
}) => {
	const onClick = () => {
		if (error) {
			notify.show(error, 'error', 3000);
		} else if (nextUrl) {
			Router.push(nextRoute, nextUrl);
		} else {
			const stage = BOOKING_FLOW_STAGE.CHECKOUT;
			Router.push({ id, stage });
		}
	};

	/* Subtitle displays: 1. Date time in Fixed start case & Mt. Only time in Fixed start & St case.
	 * Don't display anything if flexi start and St.
	 * */
	const getSubtitleText = () => {
		const { selectedDate, selectedTime, selectedTourId } = booking;
		if (!selectedDate || !selectedTime || !selectedTourId) {
			return '--:-- --';
		}
		const isFlexStart = isFlexiStart(getTourFromTourId(selectedTourId));
		const hasSingleTour = isSingleTourProduct(
			pricing.get('inventoryStructure'),
		);
		if (isFlexStart) {
			return null;
		}
		const timeZone = isDigitalExperienceCity
			? getLocalTimezoneSuffix()
			: '';
		const localDateTime = moment(`${selectedDate} ${selectedTime || ''}`);
		return hasSingleTour
			? localDateTime.format(`LT [${timeZone}]`)
			: localDateTime.format(`MMM D, LT [${timeZone}]`);
	};

	const getTourFromTourId = tourId =>
		pricing.getIn(['tourMap', String(tourId), 0]);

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
		if (isSingleTourProduct(pricing.get('inventoryStructure'))) {
			return selectedDate && !instantCheckout
				? moment(selectedDate).format(`${DAY_DATE_MONTH_FORMAT}, YYYY`)
				: null;
		}
		return getTourFromTourId(selectedTourId)?.get('variantName');
	};

	return (
		/* Note: Fix: Always append wrapper in class-name for top level div class */
		<BottomBarWrapper className={show ? 'bottom-bar-show' : ''}>
			<div className='info'>
				<LSpan className='tour'>{getTitleText()}</LSpan>
				<Conditional if={!instantCheckout}>
					<LSpan className='date-time'>{getSubtitleText()}</LSpan>
				</Conditional>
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

BottomBarElements.propTypes = {
	id: PropTypes.string,
	booking: PropTypes.object,
	pricing: PropTypes.object,
	nextUrl: PropTypes.string,
	nextRoute: PropTypes.string,
	replaceUrl: PropTypes.bool,
	show: PropTypes.bool,
	isDigitalExperienceCity: PropTypes.bool,
	instantCheckout: PropTypes.bool,
};

BottomBarElements.defaultProps = {
	replaceUrl: false,
};

const mapStateToProps = (state, ownProps) => ({
	id: ownProps.id,
	nextUrl: ownProps.nextUrl,
	nextRoute: ownProps.nextRoute,
	replaceUrl: ownProps.replaceUrl,
	show: ownProps.show,
	instantCheckout: ownProps.instantCheckout,
	booking: getBooking(state, ownProps.id),
	pricing: getPricing(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
});

const BottomBar = connect(mapStateToProps)(BottomBarElements);

export default BottomBar;
