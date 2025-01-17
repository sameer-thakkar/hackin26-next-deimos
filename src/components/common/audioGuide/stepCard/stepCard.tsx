/* eslint-disable @next/next/no-img-element */
import React from 'react';
import { useSelector } from 'react-redux';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { useMediaQuery } from 'Hooks/useMediaQuery';
import type { audioGuideStepType } from 'Utils/audio-guide';
import { getDownloadAppAssets } from 'Utils/downloadAppAssets';
import { getCurrentLanguageCode } from 'Utils/stateUtils';

import { DownloadAppIcons, StepContainer, StepContainerDetails } from './style';

const StepCard = ({
	step,
	webImage,
	title,
	description,
}: audioGuideStepType) => {
	const lang = useSelector(state => getCurrentLanguageCode(state));
	const isDesktop = useMediaQuery('(min-width: 680px)');
	const IMAGE_WIDTH = isDesktop ? 271 : 350;
	const IMAGE_HEIGHT = isDesktop ? 278 : 281;

	const { PLAY_STORE_IMAGE_URL, APP_STORE_IMAGE_URL } =
		getDownloadAppAssets(lang);

	return (
		<StepContainer
			className={classNames({
				'custom-right-padding': step.includes('1'),
				'remove-bottom-padding': !step.includes('1'),
			})}
		>
			<StepContainerDetails>
				<LP className='step-count'>{step}</LP>
				<LH2>{title}</LH2>
				<LH3>{description}</LH3>
			</StepContainerDetails>

			<Conditional if={step.includes('1')}>
				{isDesktop ? (
					<Image src={webImage} width={200} height={200} alt={step} />
				) : (
					<DownloadAppIcons>
						<a
							rel='noopener noreferrer'
							target='_blank'
							href='https://apps.apple.com/us/app/headout-travel-experiences/id899327000?ls=1&mt=8'
						>
							<Image
								alt='Download iPhone app'
								src={APP_STORE_IMAGE_URL}
								width={120}
								height={40}
							/>
						</a>
						<a
							rel='noopener noreferrer'
							target='_blank'
							href='https://play.google.com/store/apps/details?id=com.tourlandish.chronos&hl=en'
							className='play-store'
						>
							<Image
								alt='Download Android app'
								src={PLAY_STORE_IMAGE_URL}
								width={136}
								height={40}
							/>
						</a>
					</DownloadAppIcons>
				)}
			</Conditional>

			<Conditional if={!step.includes('1')}>
				<Image
					src={webImage}
					alt={step}
					height={IMAGE_HEIGHT}
					width={IMAGE_WIDTH}
				/>
			</Conditional>
		</StepContainer>
	);
};

export default StepCard;
