import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { StarEmptySvg, StarFullSvg, StarHalfSvg } from 'Assets/svg/star';

const StarContainer = styled.div`
	display: inline-block;
	margin-right: 0.2rem;

	:last-child {
		margin-right: 0;
	}
`;

const StarSvg = ({ fillValue, fillColor }) => {
	if (fillValue < 0.25) {
		return <StarEmptySvg />;
	} else if (fillValue < 0.75) {
		return <StarHalfSvg fill={fillColor} />;
	}
	return <StarFullSvg fill={fillColor} />;
};

const Star = ({ fillValue, fillColor }) => {
	return (
		<StarContainer>
			<StarSvg fillValue={fillValue} fillColor={fillColor} />
		</StarContainer>
	);
};

Star.propTypes = {
	fillValue: PropTypes.number,
	fillColor: PropTypes.string,
	emptyColor: PropTypes.string,
};

export default Star;
