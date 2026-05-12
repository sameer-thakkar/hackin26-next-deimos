import { Box, Text } from '@headout/eevee';
import { cx } from '@headout/pixie/css';

import { commonTextStyles } from 'Components/desktop/verificationPage/components/brandingContent/style';
import { DotLoader } from 'Components/desktop/verificationPage/components/dotLoader';
import {
	loaderFadeOutStyles,
	paymentTextContainerStyles,
	shineOverlayStyles,
} from 'Components/desktop/verificationPage/styles';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

type PaymentProcessingLoaderProps = {
	isVisible?: boolean;
	pageType?: 'verification' | 'confirmation';
};

export const PaymentProcessingLoader = ({
	isVisible = true,
	pageType = 'verification',
}: PaymentProcessingLoaderProps) => {
	const intl = useIntlAdapter();
	if (!isVisible) return null;

	return (
		<>
			<Text
				as='p'
				className={cx(commonTextStyles, paymentTextContainerStyles)}
			>
				{intl.t('PROCESSING_YOUR_PAYMENT')}
				<Box as='span' className={shineOverlayStyles} />
			</Text>
			<DotLoader
				className={
					pageType === 'confirmation' ? loaderFadeOutStyles : ''
				}
			/>
		</>
	);
};
