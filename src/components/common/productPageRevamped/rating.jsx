import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import Star from './star';
import { StarIcon } from 'Constants/descriptorSvg';

const RatingContainer = styled.div`
	margin-top: ${props => (props.isMobile ? '0.125rem' : '0.5rem')};
`;

function Rating({ value, fillColor, emptyColor, isMobile }) {
	const getStars = () => {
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
		return stars.map((val, index) => (
			<Star
				fillValue={val}
				key={index}
				fillColor={fillColor}
				emptyColor={emptyColor}
			/>
		));
	};
	if (isMobile)
		return (
			<RatingContainer isMobile={isMobile}>
				<StarIcon />
			</RatingContainer>
		);
	return <RatingContainer>{getStars()}</RatingContainer>;
}

Rating.propTypes = {
	value: PropTypes.number.isRequired,
	isMobile: PropTypes.bool,
};

export default React.memo(Rating);
