import { useEffect } from 'react';
import type { UseRiveParameters } from '@rive-app/react-canvas';
import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas';

const RiveFrame = ({
	className,
	src,
	...rest
}: UseRiveParameters & { className?: string }) => {
	const { rive, RiveComponent } = useRive({
		src,
		layout: new Layout({
			fit: Fit.Contain,
			alignment: Alignment.TopCenter,
		}),
		autoplay: true,
		...rest,
	});

	useEffect(() => {
		return () => rive?.cleanup();
	}, [rive]);
	return <RiveComponent className={className} />;
};

export default RiveFrame;
