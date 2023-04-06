import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { truncateNumber } from 'Utils/gen';

import { StarIcon } from 'Constants/descriptorSvg';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	.ratings-count {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		color: ${colors.GREY['G3']};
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

const RatingsStarsAndAverage = ({ averageRating, ratingsCount }: any) => {
	const kFormattedRatingsCount = truncateNumber(ratingsCount);

	return (
		<Wrapper>
			<RatingsAverage>
				{averageRating.toFixed(1)}
				<StarIcon />
			</RatingsAverage>

			<Conditional if={ratingsCount}>
				<LSpan className='ratings-count'>
					{kFormattedRatingsCount}{' '}
					{ratingsCount > 1
						? strings.RATINGS.plural
						: strings.RATINGS.singular}
				</LSpan>
			</Conditional>
		</Wrapper>
	);
};

export default RatingsStarsAndAverage;
