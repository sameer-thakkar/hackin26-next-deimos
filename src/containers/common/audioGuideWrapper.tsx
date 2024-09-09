/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import VoxBanner from 'Components/common/audioGuide/banner/VoxBanner';
import StepCard from 'Components/common/audioGuide/stepCard/stepCard';
import VoxHeader from 'Components/common/audioGuide/voxHeading/voxHeader';

import { audioGuideStepType } from 'Utils/audio-guide';

import { strings } from 'Constants/strings';

const AudioGuideContainer = styled.div`
	margin: 0 9.875rem;

	@media only screen and (max-width: 680px) {
		margin: 0 1.5rem;
	}
`;

const AudioGuideStepContainer = styled.div`
	margin: 0 auto;
	max-width: 39.75rem;
	margin-top: 3.75rem;

	.custom-right-padding {
		padding-right: 6.5rem;

		img {
			margin-left: 2.25rem;
		}
	}

	@media only screen and (max-width: 680px) {
		margin: 2.5rem 0 0 0;

		.reverse-step2 {
			flex-direction: column-reverse;
			padding-top: 0;
		}

		.custom-right-padding {
			padding-right: 0;

			img {
				margin-left: 0;
			}
		}

		.remove-bottom-padding {
			padding-bottom: 0;
		}
	}
`;

export const AudioGuideWrapper = () => {
	const AudioGuideSteps: Array<audioGuideStepType> = [
		{
			step: `${strings.STEP} 1:`,
			description: strings.DOWNLOAD_HEADOUT_APP,
		},
		{
			step: `${strings.STEP} 2:`,
			description: strings.TAP_ON_ACCOUNT_ICON,
		},
		{
			step: `${strings.STEP} 3:`,
			description: strings.SING_IN_WITH_EMAIL,
		},
		{
			step: `${strings.STEP} 4:`,
			description: strings.FROM_THE_LIST_TAP_MY_BOOKING,
		},
		{
			step: `${strings.STEP} 5:`,
			description: strings.FIND_EXPERIENCE_AND_PLAY_AUDIO_GUIDE,
		},
	];

	return (
		<>
			<AudioGuideContainer>
				<VoxHeader />
				<AudioGuideStepContainer>
					{AudioGuideSteps.map(
						(stepElement: audioGuideStepType, idx: number) => (
							<StepCard key={idx} {...stepElement} />
						),
					)}
				</AudioGuideStepContainer>
			</AudioGuideContainer>
			<VoxBanner />
		</>
	);
};
