import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { connect } from 'react-redux';
import moment from 'moment';
import { getFontDetailsByLabel } from '@headout/aer';
import {
	setBookingDate,
	setBookingTime,
	setTourDate,
	setTourTime,
} from 'Actions/booking';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import {
	getInventory,
	getInventoryStructure,
	getPricing,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';

const SingleTourDateSectionWrapper = styled.div`
	width: 40rem;
	padding: 1.2rem 1.6rem;
	border-radius: 6px;
	cursor: default;
	background-color: ${colors.FADED_PALE};

	.availability-text {
		margin-bottom: 0.8rem;

		span {
			&& {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
				color: ${colors.GREY['44']};
			}
		}
	}

	.date-time {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		width: 100%;
		padding: 1.2rem;
	}
`;

const SingleTourDateSection = ({
	id,
	tourId,
	pricing,
	changeDate,
	changeTime,
}) => {
	const { inventoryMap } = pricing;
	const dateMap = inventoryMap;
	const date = dateMap?.size === 1 ? dateMap.keySeq().toArray()[0] : null;
	const isSingleTime = !!date && dateMap.get(date)?.size === 1;
	const time = isSingleTime && dateMap.get(date)?.first()?.get('startTime');

	React.useEffect(() => {
		if (date) changeDate({ id, date }, false);
		if (time) changeTime({ id, time }, false);
	}, [id, tourId, date, time, changeDate, changeTime]);

	const getDateTimeText = () => {
		const dateTime = time ? moment(`${date} ${time}`) : moment(date);
		return isSingleTime
			? dateTime.format(`ddd, D MMM YYYY, h:mm`)
			: dateTime.format('ddd, D MMM YYYY');
	};

	if (!date) {
		return (
			<div className='mt-2'>
				<LSpan className='date-time'>{strings.NOT_AVAILABLE}</LSpan>
			</div>
		);
	}

	return (
		<SingleTourDateSectionWrapper>
			<div className='availability-text'>
				<LSpan>
					{isSingleTime
						? strings.AVAILABLE_ONLY_ON_DATE_TIME
						: strings.AVAILABLE_ONLY_ON_DATE}
				</LSpan>
			</div>
			<div className='date-time'>{getDateTimeText()}</div>
		</SingleTourDateSectionWrapper>
	);
};

SingleTourDateSection.propTypes = {
	id: PropTypes.string.isRequired,
	tourId: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
	changeDate: PropTypes.func.isRequired,
	changeTime: PropTypes.func.isRequired,
};

const mapStateToProps = (state, ownProps) => ({
	inventory: getInventory(state, ownProps.id),
	inventoryStructure: getInventoryStructure(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
	pricing: getPricing(state, ownProps.id),
});

export const mapDispatchToProps = {
	changeDate: setBookingDate,
	changeTime: setBookingTime,
};

const SingleTourDate = connect(
	mapStateToProps,
	mapDispatchToProps,
)(SingleTourDateSection);

export default SingleTourDate;
