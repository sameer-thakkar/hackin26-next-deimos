import React from 'react';

import Conditional from 'Components/common/conditional';
import type { SlideOutAndDeleteWrapperProps } from 'Components/common/slideOutAndDeleteWrapper/interface';
import { DummyComponent } from 'Components/common/slideOutAndDeleteWrapper/styles';

const SlideOutAndDeleteWrapper = ({
	children,
	isDeleted,
	targetRef,
	transformDuration,
	transformTo,
	transformTimingFunction,
	transformDelay = '',
	slidDuration,
	slidTimingFunction,
	slidDelay,
	additionHeightForDummy = 0,
	animateHeight = false,
}: SlideOutAndDeleteWrapperProps) => {
	const slideOutAnimation = () => {
		if (!targetRef) return;
		if (!targetRef.current) return;
		targetRef.current.style.position = 'absolute';
		targetRef.current.style.transitionProperty = 'transform';
		targetRef.current.style.transitionDuration = transformDuration;
		targetRef.current.style.transitionTimingFunction =
			transformTimingFunction;
		targetRef.current.style.transitionDelay = transformDelay;
		targetRef.current.style.transform = transformTo;
	};
	if (isDeleted) slideOutAnimation();

	return (
		<>
			{children}
			<Conditional if={isDeleted && animateHeight}>
				<DummyComponent
					$height={
						(targetRef.current?.clientHeight ?? 0) +
						additionHeightForDummy
					}
					slidDuration={slidDuration}
					slidTimingFunction={slidTimingFunction}
					slidDelay={slidDelay ?? transformDuration}
				/>
			</Conditional>
		</>
	);
};

export default SlideOutAndDeleteWrapper;
