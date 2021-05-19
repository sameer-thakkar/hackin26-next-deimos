import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { StarEmptySvg, StarFullSvg, StarHalfSvg } from 'Assets/svg/star';

const StarContainer = styled.div`
	display: inline-block;
	background-size: 100%;
	width: 1.4em;
	margin-right: 0.5rem;
`;

const StarSvg = ({ fillValue, fillColor }) => {
	if (fillValue < 0.25) {
		return <StarEmptySvg fillColor={fillColor} />;
	} else if (fillValue < 0.75) {
		return <StarHalfSvg fillColor={fillColor} />;
	}
	return <StarFullSvg fillColor={fillColor} />;
};

const Star = ({ fillValue, fillColor }) => {
	return (
		<StarContainer>
			<StarSvg fillValue={fillValue} fillColor={fillColor} />
		</StarContainer>
	);
};

Star.propTypes = {
	fillValue: PropTypes.number.isRequired,
	fillColor: PropTypes.string,
	emptyColor: PropTypes.string,
};

export default Star;
