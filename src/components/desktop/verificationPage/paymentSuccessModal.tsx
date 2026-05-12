import React, { memo, useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import { useRouter } from 'next/router';
import type { TPaymentAnimationProps } from 'src/types/paymentVerification';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { getAnimationConfig } from './utils';

interface PaymentSuccessModalProps extends TPaymentAnimationProps {
	children: React.ReactNode;
	amount: number | undefined;
	tgid: string;
}

/**
 * PaymentSuccessModal component
 *
 * This component handles the different payment success screens based on:
 * 1. Payment method (Google Pay, Card, FPX, iDEAL, Apple Pay, PayPal, PayPal Pay Later)
 * 2. Source (Microbrands vs Headout)
 *
 * Timing:
 * - Standard payment methods (Google Pay, Card, FPX, iDEAL): 13.05 seconds
 * - Wallet payment methods (Apple Pay, PayPal, PayPal Pay Later): 11.75 seconds
 * - Headout only: 2.4 seconds
 */

const PaymentSuccessModalComponent: React.FC<PaymentSuccessModalProps> = ({
	children: confirmationContent,
	paymentMethod,
	isFromMBs,
	skipAnimation,
	amount,
	tgid,
}) => {
	const intl = useIntlAdapter();
	const router = useRouter();

	const [showConfirmationContent, setShowConfirmationContent] =
		useState(false);

	// Memoize the animation config to avoid recalculations
	const config = useMemo(
		() => getAnimationConfig(paymentMethod, isFromMBs),
		[],
	);

	// Memoize the animation component to avoid re-renders
	const AnimationComponent = useMemo(() => config.component, []);

	const updatePaymentVerificationQuery = () => {
		const currentQuery = {
			...router.query,
			_pv_state: '1',
		};
		router.replace(
			{
				pathname: router.pathname,
				query: currentQuery,
			},
			undefined,
			{ shallow: true },
		);
	};

	useEffect(() => {
		if (skipAnimation) {
			updatePaymentVerificationQuery();
			return;
		}

		const timer = setTimeout(() => {
			setShowConfirmationContent(true);

			updatePaymentVerificationQuery();
		}, config.delay);

		return () => {
			clearTimeout(timer);
		};
	}, [skipAnimation, config.delay]);

	if (typeof window === 'undefined') return null;

	// Render confirmation content either when skipping animation or after it completes
	if (skipAnimation || showConfirmationContent) {
		return <>{confirmationContent}</>;
	}

	return (
		<>
			<Head>
				<title>{intl.t('CONFIRMATION_PAGE_TITLE')}</title>
			</Head>
			<AnimationComponent
				paymentMethod={paymentMethod}
				skipAnimation={skipAnimation}
				amount={amount}
				tgid={tgid}
			/>
		</>
	);
};

const PaymentSuccessModal = memo(PaymentSuccessModalComponent);

export default PaymentSuccessModal;
