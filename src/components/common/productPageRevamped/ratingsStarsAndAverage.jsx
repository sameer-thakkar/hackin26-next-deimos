import React from 'react';
import { strings } from 'Constants/strings';
import styled from 'styled-components';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import colors from 'Static/typography/colors';
import { StarIcon } from 'Constants/descriptorSvg';
import fonts from 'Static/typography/fonts';

const Wrapper = styled.div`
	.ratings-count {
		color: ${colors.GREY['66']};
		font-weight: ${fonts.FONT_WEIGHT.LIGHT};
	}

	@media (max-width: 768px) {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: 1.6rem;
	}
`;

const RatingsAverage = styled.div`
	display: flex;
	align-items: center;
	color: ${colors.CANDY_PINK};
	font-size: 3.6rem;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	margin-top: -1rem;

	svg {
		margin-left: 0.5rem;
		transform: translateY(5%);
		align-self: center;
		display: inline-block;
		height: 3rem;
		width: 2.5rem;
	}

	@media (max-width: 768px) {
		margin: 0;
	}
`;

const RatingsStarsAndAverage = ({ averageRating, ratingsCount }) => (
	<Wrapper>
		<RatingsAverage>
			{parseFloat(averageRating.toFixed(1))}
			<StarIcon />
		</RatingsAverage>
		<LSpan className='ratings-count'>
			{ratingsCount}{' '}
			{ratingsCount > 1
				? strings.RATINGS.plural
				: strings.RATINGS.singular}
		</LSpan>
	</Wrapper>
);

export default RatingsStarsAndAverage;
