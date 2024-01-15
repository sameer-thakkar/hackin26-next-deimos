import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import { getFontDetailsByLabel } from '@headout/aer';

import RenderOneOf from 'Components/common/renderOneOf';
import OhDwebTable from 'Components/desktop/operatingHoursTable/table';
import type {
	TOperatingDaySchedule,
	TOperatingOpenDay,
} from 'Components/desktop/operatingHoursTable/type';
import OhMwebTable from 'Components/mobile/operatingHoursTable/table';

import { ClockIcon } from 'Assets/svg/bookingPage';
import { CloseIcon } from 'Assets/svg/checkout/CloseIcon';

import {
	countNoOfDaysFromToday,
	getHumanReadableTime,
	getWeekdayLocaleMap,
} from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import PlatformUtils from 'Utils/platformUtils';

import { CALENDAR_CONSTS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LSpan from '../localizedTags/localizedSpan';
import Modal from '../modal';

const PopUpSlide = dynamic(() => import('Components/mobile/popUpSlide'));

const StyledDrawerContainer = styled.div`
	tbody {
		padding: 2.4rem 2.4rem 3.2rem;

		tr {
			gap: 4.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
			&.active {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
			}
			td {
				&:last-child {
					.last-entry-time {
						margin-top: 0.2rem;
						${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
					}
				}
			}
		}
	}
	.drawer-header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 1.6rem 2.4rem;
		border-bottom: 1px solid ${colors.GREY.E2};
		color: ${colors.GREY_DS.G2};
		.poi-name {
			color: ${colors.GREY_DS.G3};
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		}
		.oh-name {
			color: ${colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
		.close-btn {
			padding: 0.5rem 0 0.5rem 0.5rem;
		}
	}
`;
const StyledOHButton = styled.button`
	display: flex;
	align-items: center;
	margin-top: 0.8rem;
	text-decoration-line: underline;
	color: ${colors.GREY_DS.G4};
	text-align: left;

	svg {
		width: 1.6rem;
		height: 1.6rem;
		margin-right: 0.6rem;
		display: inline;
		path {
			stroke: ${colors.GREY_DS.G4};
		}
	}

	.open-tag {
		margin-bottom: 0.1rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
	}
`;
const ModalWrapper = styled.div`
	.core-modal-container {
		background: rgba(0, 0, 0, 0.4);
		.core-modal-content {
			min-width: auto;
			min-height: auto;
			border-radius: 0.8rem;
			.operating-hours-modal {
				.modal-header {
					display: flex;
					justify-content: space-between;
					align-items: center;
					padding: 1.2rem 2.4rem;
					border-bottom: 1px solid #e2e2e2;
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
					color: ${colors.GREY_DS.G2};
				}
				tbody {
					padding: 1.6rem 2.4rem 2.4rem;
				}
			}
		}
	}
`;

const OpenTag = ({
	currentDaySchedule,
}: {
	currentDaySchedule: TOperatingOpenDay;
}) => {
	return (
		<span className='open-tag'>
			{strings.formatString(
				strings.OPEN_TODAY,
				getHumanReadableTime(currentDaySchedule.openingTime),
				getHumanReadableTime(currentDaySchedule.closingTime),
			)}
		</span>
	);
};

const ClosedTag = ({
	nextDaySchedule,
	lang,
}: {
	nextDaySchedule?: TOperatingOpenDay;
	lang?: string;
}) => {
	const localeMap = useMemo(
		() => getWeekdayLocaleMap({ currentLang: lang }),
		[lang],
	);

	return (
		<>
			{strings.CLOSED}
			{nextDaySchedule?.openingTime &&
				' • ' +
					strings.formatString(
						strings.OPENS_ON,
						localeMap[nextDaySchedule.dayOfWeek.toLowerCase()],
						getHumanReadableTime(nextDaySchedule.openingTime),
					)}
		</>
	);
};

const OperatingHourTag = ({
	operatingDaySchedules,
	scheduleEndDate,
	poiName,
	lang,
}: {
	operatingDaySchedules: TOperatingDaySchedule[];
	scheduleEndDate: string;
	poiName: string;
	lang?: string;
}) => {
	const [showOhTable, setShowOhTable] = useState(false);

	const handleClose = () => {
		setShowOhTable(false);
	};

	const currentDayScheduleIndex = operatingDaySchedules.findIndex(
		(day: any) =>
			day.dayOfWeek.toLowerCase() ===
			dayjs().locale('en').format('dddd').toLowerCase(),
	);
	const currentDaySchedule = operatingDaySchedules[currentDayScheduleIndex];
	let nextDaySchedule;
	if (currentDaySchedule.closed) {
		const endDateLimit =
			countNoOfDaysFromToday(scheduleEndDate) + currentDayScheduleIndex;
		let nextDayIndex = currentDayScheduleIndex;

		// CALENDAR_CONSTS.TOTAL_WEEK_DAYS * 2 - 1 is equal to 13 & it's to avoid infinite loop & only loop once (max 7 days)
		// endDateLimit is to stop searching for the next open day out of the scheduleEndDate bound
		while (
			operatingDaySchedules[nextDayIndex % 7].closed &&
			nextDayIndex < endDateLimit &&
			nextDayIndex < CALENDAR_CONSTS.TOTAL_WEEK_DAYS * 2 - 1
		)
			nextDayIndex++;

		nextDaySchedule = operatingDaySchedules[
			nextDayIndex % CALENDAR_CONSTS.TOTAL_WEEK_DAYS
		] as TOperatingOpenDay;
	}
	const isMobile = !PlatformUtils.isDesktop();

	return (
		<>
			<StyledOHButton
				className='oh-tag'
				onClick={() => setShowOhTable(true)}
			>
				<ClockIcon role='img' aria-hidden='true' />
				<RenderOneOf
					positionalConditions={[
						!currentDaySchedule.closed,
						currentDaySchedule.closed,
					]}
				>
					{currentDaySchedule && (
						<OpenTag
							currentDaySchedule={
								currentDaySchedule as TOperatingOpenDay
							}
						/>
					)}

					<ClosedTag nextDaySchedule={nextDaySchedule} lang={lang} />
				</RenderOneOf>
			</StyledOHButton>
			<RenderOneOf positionalConditions={[isMobile, !isMobile]}>
				<PopUpSlide
					visible={showOhTable}
					ContainerClassName='confirmation-popup-content language-popup-content'
					allowTouchEvents
					fullHeight={false}
					onClose={handleClose}
				>
					<StyledDrawerContainer>
						<div className='drawer-header'>
							<div>
								<LSpan className='block poi-name'>
									{poiName}
								</LSpan>
								<LSpan className='block oh-name'>
									{strings.OPERATING_HOURS}
								</LSpan>
							</div>
							<button className='close-btn' onClick={handleClose}>
								<CloseIcon className='close-icon' />
							</button>
						</div>
						<OhMwebTable
							operatingDaySchedules={operatingDaySchedules}
							isActiveSchedule={true}
							lang={lang}
						/>
					</StyledDrawerContainer>
				</PopUpSlide>
				<ModalWrapper onClick={handleClose}>
					<Modal open={showOhTable}>
						<div className='operating-hours-modal'>
							<div className='modal-header'>
								<LSpan className='block'>
									{poiName}: {strings.OPERATING_HOURS}
								</LSpan>
								<button onClick={handleClose}>
									<CloseIcon className='close-icon' />
								</button>
							</div>
							<OhDwebTable
								operatingDaySchedules={operatingDaySchedules}
								isActiveSchedule={true}
								lang={lang}
							/>
						</div>
					</Modal>
				</ModalWrapper>
			</RenderOneOf>
		</>
	);
};

export default OperatingHourTag;
