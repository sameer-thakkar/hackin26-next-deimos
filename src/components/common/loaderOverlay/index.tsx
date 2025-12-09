import { Box } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { BrandLoader } from 'Components/common/brandLoader';
import { PaymentVerificationLayoutWithLoader } from 'Components/desktop/verificationPage/loaderAndLayout';

import {
	loaderOverlayHiddenStyles,
	loaderOverlayStyles,
	loaderOverlayVisibleStyles,
} from './styles';

/**
 * Payment Verification Loader Overlay Component
 *
 * Always rendered but visibility controlled via CSS to prevent flicker.
 * Shows the payment verification loader during route transitions.
 */
export const VerificationLoaderOverlay = ({
	isVisible,
}: {
	isVisible: boolean;
}) => {
	return (
		<Box
			as='div'
			className={cx(
				loaderOverlayStyles,
				isVisible
					? loaderOverlayVisibleStyles
					: loaderOverlayHiddenStyles,
			)}
			aria-live='polite'
			aria-busy={isVisible}
			aria-label='Payment verification in progress'
			role='status'
		>
			<PaymentVerificationLayoutWithLoader pageType='verification' />
		</Box>
	);
};

/**
 * Brand Loader Overlay Component
 *
 * Always rendered but visibility controlled via CSS to prevent flicker.
 * Shows the brand loader during route transitions (non-verification routes).
 */
export const BrandLoaderOverlay = ({ isVisible }: { isVisible: boolean }) => {
	return (
		<Box
			as='div'
			className={cx(
				loaderOverlayStyles,
				isVisible
					? loaderOverlayVisibleStyles
					: loaderOverlayHiddenStyles,
			)}
			aria-live='polite'
			aria-busy={isVisible}
			aria-label='Loading page content'
			role='status'
		>
			<BrandLoader isLoading />
		</Box>
	);
};
