import { useRef } from 'react';
import { Transition } from 'react-transition-group';

const animationDurationInMS = 300;

const transitionStyles = {
	entering: { opacity: 1 },
	entered: { opacity: 1 },
	exiting: { opacity: 0 },
	exited: { opacity: 0 },
};

interface FadeInAnimateProps {
	in: boolean;
	children: React.ReactNode;
	WrapperComponent?: React.ElementType;
	animateDuration?: number;
	noAnimateOnExit?: boolean;
	wrapperQAMarker?: string;
}

export function FadeInAnimate({
	in: inProp,
	children,
	WrapperComponent = 'div',
	animateDuration = animationDurationInMS,
	noAnimateOnExit = false,
	wrapperQAMarker,
}: FadeInAnimateProps) {
	const nodeRef = useRef(null);

	return (
		<Transition
			nodeRef={nodeRef}
			in={inProp}
			timeout={animateDuration}
			mountOnEnter
			unmountOnExit
		>
			{state => (
				<WrapperComponent
					data-qa-marker={wrapperQAMarker}
					ref={nodeRef}
					style={{
						transition: noAnimateOnExit
							? ''
							: `opacity ${animateDuration}ms cubic-bezier(0.3, 1, 0.7, 1)`,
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
