import React, { useMemo } from 'react';
import classNames from 'classnames';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { isSameWeekday } from 'Components/desktop/operatingHoursTable';
import type { TOperatingDaySchedule } from 'Components/desktop/operatingHoursTable/type';

import { getHumanReadableTime, getWeekdayLocaleMap } from 'Utils/dateUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const StyledTable = styled.table`
	width: 100%;

	.oh-mweb-tbody {
		padding: 1rem 1rem 0.5rem;
		display: flex;
		flex-direction: column;
		gap: 0.75rem;
		width: 100%;
		max-width: 100vw;
		color: ${colors.GREY_DS.G3};

		.oh-mweb-tr {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			display: flex;
			justify-content: space-between;
			gap: 1rem;
			padding-bottom: 0.75rem;

			&:not(:last-child) {
				border-bottom: solid 1px ${colors.GREY_DS.G7};
			}

			&.active {
				font-weight: 500;
				color: ${colors.PURPS_DARK};
			}

			td {
				&:first-child {
					flex-shrink: 0;
					width: 5.5rem;
				}

				&:last-child {
					width: 11.9375rem;
					flex-grow: 1;

					.last-entry-time {
						color: ${colors.GREY_DS.G4};
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
					}
				}
			}
		}
	}
`;

function Table({
	operatingDaySchedules = [],
	isActiveSchedule,
	lang,
	timezone,
}: {
	operatingDaySchedules: TOperatingDaySchedule[];
	isActiveSchedule: boolean;
	lang?: string;
	timezone?: string;
}) {
	const intl = useIntlAdapter();
	const localeMap = useMemo(
		() => getWeekdayLocaleMap({ currentLang: lang, short: true }),
		[lang],
	);

	return (
		<StyledTable>
			<tbody className='oh-mweb-tbody'>
				{operatingDaySchedules.map((dayObj, index) => {
					const localeWeekday =
						localeMap[dayObj.dayOfWeek.toLowerCase()];

					let operationalHrTime;
					if (dayObj.openingTime && dayObj.closingTime)
						operationalHrTime =
							getHumanReadableTime(dayObj.openingTime, lang) +
							' - ' +
							getHumanReadableTime(dayObj.closingTime, lang);
					const isActive =
						isActiveSchedule &&
						isSameWeekday(localeWeekday, true, timezone);

					return (
						<tr
							className={classNames({
								'oh-mweb-tr': true,
								active: isActive,
							})}
							key={index + dayObj.dayOfWeek}
						>
							<td>{localeWeekday}</td>
							<td>
								{dayObj.closed
									? intl.t('CLOSED')
									: operationalHrTime}

								<Conditional if={dayObj.lastEntryTime}>
									<div className='last-entry-time'>
										{intl.t('LAST_ENTRY')}{' '}
										{getHumanReadableTime(
											dayObj.lastEntryTime as string,
										)}
									</div>
								</Conditional>
							</td>
						</tr>
					);
				})}
			</tbody>
		</StyledTable>
	);
}

export default Table;
