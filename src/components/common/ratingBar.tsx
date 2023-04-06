import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Rating from 'Components/common/rating';

import { truncateNumber } from 'Utils/gen';

/* Const */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const RatingWrapper = styled.div`
	display: flex;
	margin-bottom: 0.8rem;
	align-items: center;
`;

const RatingLabel = styled.div`
	margin-right: 2rem;

	@media (max-width: 768px) {
		margin-right: 2.6rem;
	}
`;

const BarWrapper = styled.div`
	flex: 1 0 auto;
`;

const BarBase = styled.div`
	flex: 1 0 auto;
	margin-right: 2.2rem;
	height: 0.4rem;
	border-radius: 0.4rem;
	background-color: #ebebeb;

	@media (max-width: 768px) {
		margin-right: 1.7rem;
	}
`;

const BarFill = styled.div`
	height: 100%;
	border-radius: 0.4rem;
	background-color: ${colors.CANDY_PINK};
`;

const RatingCount = styled.div`
	width: 2.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	text-align: right;
`;

type Props = {
	rating?: number;
	count?: number;
	totalCount?: number;
};

const RatingBar = ({ rating, count, totalCount }: Props) => {
	// @ts-expect-error TS(2532): Object is possibly 'undefined'.
	const percentage = (100 * count) / totalCount;
	const kFormattedCount = truncateNumber(count);
	const displayLength =
		percentage <= 2 && percentage !== 0 ? 2 : Math.min(percentage, 100);

	return (
		<RatingWrapper>
			<RatingLabel data-qa-marker='ratings-bar-label'>
				<Rating value={rating} fillColor={colors.CANDY_PINK} />
			</RatingLabel>
			<BarWrapper>
				<BarBase>
					<BarFill style={{ width: `${displayLength}%` }} />
				</BarBase>
			</BarWrapper>
			<RatingCount>{kFormattedCount}</RatingCount>
		</RatingWrapper>
	);
};

export default RatingBar;
