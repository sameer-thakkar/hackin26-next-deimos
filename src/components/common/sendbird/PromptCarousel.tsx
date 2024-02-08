import React, { Fragment, useMemo } from 'react';

import Conditional from '../conditional';
import SliderWrapper from '../slickWrapper/slider';

import { RightArrowIcon } from './assets/svgs/RightArrow';
import { LeftArrow, RightArrow } from './CarouselArrows';
import {
	PromptCardSkeletonContainer,
	PromptCardSkeletonRenderer,
	SBPromptCard,
} from './styles';

interface ISendbirdPromptCardCarousel {
	isDesktop: boolean;
	prompts: Array<string>;
	arePromptsLoading: boolean;
	onPromptCardClick: (_: string) => void;
}

const ICON_DIMENSIONS = 10;

const PromptCardSkeletonLoader: React.FC = () => {
	return (
		<PromptCardSkeletonContainer>
			<PromptCardSkeletonRenderer $width={100} $mb={4} />
			<PromptCardSkeletonRenderer $width={65} />
		</PromptCardSkeletonContainer>
	);
};

export const SendbirdPromptCardCarousel: React.FC<
	ISendbirdPromptCardCarousel
> = props => {
	const { isDesktop, prompts, arePromptsLoading, onPromptCardClick } = props;
	const sliderSettings = useMemo(() => {
		return {
			autoplay: true,
			infinite: true,
			dots: false,
			arrows: isDesktop,
			centerMode: true,
			slidesToShow: 1,
			slidesToScroll: 1,
			autoplaySpeed: 3000,
			speed: 300,
			pauseOnHover: false,
			cssEase: 'linear',
			swipeToSlide: true,
			initialSlide: 0,
			easing: 'ease-in-out',
			nextArrow: <RightArrow isDesktop={isDesktop} to='next' />,
			prevArrow: <LeftArrow isDesktop={isDesktop} to='prev' />,
		};
	}, [isDesktop]);

	return (
		<SliderWrapper {...sliderSettings}>
			{prompts.map(prompt => (
				<SBPromptCard
					key={prompt}
					onClick={() => {
						if (arePromptsLoading) {
							return;
						}

						onPromptCardClick(prompt);
					}}
					$isLoading={arePromptsLoading}
					$isDesktop={isDesktop}
				>
					<div className='inner-container'>
						{arePromptsLoading ? (
							<PromptCardSkeletonLoader />
						) : (
							<Fragment>
								<p className='prompt-text'>{prompt}</p>
								<Conditional if={!isDesktop}>
									<div className='right-arrow-container'>
										<RightArrowIcon
											height={ICON_DIMENSIONS}
											width={ICON_DIMENSIONS}
										/>
									</div>
								</Conditional>
							</Fragment>
						)}
					</div>
				</SBPromptCard>
			))}
		</SliderWrapper>
	);
};
