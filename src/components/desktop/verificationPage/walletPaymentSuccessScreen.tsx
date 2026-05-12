import React, { memo, useEffect, useRef, useState } from 'react';
import Head from 'next/head';

import { Box } from '@headout/eevee';

import { useAnimationLoaderTimer } from 'Hooks/payment/verification/useAnimationLoaderTimer';
import { usePlayAudio } from 'Hooks/usePlayAudio';
import { AUDIO_ASSETS } from 'Utils/audio';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { ColorCombination } from './components/animatedCanvasBackground';
import { AnimatedCanvasBackground } from './components/animatedCanvasBackground';
import { WalletPaymentConfirmationBranding } from './components/walletPaymentSuccessBranding';
import { safeAreaInsetStyles } from './styles';
import type { AnimationComponentProps } from './utils';

/**
 * Wallet Payment Success Screen
 *
 * Used for Microbrand flow with the following payment methods:
 * - Apple Pay
 * - Revolut Pay
 * Total animation duration: [9.75s + 2s = 11.75s]
 */
const WalletPaymentSuccessScreenComponent = ({
	paymentMethod,
	skipAnimation = false,
	amount,
	tgid = '',
}: AnimationComponentProps) => {
	const intl = useIntlAdapter();
	const containerRef = useRef(null);
	const [colorCombination, setColorCombination] =
		useState<ColorCombination>('success');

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
		delay: 50,
		volume: 1,
	});

	useEffect(() => {
		const timer = setTimeout(() => {
			setColorCombination('default');
		}, 2450);

		return () => clearTimeout(timer);
	}, []);

	return (
		<>
			<Head>
				<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
			</Head>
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
				ref={containerRef}
				style={safeAreaInsetStyles}
			>
				<WalletPaymentConfirmationBranding />
				<AnimatedCanvasBackground colorCombination={colorCombination} />
			</Box>
		</>
	);
};

export const WalletPaymentSuccessScreen = memo(
	WalletPaymentSuccessScreenComponent,
);
