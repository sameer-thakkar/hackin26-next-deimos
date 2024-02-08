import React from 'react';

import { strings } from 'Constants/strings';

import { SadReview } from './assets/svgs/SadReview';
import { SBNegativeReviewContainer } from './styles';

export const NegativeReview: React.FC = () => {
	return (
		<SBNegativeReviewContainer>
			<p className='review-text'>{strings.SENDBIRD.REVIEW.THANK_YOU}</p>
			<SadReview className='svg' />
		</SBNegativeReviewContainer>
	);
};
