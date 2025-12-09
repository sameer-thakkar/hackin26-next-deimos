import { Box } from '@headout/eevee';

import type { ColorCombination } from './components/animatedCanvasBackground';
import { AnimatedCanvasBackground } from './components/animatedCanvasBackground';
import { PaymentProcessingLoader } from './components/paymentProcessingLoader';
import { SpinnerLoader } from './components/spinnerLoader';
import {
	containerStyles,
	safeAreaInsetStyles,
	successContainerStyles,
} from './styles';

type PaymentVerificationLayoutWithLoaderProps = {
	children?: React.ReactNode;
	colorCombination?: ColorCombination;
	pageType?: 'verification' | 'confirmation';
	showPaymentProcessingLoader?: boolean;
	showSpinnerLoader?: boolean;
};

/**
 * Payment Verification Layout with Loader
 *
 * A dual-purpose component that serves as both a layout container and loading indicator.
 *
 * Usage scenarios:
 * - Verification page: Shows "Payment in progress" with animated loader
 * - Confirmation page: Fades out loader and displays success content via children
 */
export const PaymentVerificationLayoutWithLoader = ({
	children,
	colorCombination = 'default',
	pageType = 'verification',
	showPaymentProcessingLoader = true,
	showSpinnerLoader = false,
}: PaymentVerificationLayoutWithLoaderProps) => {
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
			style={safeAreaInsetStyles}
		>
			<Box as='div' className={containerStyles}>
				<Box
					as={'div'}
					className={
						pageType === 'confirmation'
							? successContainerStyles
							: ''
					}
					display={'flex'}
					flexDirection={'column'}
					alignItems={'center'}
					justifyContent={'center'}
					gap='space.6'
					position={'absolute'}
					top={'47%'}
					left={'50%'}
					transform={'translate(-50%, -50%)'}
				>
					<PaymentProcessingLoader
						isVisible={showPaymentProcessingLoader}
						pageType={pageType}
					/>
					<SpinnerLoader isVisible={showSpinnerLoader} />
				</Box>
				{children}
			</Box>
			<AnimatedCanvasBackground colorCombination={colorCombination} />
		</Box>
	);
};
