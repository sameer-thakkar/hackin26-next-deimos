import React, { useState } from 'react';
import Image from 'next/image';

import { FLUFFY_RATING_IMAGE_URLS } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { SBSubmitReviewContainer } from './styles';

interface ISendbirdSubmitReview {
	onNegativeReviewPress?: () => void;
	onPositiveReviewPress?: () => void;
}

let timeout: NodeJS.Timeout;
const ICON_DIMENSIONS = 41;

export const SubmitReview: React.FC<ISendbirdSubmitReview> = props => {
	const { onNegativeReviewPress, onPositiveReviewPress } = props;
	const [selected, setSelected] = useState<'negative' | 'positive' | 'none'>(
		'none',
	);

	const onNegativePress = () => {
		clearTimeout(timeout);
		setSelected('negative');
		timeout = setTimeout(() => {
			if (onNegativeReviewPress) {
				onNegativeReviewPress();
			}
		}, 800);
	};

	const onPositivePress = () => {
		clearTimeout(timeout);
		setSelected('positive');
		timeout = setTimeout(() => {
			if (onPositiveReviewPress) {
				onPositiveReviewPress();
			}
		}, 800);
	};

	const isNegativeSelected = selected === 'negative';
	const isPositiveSelected = selected === 'positive';

	return (
		<SBSubmitReviewContainer>
			<p className='travel-assistant-text'>
				{strings.SENDBIRD.REVIEW.HOW_WELL}
			</p>
			<div className='ratings-container'>
				<div
					className={`sad-btn ${isNegativeSelected ? 'pressed' : ''}`}
					onClick={onNegativePress}
				>
					<Image
						src={FLUFFY_RATING_IMAGE_URLS.NEGATIVE}
						height={ICON_DIMENSIONS}
						width={ICON_DIMENSIONS}
						alt='Not happy'
						className='rating-image'
						loading='eager'
					/>
				</div>
				<div
					className={`happy-btn ${
						isPositiveSelected ? 'pressed' : ''
					}`}
					onClick={onPositivePress}
				>
					<Image
						src={FLUFFY_RATING_IMAGE_URLS.POSITIVE}
						height={ICON_DIMENSIONS}
						width={ICON_DIMENSIONS}
						alt='Happy'
						className='rating-image'
						loading='eager'
					/>
				</div>
			</div>
		</SBSubmitReviewContainer>
	);
};
