import React, { useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import dayjs from 'Utils/dayjsUtil';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setTourDate, setTourTime } from 'Actions/booking';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SingleTourDateSectionWrapper = styled.div`
	width: 25rem;
	padding: 0.75rem 1rem;
	border-radius: 6px;
	cursor: default;
	background-color: ${colors.FADED_PALE};

	.availability-text {
		margin-bottom: 0.5rem;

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
		padding: 0.75rem;
	}
`;

type Props = {
	id: string;
	tourId: string;
	pricing: any;
	changeTourDate: (...args: any[]) => any;
	changeTourTime: (...args: any[]) => any;
};

const SingleTourDateSection = ({
	id,
	tourId,
	pricing,
	changeTourDate,
	changeTourTime,
}: Props) => {
	const intl = useIntlAdapter();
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
				<LSpan className='date-time'>
					{capitalizeOnlyFirstLetter(intl.t('NOT_AVAILABLE'))}
				</LSpan>
			</div>
		);
	}

	return (
		<SingleTourDateSectionWrapper>
			<div className='availability-text'>
				<LSpan>
					{isSingleTime
						? intl.t('AVAILABLE_ONLY_ON_DATE_TIME')
						: intl.t('AVAILABLE_ONLY_ON_DATE')}
				</LSpan>
			</div>
			<div className='date-time'>{getDateTimeText()}</div>
		</SingleTourDateSectionWrapper>
	);
};

const mapDispatchToProps = {
	changeTourDate: setTourDate,
	changeTourTime: setTourTime,
};

const SingleTourDate = (ownProps: any) => {
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return <SingleTourDateSection {...ownProps} {...dispatchProps} />;
};

export default SingleTourDate;
