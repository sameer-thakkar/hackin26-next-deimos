import React from 'react';

import { strings } from 'Constants/strings';

import { HappyReview as PositiveReviewIcon } from './assets/svgs/HappyReview';
import { SBPositiveReviewContainer } from './styles';

export const PositiveReview: React.FC = () => {
	return (
		<SBPositiveReviewContainer>
			<p className='review-text'>
				{strings.SENDBIRD.REVIEW.GLAD} <br />
				{strings.SENDBIRD.REVIEW.SEE_YOU}
			</p>
			<PositiveReviewIcon className='svg' />
		</SBPositiveReviewContainer>
	);
};
