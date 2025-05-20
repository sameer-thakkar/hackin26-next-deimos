import { useEffect, useRef, useState } from 'react';

import { Text } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import useOnScreen from 'Hooks/useOnScreen';

import { strings } from 'Constants/strings';

import { TimerNumber } from '../timerNumber';

const timerWrapper = css({
	display: 'flex',
	justifyContent: 'space-between',
	alignItems: 'center',
	paddingLeft: 'space.12',
	paddingRight: 'space.12',
	paddingTop: 'space.8',
	paddingBottom: 'space.16',
	position: 'relative',
	top: 'space.8',
	borderTopLeftRadius: '12px',
	borderTopRightRadius: '12px',
	background: `linear-gradient(90deg, #322D1A -20.89%, #222 32.92%, #262520 64.19%, #322D1A 114.36%)`,
	boxShadow:
		'0px 1px 6px 1px rgba(17, 17, 17, 0.04), 0px 1px 4px 0px rgba(17, 17, 17, 0.02)',
	border: '1px solid rgba(240, 240, 240, 1)',
});

const timerLayout = css({
	display: 'flex',
	justifyContent: 'center',
	alignItems: 'center',
	gap: '2px',
});

const timerWrapperSticky = cx(
	timerWrapper,
	css({
		borderTopLeftRadius: '0',
		borderTopRightRadius: '0',
		position: 'sticky',
		top: '56px',
		zIndex: 101,
		paddingBottom: 'space.8',
		marginBottom: '-40px',
		animation: `slideDownAnimationFrame 400ms cubic-bezier(0, 0, 1, 1)`,
		boxShadow: 'revert',
		border: 'revert',
	}),
);

const initialState = 15 * 60;

export const useTimer = () => {
	const [timeLeft, setTimeLeft] = useState(initialState);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const wrapperRef = useRef<HTMLDivElement | null>(null);
	const shouldRenderStickyTimer = useRef(false);
	const isInView = useOnScreen({
		ref: wrapperRef,
		options: {
			threshold: 1,
		},
	});

	useEffect(() => {
		if (timeLeft <= 0) {
			return setTimeLeft(initialState);
		}

		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}

		timeoutRef.current = setTimeout(() => {
			setTimeLeft(prev => prev - 1);
		}, 1000);

		return () => {
			if (timeoutRef.current) {
				clearTimeout(timeoutRef.current);
			}
		};
	}, [timeLeft]);

	useEffect(() => {
		if (isInView) {
			shouldRenderStickyTimer.current = true;
		}
	}, [isInView]);

	const minutes = String(Math.floor(timeLeft / 60)).padStart(2, '0');
	const seconds = String(timeLeft % 60).padStart(2, '0');

	const timerEl = (
		<>
			<Text
				textStyle='Semantics/UI Label/Regular (Heavy)'
				color='semantic.cta.white'
			>
				{strings.RETRY_PAYMENT.SPOT_RESERVED}
			</Text>
			<div className={timerLayout}>
				<TimerNumber time={minutes} />
				<div>:</div>
				<TimerNumber time={seconds} />
			</div>
		</>
	);

	return {
		itineraryTimer: (
			<div className={timerWrapper} ref={wrapperRef}>
				{timerEl}
			</div>
		),
		stickyTimer: (
			<>
				{!isInView && shouldRenderStickyTimer.current && (
					<div className={timerWrapperSticky}>{timerEl}</div>
				)}
			</>
		),
		minutes,
		seconds,
	};
};
