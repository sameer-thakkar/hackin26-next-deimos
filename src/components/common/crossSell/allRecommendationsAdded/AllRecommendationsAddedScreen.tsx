import LP from 'Components/common/localizedTags/localizedParagraph';

import { useLottieAnimation } from 'Hooks/useLottieAnimation';

import { strings } from 'Constants/strings';

// eslint-disable-next-line import/extensions
import AllItemAddedLottie from './lottie/empty_screen.json';
import { ProceedArrowIcon } from './svg/ArrowIcon';
import { DiscountIcon } from './svg/DiscountIcon';
import { EmptyRecommendationsScreenWrapper } from './styles';

interface IAllRecommendationsAdded {
	baseExperienceCity: string;
	savingsAmount: string;
}

const AllRecommendationsAddedScreen: React.FC<
	IAllRecommendationsAdded
> = props => {
	const { baseExperienceCity = '', savingsAmount } = props;
	const lottieContainerRef = useLottieAnimation({
		renderer: 'svg',
		rendererSettings: { preserveAspectRatio: 'xMidYMid' },
		loop: true,
		autoplay: true,
		animationData: AllItemAddedLottie,
	});

	return (
		<EmptyRecommendationsScreenWrapper>
			<div className='lottie-container'>
				<div className='empty-lottie' ref={lottieContainerRef} />
			</div>
			<div className='text-container'>
				<LP className='hero-text'>
					{strings.formatString(
						strings.RECOMMENDATIONS_PAGE.ALL_DONE,
						baseExperienceCity,
					)}
				</LP>
				<div className='green-strip'>
					<DiscountIcon />
					<LP className='savings-text'>
						{strings.formatString(
							strings.RECOMMENDATIONS_PAGE.YOU_ARE_SAVING_X,
							savingsAmount,
						)}
					</LP>
				</div>
			</div>
			<div className='proceed-to-checkout'>
				<LP className='proceed-text'>
					{strings.RECOMMENDATIONS_PAGE.REVIEW_PAY}
				</LP>
				<div className='icon-container'>
					<ProceedArrowIcon />
				</div>
			</div>
		</EmptyRecommendationsScreenWrapper>
	);
};

AllRecommendationsAddedScreen.displayName = 'AllRecommendationsAddedScreen';
export { AllRecommendationsAddedScreen };
