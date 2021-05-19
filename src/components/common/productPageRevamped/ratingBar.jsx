import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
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

export default function RatingBar({ rating, count, totalCount }) {
	const getFillLength = () => {
		let length = (100 * count) / totalCount;
		if (length <= 2 && length !== 0) {
			length = 2;
		}
		return `${length}%`;
	};

	return (
		<RatingBarWrapper>
			<RatingLabel>
				<LSpan>{strings.RATING_LEVEL[rating]}</LSpan>
			</RatingLabel>
			<BarWrapper>
				<BarBase>
					<BarFill style={{ width: getFillLength() }} />
				</BarBase>
			</BarWrapper>
			<RatingCount>{count}</RatingCount>
		</RatingBarWrapper>
	);
}

RatingBar.propTypes = {
	rating: PropTypes.number.isRequired,
	count: PropTypes.number.isRequired,
	totalCount: PropTypes.number.isRequired,
};
