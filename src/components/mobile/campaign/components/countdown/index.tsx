import React, { useEffect, useState } from 'react';

import { Text } from '@headout/eevee';

import { countdown } from 'Components/mobile/campaign/components/countdown/styles';
import type { TCountdownProps } from 'Components/mobile/campaign/components/countdown/types';

import { TIME } from 'Constants/constants';

const Countdown: React.FC<TCountdownProps> = ({
	endTime,
	onComplete,
	theme,
}) => {
	const [timeLeft, setTimeLeft] = useState<number>(0);
	const styles = countdown({ theme });

	useEffect(() => {
		const calculateTimeLeft = () => {
			const difference = endTime - Date.now();
			return Math.max(0, difference);
		};

		// Initial calculation
		setTimeLeft(calculateTimeLeft());

		// Update every second
		const timer = setInterval(() => {
			const remaining = calculateTimeLeft();
			setTimeLeft(remaining);

			if (remaining === 0) {
				clearInterval(timer);
				onComplete?.();
			}
		}, TIME.IN_SECONDS);

		return () => clearInterval(timer);
	}, [endTime, onComplete]);
	const hours = Math.floor(timeLeft / TIME.IN_HOURS)
		.toString()
		.padStart(2, '0');
	const minutes = Math.floor((timeLeft % TIME.IN_HOURS) / TIME.IN_MINUTES)
		.toString()
		.padStart(2, '0');
	const seconds = Math.floor((timeLeft % TIME.IN_MINUTES) / TIME.IN_SECONDS)
		.toString()
		.padStart(2, '0');

	return (
		<div className={styles.root}>
			<Text as='p' className={styles.text}>
				{hours}
			</Text>
			<Text as='p'>:</Text>
			<Text as='p' className={styles.text}>
				{minutes}
			</Text>
			<Text as='p'>:</Text>
			<Text as='p' className={styles.text}>
				{seconds}
			</Text>
		</div>
	);
};

export default Countdown;
