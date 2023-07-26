import React from 'react';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';

import { StarFullSvg } from 'Assets/svg/star';

import { strings } from 'Constants/strings';

import { UpsellCardRatingContainer } from './styles';

type TParentComponentType = 'CARD' | 'SHEET';

interface IRatingsBlock {
	type: TParentComponentType;
	averageRating: number;
	ratingsCount: number;
}

const RatingsBlock = ({ type, averageRating, ratingsCount }: IRatingsBlock) => (
	<UpsellCardRatingContainer $isExperienceCard={type === 'CARD'}>
		<Conditional if={averageRating}>
			<div className='upsell-card-avg-rating'>
				<StarFullSvg height={12} width={12} />
				<LH4>{averageRating.toFixed(1)}</LH4>
			</div>
		</Conditional>
		<Conditional if={ratingsCount}>
			<LH4 className='upsell-card-rating-ct'>
				(
				{strings.formatString(
					strings.COMBO_UPSELL.RATINGS_TEXT,
					ratingsCount,
				)}
				)
			</LH4>
		</Conditional>
	</UpsellCardRatingContainer>
);

export default RatingsBlock;
