import { useRef } from 'react';
import { Transition } from 'react-transition-group';

const defaultAnimationDuration = 300;

const transitionStyles = {
	entering: { transform: 'translateY(0%)', transitionDelay: '100ms' },
	entered: { transform: 'translateY(0%)' },
	exiting: { transform: 'translateY(140%)' },
	exited: { transform: 'translateY(140%)' },
};

interface SlideInAnimateProps {
	in: boolean;
	children: React.ReactNode;
	WrapperComponent?: React.ElementType;
	animateDurationInMS?: number;
	noAnimateOnExit?: boolean;
	wrapperQAMarker?: string;
	additionalStyles?: React.CSSProperties;
}

export function SlideInAnimate({
	in: inProp,
	children,
	WrapperComponent = 'div',
	animateDurationInMS = defaultAnimationDuration,
	noAnimateOnExit = false,
	wrapperQAMarker,
	additionalStyles,
}: SlideInAnimateProps) {
	const nodeRef = useRef(null);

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
							: `transform ${animateDurationInMS}ms cubic-bezier(0.3, 1, 0.7, 1)`,
						...transitionStyles[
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
