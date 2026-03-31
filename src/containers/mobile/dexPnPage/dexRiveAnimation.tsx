import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Alignment, Fit, Layout } from '@rive-app/react-canvas';

import { DEX_RIVE_ANIMATION_SRC } from './constants';
import { dexRiveAnimationHostStyles, dexRiveAnimationStyles } from './styles';

const RiveFrame = dynamic(
	() =>
		import(
			/* webpackChunkName: "rive-frame" */ 'Components/common/riveFrame'
		),
	{
		ssr: false,
	},
);

const DexRiveAnimation = () => {
	const layout = useMemo(
		() =>
			new Layout({
				fit: Fit.Contain,
				alignment: Alignment.Center,
			}),
		[],
	);

	return (
		<div className={dexRiveAnimationStyles}>
			<RiveFrame
				src={DEX_RIVE_ANIMATION_SRC}
				layout={layout}
				stateMachines='stateMachine'
				artboard='Artboard'
				enableRiveAssetCDN
				className={dexRiveAnimationHostStyles}
				riveHookOptions={{
					shouldUseIntersectionObserver: false,
					shouldResizeCanvasToContainer: true,
				}}
			/>
		</div>
	);
};

export default DexRiveAnimation;
