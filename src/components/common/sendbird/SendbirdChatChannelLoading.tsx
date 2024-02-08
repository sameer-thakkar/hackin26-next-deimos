import React, { useEffect, useRef } from 'react';

import { strings } from 'Constants/strings';

// eslint-disable-next-line import/extensions
import FluffyMascotLoaderLottie from './assets/lottie/FluffyLoading.json';
import { SBLoadingContainer } from './styles';

export const SendbirdChatChannelLoading: React.FC = () => {
	const lottieContainerRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		import('lottie-web').then(lottie => {
			const animation = lottie.default.loadAnimation({
				renderer: 'svg',
				rendererSettings: { preserveAspectRatio: 'xMidYMid' },
				loop: true,
				autoplay: true,
				animationData: FluffyMascotLoaderLottie,
				container: lottieContainerRef.current!,
			});

			return () => {
				animation.destroy();
			};
		});
	}, []);

	return (
		<SBLoadingContainer>
			<div className='mascot-lottie' ref={lottieContainerRef} />
			<p className='fluffy-loading'>{strings.SENDBIRD.FLUFFY_LOADING}</p>
		</SBLoadingContainer>
	);
};
