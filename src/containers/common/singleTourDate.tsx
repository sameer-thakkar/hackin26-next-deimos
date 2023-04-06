import React from 'react';
import { connect } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import dayjs from 'Utils/dayjsUtil';

import { setTourDate, setTourTime } from 'Actions/booking';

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
		width: 100%;
		padding: 1.2rem;
	}
`;

type Props = {
    id: string;
    tourId: string;
    pricing: any;
    changeTourDate: (...args: any[]) => any;
    changeTourTime: (...args: any[]) => any;
};

const SingleTourDateSection = ({ id, tourId, pricing, changeTourDate, changeTourTime, }: Props) => {
	const { inventoryMapByTourDate } = pricing;
	const dateMap = inventoryMapByTourDate?.[tourId];
	const date =
		Object.keys(dateMap ?? {})?.length === 1
			? Object.keys(dateMap)?.[0]
			: null;
	const isSingleTime = !!date && dateMap?.[date]?.length === 1;
	const time = isSingleTime && dateMap?.[date]?.[0]?.startTime;

	React.useEffect(() => {
		if (date)
			changeTourDate({ id, tourId, date, defaultSelection: true }, false);
		if (time)
			changeTourTime({ id, tourId, time, defaultSelection: true }, false);
	}, [id, tourId, date, time, changeTourDate, changeTourTime]);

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

export const mapDispatchToProps = {
	changeTourDate: setTourDate,
	changeTourTime: setTourTime,
};

const SingleTourDate = connect(null, mapDispatchToProps)(SingleTourDateSection);

export default SingleTourDate;
