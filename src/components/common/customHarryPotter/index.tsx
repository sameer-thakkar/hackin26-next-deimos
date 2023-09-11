import { ClockIcon } from 'Assets/svg/bookingPage';
import { Sandclock } from 'Assets/svg/desktop/sandclock';

import { getHumanReadableTime } from 'Utils/dateUtils';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';
import { strings } from 'Constants/strings';

import {
	Separator,
	ShowPartContainer,
	ShowPartDetails,
	ShowPartDetailsContainer,
	ShowPartDetailsMobile,
	ShowPartOneDetails,
	ShowTimingContainer,
	ShowTimingsContainer,
	ShowTimingsTitle,
	StyledContainerItem,
} from './style';

export const hpPartTwoTime = (startTime: string) =>
	startTime === '14:00:00' ? '19:00:00' : '18:00:00';

export const RenderShowPartDetails = ({ selectedTime }: any) => {
	const partOneShowTime = getHumanReadableTime('14:00:00');
	const partTwoShowTime = partTwoTime(selectedTime);
	return (
		<StyledContainerItem className='align-items-center'>
			<ClockIcon width={'16'} height={'16'} />
			<ShowPartDetails>
				<div>
					{strings.PART_ONE}: {partOneShowTime}
				</div>
				<div>
					{strings.PART_TWO}: {partTwoShowTime}
				</div>
			</ShowPartDetails>
		</StyledContainerItem>
	);
};

export const RenderShowPartDetailsMobile = ({ selectedTime }: any) => {
	const partOneShowTime = getHumanReadableTime(selectedTime);
	const partTwoShowTime = partTwoTime(selectedTime);

	return (
		<ShowPartDetailsContainer>
			<ShowPartOneDetails>
				<ClockIcon width={'14'} height={'14'} />
				<ShowPartDetailsMobile $marginLeft={'0.6rem'}>
					{strings.PART_ONE}: {partOneShowTime}
				</ShowPartDetailsMobile>
			</ShowPartOneDetails>
			<ShowPartDetailsMobile $marginLeft={'2rem'}>
				<div>
					{strings.PART_TWO}: {partTwoShowTime}
				</div>
			</ShowPartDetailsMobile>
		</ShowPartDetailsContainer>
	);
};

export const HpccShowTimingsSection = ({ inventory }: any) => {
	const { startTime } = inventory;

	return (
		<ShowTimingsContainer>
			<ShowTimingsTitle>{strings.SHOW_TIMINGS}</ShowTimingsTitle>
			<ShowTimingContainer>
				<ShowPartContainer>
					<div className='show-part-heading'>
						{strings.PART_ONE}: {getHumanReadableTime(startTime)}
					</div>
					<div className='durationContainer'>
						<Sandclock className='icon' />
						<span className='duration'>
							{strings.DURATION}: 2hr 40min
						</span>
					</div>
				</ShowPartContainer>
				<Separator />
				<ShowPartContainer>
					<div className='show-part-heading'>
						{strings.PART_TWO}: {partTwoTime(startTime)}
					</div>
					<div className='durationContainer'>
						<Sandclock className='icon' />
						<span className='duration'>
							{strings.DURATION}: 2hr 35min
						</span>
					</div>
				</ShowPartContainer>
			</ShowTimingContainer>
		</ShowTimingsContainer>
	);
};

export const partTwoTime = (startTime: string) => {
	return startTime === '14:00:00'
		? getHumanReadableTime('19:00:00')
		: getHumanReadableTime('18:00:00');
};

export const getPartTwoStartTime = (selectedTime: string, tgid: string) => {
	return tgid === HARRY_POTTER_CURSED_CHILD_TGID
		? `& ${partTwoTime(selectedTime)}`
		: '';
};

export const getShowPartTimeString = (selectedTime: string) => {
	const partOneShowTime = getHumanReadableTime(selectedTime);
	const partTwoShowTime = partTwoTime(selectedTime);

	return `${strings.PART_ONE}: ${partOneShowTime} & ${strings.PART_TWO}: ${partTwoShowTime}`;
};
