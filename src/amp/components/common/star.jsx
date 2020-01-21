import React from 'react';
import PropTypes from 'prop-types';
import EmbedSVG from 'Components/core/common/embedSVG';

const Star = ({ fillValue }) => {
	const starSvg = require('../../../../static/svg/star.svg');
	let symbolID = 'star-full';
	if (fillValue < 0.25) {
		symbolID = 'star-empty';
	} else if (fillValue < 0.75) {
		symbolID = 'star-half';
	}
	return (
		<div className='star-container'>
			<EmbedSVG path={starSvg} symbolID={symbolID} />
		</div>
	);
};

Star.propTypes = {
	fillValue: PropTypes.number.isRequired,
	fillColor: PropTypes.string,
	emptyColor: PropTypes.string,
};

export default Star;
