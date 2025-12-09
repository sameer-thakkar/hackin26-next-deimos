import {
	GlobalExperiencesTopRightIcon,
	LandmarkBuildingsTopLeftIcon,
	TravelDestinationsBottomLeftIcon,
} from '../brandingAssets';
import {
	walletPaymentGlobalExperiencesIconSlideUpAnimation,
	walletPaymentLandmarkBuildingsIconAnimation,
	walletPaymentTravelDestinationsIconSlideUpAnimation,
} from '../brandingAssets/style';
import { WorldwideExperiencesMessage } from '../brandingContent';

export const BrandingSlide = () => (
	<>
		<WorldwideExperiencesMessage />

		{/** Bottom left icon - Slides down (3.65s, 500ms), slides up (4.15s, 3s), flips out (7.15s, 250ms) */}
		<TravelDestinationsBottomLeftIcon
			animationClassName={
				walletPaymentTravelDestinationsIconSlideUpAnimation
			}
		/>

		{/** Top left icon - Slides up (3.65s, 500ms), slides down (4.15s, 3s), flips out (7.15s, 250ms) */}
		<LandmarkBuildingsTopLeftIcon
			animationClassName={walletPaymentLandmarkBuildingsIconAnimation}
		/>

		{/** Top right icon - Slides up (3.65s, 500ms), slides up again (4.15s, 3s), flips out (7.15s, 250ms) */}
		<GlobalExperiencesTopRightIcon
			animationClassName={
				walletPaymentGlobalExperiencesIconSlideUpAnimation
			}
		/>
	</>
);
