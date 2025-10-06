import React, { useCallback, useEffect, useRef } from 'react';

import { css } from '@headout/pixie/css';

import SkeletonLoader from 'Components/common/skeletonLoader';

import { useVisibilityTracking } from 'Hooks/useVisibilityTracking';
import { trackEvent } from 'Utils/analytics';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import { PAYMENT_METHOD } from 'Constants/constants';

// Desktop styles
const desktopShimmerContainer = css({
	width: '100%',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.24',
});

const fieldContainer = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.8',
});

const rowContainer = css({
	display: 'flex',
	flexDirection: 'row',
	gap: 'space.24',
});

const flexItem = css({
	flex: 1,
});

// Mobile styles
const mobileShimmerContainer = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.12',
	backgroundColor: '#ffffff',
});

interface PaymentFieldShimmerProps {
	isMobile?: boolean;
	showLoader: boolean;
	paymentGatewayType?: string;
	paymentSDKType?: string;
}

export const CardPaymentFieldLoader = ({
	isMobile = false,
	showLoader = false,
	paymentGatewayType,
	paymentSDKType,
}: PaymentFieldShimmerProps) => {
	const loaderRef = useRef<HTMLDivElement>(null);
	const hasTrackedRef = useRef<boolean>(false);

	// Track visibility using intersection observer
	const { totalVisibleTime } = useVisibilityTracking({
		ref: loaderRef,
		isVisible: showLoader,
	});

	const sendVisibilityEvent = useCallback(() => {
		if (totalVisibleTime > 0 && !hasTrackedRef.current) {
			hasTrackedRef.current = true;

			trackEvent({
				eventName: 'Skeleton Loader Visible',
				[ANALYTICS_PROPERTIES.PAYMENT_TYPE]: PAYMENT_METHOD.CARD,
				[ANALYTICS_PROPERTIES.LOAD_TIME]: totalVisibleTime,
				...(paymentGatewayType && {
					[ANALYTICS_PROPERTIES.PAYMENT_GATEWAY_TYPE]:
						paymentGatewayType,
				}),
				...(paymentSDKType && {
					[ANALYTICS_PROPERTIES.PAYMENT_SDK_TYPE]: paymentSDKType,
				}),
				Component: 'Card Payment',
			});
		}
	}, [totalVisibleTime, paymentGatewayType, paymentSDKType]);

	// Send analytics event when loader becomes hidden or component unmounts
	useEffect(() => {
		// Normal case: loader becomes hidden
		if (!showLoader) {
			sendVisibilityEvent();
		}

		// Cleanup: Track on unmount if loader was still visible
		return () => {
			if (showLoader) {
				sendVisibilityEvent();
			}
		};
	}, [showLoader, sendVisibilityEvent]);

	if (!showLoader) return null;

	if (isMobile) {
		return (
			<div ref={loaderRef} className={mobileShimmerContainer}>
				{/* Card number field with helper */}
				<MobileFieldGroup helperWidth='48.2%' />

				{/* Expiry and CVV row */}
				<div
					className={css({
						display: 'flex',
						gap: 'space.12',
					})}
				>
					<MobileShimmerBox height='56px' width='57.8%' />
					<MobileShimmerBox height='56px' width='38.2%' />
				</div>

				{/* Cardholder name field */}
				<MobileShimmerBox height='56px' />
			</div>
		);
	}

	return (
		<div ref={loaderRef} className={desktopShimmerContainer}>
			{/* Card number field */}
			<FieldGroup
				labelWidth='53%'
				inputWidth='100%'
				helperWidth='34.5%'
			/>

			{/* Expiry and CVV row */}
			<div className={rowContainer}>
				<div className={flexItem}>
					<FieldGroup labelWidth='45%' inputWidth='100%' />
				</div>
				<div className={flexItem}>
					<FieldGroup labelWidth='45%' inputWidth='100%' />
				</div>
			</div>

			{/* Cardholder name field */}
			<FieldGroup labelWidth='53%' inputWidth='100%' />
		</div>
	);
};

const ShimmerLabel = ({ width }: { width: string }) => (
	<SkeletonLoader width={width} height='20px' borderRadius='6px' />
);

const ShimmerInput = ({ width }: { width: string }) => (
	<SkeletonLoader width={width} height='48px' borderRadius='8px' />
);

const FieldGroup = ({
	labelWidth,
	inputWidth,
	helperWidth,
}: {
	labelWidth: string;
	inputWidth: string;
	helperWidth?: string;
}) => (
	<div className={fieldContainer}>
		<ShimmerLabel width={labelWidth} />
		<ShimmerInput width={inputWidth} />
		{helperWidth && <ShimmerLabel width={helperWidth} />}
	</div>
);

// Mobile helper components using SkeletonLoader
const MobileShimmerBox = ({
	height,
	width = '100%',
}: {
	height: string;
	width?: string;
}) => <SkeletonLoader height={height} width={width} borderRadius='8px' />;

const MobileFieldGroup = ({
	inputHeight = '56px',
	helperWidth,
}: {
	inputHeight?: string;
	helperWidth?: string;
}) => (
	<div
		className={css({
			display: 'flex',
			flexDirection: 'column',
			gap: 'space.8',
		})}
	>
		<MobileShimmerBox height={inputHeight} />
		{helperWidth && <MobileShimmerBox height='16px' width={helperWidth} />}
	</div>
);
