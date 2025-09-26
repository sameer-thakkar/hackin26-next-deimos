import React from 'react';

import { css } from '@headout/pixie/css';

import SkeletonLoader from 'Components/common/skeletonLoader';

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
}

export const CardPaymentFieldLoader = ({
	isMobile = false,
	showLoader = false,
}: PaymentFieldShimmerProps) => {
	if (!showLoader) return null;

	if (isMobile) {
		return (
			<div className={mobileShimmerContainer}>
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
		<div className={desktopShimmerContainer}>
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
