import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { StarIcon } from 'Constants/descriptorSvg';

import Star from './star';

const RatingContainer = styled.div`
	display: flex;
`;

const Rating = ({ value, fillColor, isMobile }) => {
	if (isMobile)
		return (
			<RatingContainer isMobile={isMobile}>
				<StarIcon />
			</RatingContainer>
		);

	const stars = [];
	for (let i = 1; i <= 5; i++) {
		let star = 0;
		if (value >= i) {
			star = 1;
		} else if (value < i - 1) {
			star = 0;
		} else {
			star = value - i + 1;
		}
		stars.push(star);
	}

	return (
		<RatingContainer>
			{stars.map((val, index) => (
				<Star fillValue={val} key={index} fillColor={fillColor} />
			))}
		</RatingContainer>
	);
};

Rating.propTypes = {
	value: PropTypes.number,
	isMobile: PropTypes.bool,
};

export default React.memo(Rating);
