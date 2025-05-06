import { memo, useMemo } from 'react';
import dayjs from 'dayjs';

import { strings } from '@headout/aqua';
import { Box, Icon, Text } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Clock from '@headout/onix/web/ui/stroke/Clock';

import { styles } from '../styles';

export const CurrentBookingStrip = memo(
	({
		originalDate,
		originalTime,
	}: {
		originalDate: string;
		originalTime: string;
	}) => {
		const date = useMemo(() => {
			return dayjs(`${originalDate}T${originalTime}`).format(
				'dddd, MMMM DD, YYYY',
			);
		}, [originalDate, originalTime]);

		const time = useMemo(() => {
			return dayjs(`${originalDate}T${originalTime}`).format('hh:mma');
		}, [originalDate, originalTime]);

		return (
			<Box className={styles.currentBookingStripWrapper}>
				<Text className={styles.currentBookingText}>
					{strings.RESCHEDULE_PAGE.CURRENT_DETAILS}
				</Text>
				<Box display='flex' flexDirection='column' gap={8}>
					<Box display='flex' gap={6}>
						<Icon svg={Calendar} width={16} />
						<Text textStyle={'Semantics/UI Label/Regular'}>
							{date}
						</Text>
					</Box>
					<Box display='flex' gap={6}>
						<Icon svg={Clock} width={16} />
						<Text textStyle={'Semantics/UI Label/Regular'}>
							{time}
						</Text>
					</Box>
				</Box>
			</Box>
		);
	},
);
