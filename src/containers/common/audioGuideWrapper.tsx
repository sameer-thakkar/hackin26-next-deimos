/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import VoxBanner from 'Components/common/audioGuide/banner/VoxBanner';
import StepCard from 'Components/common/audioGuide/stepCard/stepCard';
import VoxHeader from 'Components/common/audioGuide/voxHeading/voxHeader';

import type { audioGuideStepType } from 'Utils/audio-guide';

import { strings } from 'Constants/strings';

const AudioGuideContainer = styled.div`
	margin: 0 9.875rem;

	@media only screen and (max-width: 680px) {
		margin: 0 1.5rem;
	}
`;

const AudioGuideStepContainer = styled.div`
	margin: 0 auto;
	max-width: 48rem;
	margin-top: 4.5rem;

	.custom-right-padding {
		padding-right: 4rem;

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
			step: `${strings.STEP} 1`,
			title: strings.INSTALL_OUR_APP,
			webImage:
				'https://cdn-imgix-open.headout.com/audio-guide/step-1.png',
			description: strings.INSTALL_OUR_APP_DESC,
		},
		{
			step: `${strings.STEP} 2`,
			title: strings.GO_TO_ACCOUNT_PAGE,
			webImage:
				'https://cdn-imgix.headout.com/assets/images/audio-guide/step2.png',
			mwebImage:
				'https://cdn-imgix.headout.com/assets/images/audio-guide/step2-mweb.png',
			description: strings.GO_TO_ACCOUNT_PAGE_DESC,
		},
		{
			step: `${strings.STEP} 3`,
			title: strings.LOGIN_TO_ACCOUNT,
			webImage:
				'https://cdn-imgix.headout.com/assets/images/audio-guide/step3.png',
			description: strings.LOGIN_TO_ACCOUNT_DESC,
		},
		{
			step: `${strings.STEP} 4`,
			title: strings.GO_TO_AUDIO_GUIDE,
			webImage:
				'https://cdn-imgix.headout.com/assets/images/audio-guide/step4.png',
			description: strings.GO_TO_AUDIO_GUIDE_DESC,
		},
		{
			step: `${strings.STEP} 5`,
			title: strings.START_THE_GUIDE,
			webImage:
				'https://cdn-imgix.headout.com/assets/images/audio-guide/step5.png',
			description: strings.START_THE_GUIDE_DESC,
		},
	];
	return (
		<>
			<VoxHeader />
			<AudioGuideContainer>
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
