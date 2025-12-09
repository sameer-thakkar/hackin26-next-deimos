import { Box } from '@headout/eevee';

import { PaymentConfirmationCard } from 'Components/desktop/verificationPage/components/paymentConfirmationCard';
import { containerStyles } from 'Components/desktop/verificationPage/styles';

import PlatformUtils from 'Utils/platformUtils';

import {
	ExperienceLabel,
	PoweredBySection,
	UpcomingExperienceMessage,
} from '../brandingContent';
import {
	walletPaymentPoweredBySectionAnimation,
	walletPaymentThisExperienceTextAnimation,
} from '../brandingContent/style';
import { walletPaymentSuccessIconAnimationStyles } from '../paymentConfirmationCard/style';

import { BrandingSlide } from './brandingSlide';

export const WalletPaymentConfirmationBranding = () => {
	const isMobile = !PlatformUtils.isDesktop();

	return (
		<Box as='div' className={containerStyles}>
			<Box
				as='div'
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
				{/** Payment confirmation card - Scales up & fades in (50ms, 600ms), scales down & fades out (2.45s, 800ms) */}
				<PaymentConfirmationCard
					animationClassName={walletPaymentSuccessIconAnimationStyles}
				/>

				{/** Experience label - Slides down & fades in (2.45s, 800ms), fades out (4.95s, 800ms) */}
				<ExperienceLabel
					animationClassName={
						walletPaymentThisExperienceTextAnimation
					}
				/>

				{/** Powered by section - Slides down & fades in (2.45s, 800ms), slides down & scales down (4.95s, 800ms), moves up & fades out (9.7s, 600ms) */}
				<PoweredBySection
					animationClassName={walletPaymentPoweredBySectionAnimation}
				/>

				{/** Branding slide - Text scales up & fades in (9.75s, 500ms) */}
				<BrandingSlide />

				{/** Upcoming experience message - Slides up & fades in (9.75s, 500ms) */}
				<UpcomingExperienceMessage />
			</Box>
		</Box>
	);
};
