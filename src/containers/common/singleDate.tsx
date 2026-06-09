import React, { useMemo } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import LSpan from 'Components/common/localizedTags/localizedSpan';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import dayjs from 'Utils/dayjsUtil';
import { getCalendarInventories, getInventory } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { setBookingDate, setBookingTime } from 'Actions/booking';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SingleTourDateSectionWrapper = styled.div<{ isNarrow?: boolean }>`
	width: ${({ isNarrow }) => (isNarrow ? '100%' : '25rem')};
	padding: ${({ isNarrow }) => (isNarrow ? '1rem' : '0.75rem 1rem')};
	border-radius: 6px;
	cursor: default;
	background-color: ${colors.FADED_PALE};

	.availability-text {
		margin-bottom: ${({ isNarrow }) => (isNarrow ? '0.375rem' : '0.5rem')};

		span {
			${({ isNarrow }) =>
				getFontDetailsByLabel(
					isNarrow
						? TYPE_LABELS.UI_LABEL_REGULAR
						: TYPE_LABELS.HEADING_XS,
				)};
			color: ${({ isNarrow }) =>
				isNarrow ? colors.PEACHY_ORANGE : colors.GREY['44']};
			font-size: ${({ isNarrow }) => isNarrow && '0.875rem'};
		}
	}

	.date-time {
		${({ isNarrow }) =>
			getFontDetailsByLabel(
				isNarrow
					? TYPE_LABELS.UI_LABEL_LARGE_HEAVY
					: TYPE_LABELS.HEADING_SMALL,
			)};
		color: ${({ isNarrow }) =>
			isNarrow ? colors.PEACHY_ORANGE : colors.GREY['44']};
	}

	@media (max-width: 768px) {
		width: auto;
		padding: 0.75rem;
		margin: 0 1rem;
	}
`;

type SingleTourDateSectionProps = {
	id: string;
	tourId: string;
	inventoryData: any;
	changeDate: (...args: any[]) => any;
	changeTime: (...args: any[]) => any;
	showDateOnly?: boolean;
	isNarrow?: boolean;
};

const SingleTourDateSection = ({
	id,
	tourId,
	inventoryData,
	changeDate,
	changeTime,
	showDateOnly = false,
	isNarrow = false,
}: SingleTourDateSectionProps) => {
	const intl = useIntlAdapter();
	const { inventoryMap } = inventoryData;
	const dateMap = inventoryMap;
	const date = Object.keys(dateMap)[0];
	const isSingleTime =
		!showDateOnly && !!date && dateMap?.[date]?.length === 1;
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
			? dateTime.format(`ddd, MMM D, YYYY, h:mm`)
			: dateTime.format('ddd, MMM D, YYYY');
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
		<SingleTourDateSectionWrapper isNarrow={isNarrow}>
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

const mapStateToProps = (state: any, ownProps: any) => ({
	inventory: getInventory(state, ownProps.id),
	inventoryData: getCalendarInventories(state, ownProps.id),
});

const mapDispatchToProps = {
	changeDate: setBookingDate,
	changeTime: setBookingTime,
};

const SingleTourDate = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(() => {
		const b: any = {};
		for (const k of Object.keys(mapDispatchToProps))
			b[k] = (...a: any[]) =>
				dispatch((mapDispatchToProps as any)[k](...a));
		return b;
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [dispatch]);
	return (
		<SingleTourDateSection
			{...ownProps}
			{...stateProps}
			{...dispatchProps}
		/>
	);
};

export default SingleTourDate;
