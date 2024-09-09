import { useMemo, useState } from 'react';
import dayjs from 'dayjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import {
	createDateRangeList,
	TableOutline,
} from 'Components/desktop/operatingHoursTable';
import { DropdownOption } from 'Components/desktop/operatingHoursTable/dateSelectorDropdown';
import type { TProps } from 'Components/desktop/operatingHoursTable/type';

import { checkIfDateInBetweenDateRange } from 'Utils/dateUtils';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { DateSelectorDrawer } from './dateSelectorDrawer';
import Table from './table';

const TableHeadingContainer = styled.div`
	padding: 0.75rem 1rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;
const TableHeading = styled.h4`
	color: ${colors.GREY_DS.G2};
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
`;

const OperatingHoursTable = ({ data, lang }: TProps) => {
	const { operatingSchedules, name } = data;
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
		</TableOutline>
	);
};

export default OperatingHoursTable;
