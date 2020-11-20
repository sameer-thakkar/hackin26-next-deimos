import React from 'react';
import PropTypes from 'prop-types';
import { StarEmptySvg, StarFullSvg, StarHalfSvg } from 'Assets/svg/star';

const StarSvg = ({ fillValue }) => {
	if (fillValue < 0.25) {
		return <StarEmptySvg />;
	} else if (fillValue < 0.75) {
		return <StarHalfSvg />;
	}
	return <StarFullSvg />;
};

const Star = ({ fillValue }) => {
	return (
		<div className='star-container'>
			<StarSvg fillValue={fillValue} />
		</div>
	);
};

Star.propTypes = {
	fillValue: PropTypes.number.isRequired,
	fillColor: PropTypes.string,
	emptyColor: PropTypes.string,
};

export default Star;
