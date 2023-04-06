/* eslint-disable @next/next/no-img-element */
import React from 'react';
import classNames from 'classnames';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';
import LH3 from 'Components/common/localizedTags/localizedHeading3';
import LP from 'Components/common/localizedTags/localizedParagraph';

import { useMediaQuery } from 'Hooks/useMediaQuery';
import { audioGuideStepType } from 'Utils/audio-guide';

import { APP_VENDOR_ICONS } from 'Constants/constants';

import { DownloadAppIcons, StepContainer, StepContainerDetails } from './style';

const StepCard = ({ step, description }: audioGuideStepType) => {
	const isDesktop = useMediaQuery('(min-width: 680px)');
	const IMAGE_WIDTH = isDesktop ? 271 : 350;
	const IMAGE_HEIGHT = isDesktop ? 241 : 281;

	return (
		<StepContainer
			className={classNames({
				'reverse-step2': step.includes('2'),
				'custom-right-padding': step.includes('1'),
				'remove-bottom-padding': !step.includes('1'),
			})}
		>
			<StepContainerDetails>
				<LP className='step-count'>{step}</LP>
				<LH3>{description}</LH3>
			</StepContainerDetails>

			<Conditional if={step.includes('1')}>
				{isDesktop ? (
					<Image
						src='https://cdn-imgix-open.headout.com/audio-guide/step-1.png'
						width={200}
						height={200}
						alt={step}
					/>
				) : (
					<DownloadAppIcons>
						<a
							rel='noopener noreferrer'
							target='_blank'
							href='https://itunes.apple.com/us/app/tourlandish/id899327000?ls=1&mt=8'
						>
							<Image
								alt='Download iPhone app'
								src={APP_VENDOR_ICONS.APPSTORE}
								width={120}
								height={64}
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
								src={APP_VENDOR_ICONS.PLAYSTORE}
								width={136}
								height={64}
							/>
						</a>
					</DownloadAppIcons>
				)}
			</Conditional>

			<Conditional if={step.includes('2')}>
				<Image
					src={
						isDesktop
							? 'https://cdn-imgix-open.headout.com/audio-guide/step-2.png'
							: 'https://cdn-imgix-open.headout.com/audio-guide/m-step-2.png'
					}
					alt={step}
					height={isDesktop ? 241 : 281}
					width={isDesktop ? 271 : 330}
				/>
			</Conditional>

			<Conditional if={step.includes('3')}>
				<Image
					src='https://cdn-imgix-open.headout.com/audio-guide/step-3.png'
					alt={step}
					height={IMAGE_HEIGHT}
					width={IMAGE_WIDTH}
				/>
			</Conditional>

			<Conditional if={step.includes('4')}>
				<Image
					src='https://cdn-imgix-open.headout.com/audio-guide/step-4.png'
					alt={step}
					height={IMAGE_HEIGHT}
					width={IMAGE_WIDTH}
				/>
			</Conditional>

			<Conditional if={step.includes('5')}>
				<Image
					src='https://cdn-imgix-open.headout.com/audio-guide/step-5.png'
					alt={step}
					height={IMAGE_HEIGHT}
					width={IMAGE_WIDTH}
				/>
			</Conditional>
		</StepContainer>
	);
};

export default StepCard;
