import { ClockIcon } from 'Assets/svg/bookingPage';
import { Sandclock } from 'Assets/svg/desktop/sandclock';

import { getHumanReadableTime } from 'Utils/dateUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { HARRY_POTTER_CURSED_CHILD_TGID } from 'Constants/constants';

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

const RenderShowPartDetails = ({ selectedTime }: any) => {
	const intl = useIntlAdapter();
	const partOneShowTime = getHumanReadableTime('14:00:00');
	const partTwoShowTime = partTwoTime(selectedTime);
	return (
		<StyledContainerItem className='align-items-center'>
			<ClockIcon width={'16'} height={'16'} />
			<ShowPartDetails>
				<div>
					{intl.t('PART_ONE')}: {partOneShowTime}
				</div>
				<div>
					{intl.t('PART_TWO')}: {partTwoShowTime}
				</div>
			</ShowPartDetails>
		</StyledContainerItem>
	);
};

const RenderShowPartDetailsMobile = ({ selectedTime }: any) => {
	const intl = useIntlAdapter();
	const partOneShowTime = getHumanReadableTime(selectedTime);
	const partTwoShowTime = partTwoTime(selectedTime);

	return (
		<ShowPartDetailsContainer>
			<ShowPartOneDetails>
				<ClockIcon width={'14'} height={'14'} />
				<ShowPartDetailsMobile $marginLeft={'0.6rem'}>
					{intl.t('PART_ONE')}: {partOneShowTime}
				</ShowPartDetailsMobile>
			</ShowPartOneDetails>
			<ShowPartDetailsMobile $marginLeft={'2rem'}>
				<div>
					{intl.t('PART_TWO')}: {partTwoShowTime}
				</div>
			</ShowPartDetailsMobile>
		</ShowPartDetailsContainer>
	);
};

export const HpccShowTimingsSection = ({ inventory }: any) => {
	const intl = useIntlAdapter();
	const { startTime } = inventory;

	return (
		<ShowTimingsContainer>
			<ShowTimingsTitle>{intl.t('SHOW_TIMINGS')}</ShowTimingsTitle>
			<ShowTimingContainer>
				<ShowPartContainer>
					<div className='show-part-heading'>
						{intl.t('PART_ONE')}: {getHumanReadableTime(startTime)}
					</div>
					<div className='durationContainer'>
						<Sandclock className='icon' />
						<span className='duration'>
							{intl.t('DURATION')}: 2hr 40min
						</span>
					</div>
				</ShowPartContainer>
				<Separator />
				<ShowPartContainer>
					<div className='show-part-heading'>
						{intl.t('PART_TWO')}: {partTwoTime(startTime)}
					</div>
					<div className='durationContainer'>
						<Sandclock className='icon' />
						<span className='duration'>
							{intl.t('DURATION')}: 2hr 35min
						</span>
					</div>
				</ShowPartContainer>
			</ShowTimingContainer>
		</ShowTimingsContainer>
	);
};

const partTwoTime = (startTime: string) => {
	return startTime === '14:00:00'
		? getHumanReadableTime('19:00:00')
		: getHumanReadableTime('18:00:00');
};

const getPartTwoStartTime = (selectedTime: string, tgid: string) => {
	return tgid === HARRY_POTTER_CURSED_CHILD_TGID
		? `& ${partTwoTime(selectedTime)}`
		: '';
};

export const getShowPartTimeString = (
	selectedTime: string,
	t: TIntlAdapter['t'],
) => {
	const partOneShowTime = getHumanReadableTime(selectedTime);
	const partTwoShowTime = partTwoTime(selectedTime);

	return `${t('PART_ONE')}: ${partOneShowTime} & ${t(
		'PART_TWO',
	)}: ${partTwoShowTime}`;
};
