import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import dayjs from 'dayjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { getValidDates } from 'Components/common/poiOHAdditionalInfoBanner/utils';
import {
	createDateRangeList,
	TableOutline,
} from 'Components/desktop/operatingHoursTable';
import type { DropdownOption } from 'Components/desktop/operatingHoursTable/dateSelectorDropdown';
import type { TProps } from 'Components/desktop/operatingHoursTable/type';

import { checkIfDateInBetweenDateRange } from 'Utils/dateUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { DateSelectorDrawer } from './dateSelectorDrawer';
import Table from './table';

const PoiHolidayBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: "poiHolidayBanner" */
			'Components/common/poiOHAdditionalInfoBanner'
		),
);

const TableHeadingContainer = styled.div`
	padding: 0.75rem 1rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;
const TableHeading = styled.h4`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
`;

const OperatingHoursTable = ({ data, lang }: TProps) => {
	const { operatingSchedules, name, holidays, freeEntryDays } = data;
	const [dateRangeIndex, setDateRangeIndex] = useState(0);

	const handleDateRangeChange = (option: DropdownOption) => {
		setDateRangeIndex(option.value);
	};

	const dateRangeList = useMemo(
		() => createDateRangeList(operatingSchedules, lang),
		[operatingSchedules, lang],
	);
	const { operatingDaySchedules } = operatingSchedules[dateRangeIndex];
	const isCurrentSchedule =
		dateRangeIndex === 0 &&
		checkIfDateInBetweenDateRange({
			date: dayjs().toString(),
			startDate: operatingSchedules[0].startDate,
			endDate: operatingSchedules[0].endDate,
		});

	const hideDateRangeSelector =
		dateRangeList?.length <= 1 && isCurrentSchedule;

	const validHolidays = useMemo(
		() => getValidDates(holidays ?? []),
		[holidays],
	);
	const validFreeEntryDays = useMemo(
		() => getValidDates(freeEntryDays ?? []),
		[freeEntryDays],
	);

	return (
		<TableOutline>
			<TableHeadingContainer>
				<TableHeading>{name}</TableHeading>
				<Conditional if={!hideDateRangeSelector}>
					<DateSelectorDrawer
						options={dateRangeList}
						selectedOption={dateRangeList[dateRangeIndex]}
						onOptionSelect={handleDateRangeChange}
					/>
				</Conditional>
			</TableHeadingContainer>
			<Table
				operatingDaySchedules={operatingDaySchedules}
				isActiveSchedule={isCurrentSchedule}
				lang={lang}
			/>
			<Conditional
				if={!!validHolidays?.length || !!validFreeEntryDays?.length}
			>
				<PoiHolidayBanner
					holidays={validHolidays || []}
					freeEntryDays={validFreeEntryDays || []}
				/>
			</Conditional>
		</TableOutline>
	);
};

export default OperatingHoursTable;
