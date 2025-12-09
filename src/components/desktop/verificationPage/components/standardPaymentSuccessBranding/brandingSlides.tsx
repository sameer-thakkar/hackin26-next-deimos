import {
	CuratedExperiencesMessage,
	TrustMetricsMessage,
} from '../brandingContent';
import {
	LovedExperiencesBottomLeftIcon,
	StarRatingTopRightIcon,
	TravelDestinationsBottomLeftIcon,
	UserTopLeftIcon,
} from '../brandingAssets';
import { LandmarkBuildingsTopLeftIcon } from '../brandingAssets';
import { GlobalExperiencesTopRightIcon } from '../brandingAssets';

import {
	lovedExperiencesIconAnimation,
	starRatingIconSlideUpAnimation,
	standardPaymentTravelDestinationsIconSlideUpAnimation,
	userIconSlideUpAnimation,
	standardPaymentGlobalExperiencesIconSlideUpAnimation,
	standardPaymentLandmarkBuildingsIconAnimation,
} from '../brandingAssets/style';

export const BrandingSlideOne = () => {
	return (
		<>
			<CuratedExperiencesMessage />

			{/** Bottom left icon (Acropolis) - Slides down (3.65s, 500ms), slides up (4.15s, 3s), flips out (7.15s, 250ms) */}
			<TravelDestinationsBottomLeftIcon
				animationClassName={
					standardPaymentTravelDestinationsIconSlideUpAnimation
				}
			/>

			{/** Top left icon - Slides up (3.65s, 500ms), slides down (4.15s, 3s), flips out (7.15s, 250ms) */}
			<LandmarkBuildingsTopLeftIcon
				animationClassName={
					standardPaymentLandmarkBuildingsIconAnimation
				}
			/>

			{/** Top right icon - Slides up (3.65s, 500ms), slides up again (4.15s, 3s), flips out (7.15s, 250ms) */}
			<GlobalExperiencesTopRightIcon
				animationClassName={
					standardPaymentGlobalExperiencesIconSlideUpAnimation
				}
			/>
		</>
	);
};

export const BrandingSlideTwo = () => {
	return (
		<>
			<TrustMetricsMessage />

			{/** Bottom left icon - Flips in (7.4s, 250ms), slides up (7.65s, 3s), merges to center (10.65s, 600ms) */}
			<LovedExperiencesBottomLeftIcon
				animationClassName={lovedExperiencesIconAnimation}
			/>

			{/** Top left icon - Flips in (7.4s, 250ms), slides down (7.65s, 3s), merges to center (10.65s, 600ms) */}
			<UserTopLeftIcon animationClassName={userIconSlideUpAnimation} />

			{/** Top right icon - Flips in (7.4s, 250ms), slides down (7.65s, 3s), merges to center (10.65s, 600ms) */}
			<StarRatingTopRightIcon
				animationClassName={starRatingIconSlideUpAnimation}
			/>
		</>
	);
};
