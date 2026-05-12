import dayjs from 'dayjs';

import { Icon } from '@headout/eevee';
import CalendarCheckmarkStroke from '@headout/onix/web/ui/stroke/CalendarCheckmark';
import CalendarCrossStroke from '@headout/onix/web/ui/stroke/CalendarCross';

import {
	getDurationInDays,
	getDurationInHours,
	getHumanReadableTime,
} from 'Utils/dateUtils';
import type { TIntlAdapter } from 'I18n/types';

import {
	EProductOperatingScheduleStatus,
	type TLongDescriptorData,
	type TProductOperatingScheduleInfo,
} from './interface';

export const getOperatingHoursDescriptorData = (
	scheduleInfo: TProductOperatingScheduleInfo,
	lang: string,
	intl: TIntlAdapter,
): TLongDescriptorData => {
	const { status, openingTime, closingTime, closestOpenDate } = scheduleInfo;

	switch (status) {
		case EProductOperatingScheduleStatus.OPEN:
			return {
				label: intl.t('PPD_OPEN_TODAY'),
				icon: <Icon svg={CalendarCheckmarkStroke} />,
				subtext:
					openingTime && closingTime
						? `${getHumanReadableTime(
								openingTime,
						  )} - ${getHumanReadableTime(closingTime)}`
						: '',
			};
		case EProductOperatingScheduleStatus.OPENS_ON:
			const hoursDifference = dayjs(closestOpenDate).diff(
				dayjs(),
				'hours',
			);

			if (hoursDifference <= 24) {
				return {
					label: intl.t('PPD_OPENS_TOMORROW'),
					icon: <Icon svg={CalendarCrossStroke} />,
					subtext:
						openingTime && closingTime
							? `${getHumanReadableTime(
									openingTime,
							  )} - ${getHumanReadableTime(closingTime)}`
							: '',
				};
			} else if (hoursDifference <= 7 * 24) {
				return {
					label: intl.formatMessage(
						'PPD_OPENS_ON',
						dayjs(closestOpenDate).format('dddd'),
					),
					icon: <Icon svg={CalendarCrossStroke} />,
				};
			}

			return {
				label: intl.formatMessage(
					'PPD_OPENS_ON',
					lang === 'en'
						? dayjs(closestOpenDate).format('YYYY-MM-DD')
						: dayjs(closestOpenDate).format('DD-MM-YYYY'),
				),
				icon: <Icon svg={CalendarCrossStroke} />,
			};
		case EProductOperatingScheduleStatus.CLOSED:
		default:
			return {
				label: intl.t('CLOSED'),
				icon: <Icon svg={CalendarCrossStroke} />,
			};
	}
};

export const getCancellationDescriptorSubtext = (
	cancellationPolicy: { cancellableUpTo: number },
	intl: TIntlAdapter,
) => {
	const { cancellableUpTo } = cancellationPolicy;

	if (cancellableUpTo >= 4320) {
		return intl.formatMessage(
			'FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_DAYS',
			getDurationInDays(cancellableUpTo),
		);
	}
	if (cancellableUpTo === 0) {
		return intl.t('FREE_CANCELLATION_BANNER.CANCELLATION_ANYTIME');
	}
	return intl.formatMessage(
		'FREE_CANCELLATION_BANNER.CANCELLATION_BEFORE_X_HOURS',
		getDurationInHours(cancellableUpTo),
	);
};
