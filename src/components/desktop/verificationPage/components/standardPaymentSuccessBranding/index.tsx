import { Box } from '@headout/eevee';

import PlatformUtils from 'Utils/platformUtils';

import { PaymentConfirmationCard } from '../paymentConfirmationCard';
import { standardPaymentSuccessIconAnimationStyles } from '../paymentConfirmationCard/style';

import { ExperienceLabel, PoweredBySection } from '../brandingContent';
import { BrandingSlideOne, BrandingSlideTwo } from './brandingSlides';
import {
	standardPaymentPoweredBySectionAnimation,
	standardPaymentThisExperienceTextAnimation,
} from '../brandingContent/style';

export const StandardPaymentConfirmationBranding = () => {
	const isMobile = !PlatformUtils.isDesktop();

	return (
		<Box
			as={'div'}
			display={'flex'}
			flexDirection={'column'}
			alignItems={'center'}
			justifyContent={'center'}
			position={'absolute'}
			top={'47%'}
			left={'50%'}
			width={isMobile ? '100%' : '500px'}
			transform={'translate(-50%, -50%)'}
		>
			{/** Experience label - Slides up & fades in (0s, 800ms), fades out (2.8s, 800ms) */}
			<ExperienceLabel
				animationClassName={standardPaymentThisExperienceTextAnimation}
			/>

			{/** Powered by section - Slides up & fades in (0s, 800ms), slides down & scales down (2.8s, 800ms), moves up & fades out (10.65s, 600ms) */}
			<PoweredBySection
				animationClassName={standardPaymentPoweredBySectionAnimation}
			/>

			{/** Branding slide one - Text scales up & fades in (3.65s, 500ms), fades out (7.15s, 500ms) */}
			<BrandingSlideOne />

			{/** Branding slide two - Text slides up & fades in (7.15s, 500ms), scales down & fades out (10.65s, 600ms) */}
			<BrandingSlideTwo />

			{/** Payment confirmation card - Scales up & fades in (10.65s, 600ms) */}
			<PaymentConfirmationCard
				animationClassName={standardPaymentSuccessIconAnimationStyles}
			/>
		</Box>
	);
};
