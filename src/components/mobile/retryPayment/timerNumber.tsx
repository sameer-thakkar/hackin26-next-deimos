import { css } from '@headout/pixie/css';

import usePreviousProps from 'Hooks/usePreviousProps';

const timerContainer = (isDesktop: boolean) =>
	css({
		boxShadow: isDesktop
			? 'none'
			: '0px -1px 8px 0px rgba(151, 151, 151, 0.08)',
		backgroundColor: isDesktop ? '#9F6B00' : 'rgba(255, 255, 255, 0.15)',
		border: isDesktop ? '1px solid #CC9600' : '',
		borderRadius: '4px',
		width: '27px',
		height: '24px',
		overflow: 'hidden',
		position: 'relative',
		zIndex: 1,
	});

const timerText = css({
	color: 'semantic.cta.white',
	textStyle: 'Semantics/Heading/Small',
	position: 'absolute',
	width: '100%',
	height: '100%',
	left: 0,
	top: '1.5px',
	transition:
		'transform 1s cubic-bezier(.8, 0, .2, 1), opacity 1s cubic-bezier(.8, 0, .2, 1)',
	textAlign: 'center',
});

const moveOutFrame = css({
	zIndex: 1,
	transform: 'translateY(0)',
	opacity: 1,
	animation: 'timerFadeOutUp 1s forwards',
});

const moveInFrame = css({
	zIndex: 2,
	transform: 'translateY(100%)',
	opacity: 0,
	animation: 'timerFadeInUp 1s forwards',
});

export const TimerNumber = ({
	time,
	isDesktop,
}: {
	time: string | number;
	isDesktop?: boolean;
}) => {
	const prevTime: string | number = usePreviousProps(time);
	const animate = prevTime !== null && prevTime !== time;

	return (
		<div className={timerContainer(!!isDesktop)}>
			{animate && (
				<span key={prevTime} className={`${timerText} ${moveOutFrame}`}>
					{prevTime}
				</span>
			)}
			<span
				key={time}
				className={`${timerText} ${animate ? moveInFrame : ''}`}
			>
				{time}
			</span>
		</div>
	);
};
