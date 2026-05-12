import React, { memo, useEffect, useRef, useState } from 'react';
import Head from 'next/head';

import type { ColorCombination } from 'Components/desktop/verificationPage/components/animatedCanvasBackground';
import { StandardPaymentConfirmationBranding } from 'Components/desktop/verificationPage/components/standardPaymentSuccessBranding';
import { PaymentVerificationLayoutWithLoader } from 'Components/desktop/verificationPage/loaderAndLayout';

import { useAnimationLoaderTimer } from 'Hooks/payment/verification/useAnimationLoaderTimer';
import { usePlayAudio } from 'Hooks/usePlayAudio';
import { AUDIO_ASSETS } from 'Utils/audio';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import type { AnimationComponentProps } from './utils';

/**
 * Standard Payment Success Screen
 *
 * Used for MBs flow with the following payment methods:
 * - Google Pay (non-3DS & 3DS)
 * - Card (non-3DS & 3DS)
 * - FPX
 * - iDEAL
 * - PayPal
 * - PayPal Pay Later
 * Total animation duration: 10.65s + 2.4s = 13.05s
 */
const StandardPaymentSuccessScreenComponent = ({
	paymentMethod,
	skipAnimation = false,
	amount,
	tgid = '',
}: AnimationComponentProps) => {
	const intl = useIntlAdapter();
	const containerRef = useRef<HTMLDivElement>(null);
	const [colorCombination, setColorCombination] =
		useState<ColorCombination>('default');

	// Track animation loader timer
	useAnimationLoaderTimer({
		ref: containerRef,
		paymentType: paymentMethod,
		skipAnimation,
		amount,
		tgid,
	});

	// Play success audio after 10650ms
	usePlayAudio({
		audioPath: AUDIO_ASSETS.VERIFICATION.SUCCESS,
		delay: 10650,
		volume: 1,
	});

	useEffect(() => {
		const timer = setTimeout(() => {
			setColorCombination('success');
		}, 10650);

		return () => clearTimeout(timer);
	}, []);

	return (
		<div ref={containerRef}>
			<Head>
				<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
			</Head>
			<PaymentVerificationLayoutWithLoader
				pageType='confirmation'
				colorCombination={colorCombination}
			>
				<StandardPaymentConfirmationBranding />
			</PaymentVerificationLayoutWithLoader>
		</div>
	);
};

export const StandardPaymentSuccessScreen = memo(
	StandardPaymentSuccessScreenComponent,
);
