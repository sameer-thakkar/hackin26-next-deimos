import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import dayjs from 'Utils/dayjsUtil';
import {
	getCalendarInventories,
	getInventory,
	getInventoryStructure,
	isDigitalExperienceCity,
} from 'Utils/stateUtils';

import { setBookingDate, setBookingTime } from 'Actions/booking';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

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
		width: auto;
		padding: 1.2rem;
		margin: 0 2.4rem;
	}
`;

type SingleTourDateSectionProps = {
	id: string;
	tourId: string;
	inventoryData: any;
	changeDate: (...args: any[]) => any;
	changeTime: (...args: any[]) => any;
};

const SingleTourDateSection = ({
	id,
	tourId,
	inventoryData,
	changeDate,
	changeTime,
}: SingleTourDateSectionProps) => {
	const { inventoryMap } = inventoryData;
	const dateMap = inventoryMap;
	const date =
		Object.keys(dateMap)?.length === 1 ? Object.keys(dateMap)[0] : null;
	const isSingleTime = !!date && dateMap?.[date]?.length === 1;
	const time =
		isSingleTime &&
		(Object as any).values(dateMap?.[date])?.[0]?.['startTime'];

	React.useEffect(() => {
		if (date) changeDate({ id, date }, false);
		if (time) changeTime({ id, time }, false);
	}, [id, tourId, date, time, changeDate, changeTime]);

	const getDateTimeText = () => {
		const dateTime = time ? dayjs(`${date} ${time}`) : dayjs(date);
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

const mapStateToProps = (state: any, ownProps: any) => ({
	inventory: getInventory(state, ownProps.id),
	inventoryStructure: getInventoryStructure(state, ownProps.id),
	isDigitalExperienceCity: isDigitalExperienceCity(state),
	inventoryData: getCalendarInventories(state, ownProps.id),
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
