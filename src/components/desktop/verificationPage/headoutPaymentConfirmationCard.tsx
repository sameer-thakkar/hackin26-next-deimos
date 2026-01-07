import React, { memo, useRef } from 'react';

import { Box } from '@headout/eevee';

import { useAnimationLoaderTimer } from 'Hooks/payment/verification/useAnimationLoaderTimer';
import { usePlayAudio } from 'Hooks/usePlayAudio';
import { AUDIO_ASSETS } from 'Utils/audio';

import { AnimatedCanvasBackground } from './components/animatedCanvasBackground';
import { PaymentConfirmationCard } from './components/paymentConfirmationCard';
import { headoutPaymentSuccessIconAnimationStyles } from './components/paymentConfirmationCard/style';
import { safeAreaInsetStyles } from './styles';
import type { AnimationComponentProps } from './utils';

/**
 * HeadoutPaymentConfirmationCard component
 *
 * This component returns PaymentConfirmationCard only for users coming through headout (non-microbrand)
 */
const HeadoutPaymentConfirmationCardComponent = ({
	paymentMethod,
	skipAnimation = false,
	amount,
	tgid = '',
}: AnimationComponentProps) => {
	const containerRef = useRef(null);

	// Track animation loader timer
	useAnimationLoaderTimer({
		ref: containerRef,
		paymentType: paymentMethod,
		skipAnimation,
		amount,
		tgid,
	});

	// Play success audio with delay
	usePlayAudio({
		audioPath: AUDIO_ASSETS.VERIFICATION.SUCCESS,
		delay: 0,
		volume: 1,
	});

	return (
		<Box
			as='div'
			position='fixed'
			top={0}
			left={0}
			right={0}
			bottom={0}
			background='white'
			zIndex={1000}
			height='100dvh'
			width='100vw'
			display='flex'
			alignItems='center'
			justifyContent='center'
			ref={containerRef}
			style={safeAreaInsetStyles}
		>
			<Box as='div' maxHeight='calc(100dvh - 487.119px)' zIndex={2}>
				<PaymentConfirmationCard
					animationClassName={
						headoutPaymentSuccessIconAnimationStyles
					}
				/>
			</Box>
			<AnimatedCanvasBackground colorCombination={'success'} />
		</Box>
	);
};

export const HeadoutPaymentConfirmationCard = memo(
	HeadoutPaymentConfirmationCardComponent,
);
