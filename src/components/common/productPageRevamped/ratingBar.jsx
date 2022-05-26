import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { toFixedWithPrecision } from 'Utils/gen';
/* Const */
import { strings } from 'Constants/strings';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import colors from 'Static/typography/colors';

const RatingBarWrapper = styled.div`
	display: flex;
	margin-bottom: 0.8em;
	align-items: center;
`;

const RatingLabel = styled.div`
	width: 8em;
	text-align: left;
	margin-right: 0.5em;

	span.notranslate {
		font-size: 1.2rem;
	}
`;

const BarWrapper = styled.div`
	flex: 1 0 auto;
`;

const BarBase = styled.div`
	height: 0.4rem;
	border-radius: 0.4rem;
	background-color: #ebebeb;
	flex: 1 0 auto;
`;

const BarFill = styled.div`
	height: 100%;
	border-radius: 0.4rem;
	background-color: ${colors.CANDY_PINK};
`;

const RatingCount = styled.div`
	width: 3.8em;
	text-align: right;
	font-weight: 500;
	font-size: 1.2rem;
`;

const RatingBar = ({ rating, count, totalCount }) => {
	const percentage = (100 * count) / totalCount;
	const roundedPercentage = toFixedWithPrecision(percentage, 0);
	const displayLength =
		percentage <= 2 && percentage !== 0 ? 2 : Math.min(percentage, 100);

	return (
		<RatingBarWrapper>
			<RatingLabel className={'TC_ratings_bar_label'}>
				<LSpan>{strings.RATING_LEVEL[rating]}</LSpan>
			</RatingLabel>
			<BarWrapper>
				<BarBase>
					<BarFill style={{ width: `${displayLength}%` }} />
				</BarBase>
			</BarWrapper>
			<RatingCount>{roundedPercentage}%</RatingCount>
		</RatingBarWrapper>
	);
};

RatingBar.propTypes = {
	rating: PropTypes.number,
	count: PropTypes.number,
	totalCount: PropTypes.number,
};

export default RatingBar;
