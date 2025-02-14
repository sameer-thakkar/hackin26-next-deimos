import type { CSSProperties } from 'react';
import React, { useMemo } from 'react';

import { HeartSVG } from 'Assets/svg/heart';

import dayjs from 'Utils/dayjsUtil';

import Conditional from '../conditional';

import { heartStyles } from './styles';

const HeartAnimation = ({ count = 30 }: { count?: number }) => {
	const today = dayjs();
	const isOnAfterFeb15 = today.isSameOrAfter(dayjs('2025-02-15'), 'day');

	const hearts: {
		id: number;
		left: number;
		delay: number;
		duration: number;
		size: number;
	}[] = useMemo(
		() =>
			[...Array(count)].map((_, i) => ({
				id: i,
				left: (i * 100) / count,
				delay: Math.random() * 3,
				duration: 2 + Math.random() * 2,
				size: 10 + Math.random() * 15,
			})),
		[],
	);

	return (
		<Conditional if={!isOnAfterFeb15}>
			{hearts.map(heart => (
				<div
					key={heart.id}
					className={heartStyles}
					style={
						{
							'--var-left': `${heart.left}%`,
							'--var-delay': `${heart.delay}s`,
							'--var-duration': `${heart.duration}s`,
						} as CSSProperties
					}
				>
					<HeartSVG width={heart.size} height={heart.size} />
				</div>
			))}
		</Conditional>
	);
};

export default HeartAnimation;
