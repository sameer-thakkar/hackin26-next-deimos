import React from 'react';
import PropTypes from 'prop-types';

const EmbedSVG = ({ path, symbolID, ...otherProps }) => (
	<svg {...otherProps} xmlns='http://www.w3.org/2000/svg'>
		{path && <use xlinkHref={`${path}#${symbolID}`} />}
	</svg>
);

EmbedSVG.propTypes = {
	path: PropTypes.string,
	symbolID: PropTypes.string,
	className: PropTypes.string,
};

export default EmbedSVG;
