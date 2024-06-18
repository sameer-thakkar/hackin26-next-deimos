import { useRef } from 'react';
import { Transition } from 'react-transition-group';

const defaultAnimationDuration = 300;
const defaultTimingFunction = 'cubic-bezier(0.3, 1, 0.7, 1)';

const transitionStyles = (enterTransitionDelayString = '100ms') => ({
	entering: {
		transform: 'translateY(0%)',
		transitionDelay: enterTransitionDelayString,
	},
	entered: { transform: 'translateY(0%)' },
	exiting: { transform: 'translateY(140%)' },
	exited: { transform: 'translateY(140%)' },
});

interface SlideInAnimateProps {
	in: boolean;
	children: React.ReactNode;
	WrapperComponent?: React.ElementType;
	animateDurationInMS?: number;
	noAnimateOnExit?: boolean;
	wrapperQAMarker?: string;
	additionalStyles?: React.CSSProperties;
	enterTransitionDelayString?: string;
	timingFunction?: string;
}

export function SlideInAnimate({
	in: inProp,
	children,
	WrapperComponent = 'div',
	animateDurationInMS = defaultAnimationDuration,
	timingFunction = defaultTimingFunction,
	noAnimateOnExit = false,
	wrapperQAMarker,
	additionalStyles,
	enterTransitionDelayString,
}: SlideInAnimateProps) {
	const nodeRef = useRef(null);

	const transitionStylesWithDelay = transitionStyles(
		enterTransitionDelayString,
	);

	return (
		<Transition nodeRef={nodeRef} in={inProp} timeout={animateDurationInMS}>
			{state => (
				<WrapperComponent
					data-qa-marker={wrapperQAMarker}
					ref={nodeRef}
					style={{
						...additionalStyles,
						transition: noAnimateOnExit
							? ''
							: `transform ${animateDurationInMS}ms ${timingFunction}`,
						...(transitionStylesWithDelay as any)[
							state as keyof typeof transitionStyles
						],
					}}
				>
					{children}
				</WrapperComponent>
			)}
		</Transition>
	);
}
