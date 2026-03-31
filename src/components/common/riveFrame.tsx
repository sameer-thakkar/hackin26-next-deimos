import { useEffect } from 'react';
import type { UseRiveOptions, UseRiveParameters } from '@rive-app/react-canvas';
import { Alignment, Fit, Layout, useRive } from '@rive-app/react-canvas';

type RiveFrameProps = UseRiveParameters & {
	className?: string;
	riveHookOptions?: Partial<UseRiveOptions>;
};

const RiveFrame = ({
	className,
	src,
	layout,
	riveHookOptions,
	...rest
}: RiveFrameProps) => {
	const { rive, RiveComponent } = useRive(
		{
			src,
			layout:
				layout ??
				new Layout({
					fit: Fit.Cover,
					alignment: Alignment.TopCenter,
				}),
			autoplay: true,
			...rest,
		},
		riveHookOptions,
	);

	useEffect(() => {
		return () => rive?.cleanup();
	}, [rive]);
	return <RiveComponent className={className} />;
};

export default RiveFrame;
