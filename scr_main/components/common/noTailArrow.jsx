import React from 'react';
import PropTypes from 'prop-types';

/* eslint-disable max-len */

const NoTailArrow = ({
	width,
	height,
	translateX,
	translateY,
	scaleX,
	scaleY,
}) => (
	<svg
		className='icon svg-notailarrow-line arrow-left'
		version='1.1'
		width={`${width}`}
		height={`${height}`}
		viewBox={`0 0 ${width} ${height}`}
	>
		<g
			transform={`matrix(${scaleX}, 0, 0, ${scaleY}, ${translateX}, ${translateY})`}
		>
			<path d='M 66.254,46.947 38.916,14.152 c -1.131,-1.359 -3.154,-1.543 -4.512,-0.408 -1.361,1.137 -1.545,3.152 -0.412,4.512 L 59.621,49 33.992,79.742 c -1.131,1.363 -0.947,3.379 0.412,4.514 1.357,1.135 3.381,0.951 4.512,-0.408 L 66.254,51.055 C 66.752,50.459 67,49.729 67,49 67,48.27 66.752,47.541 66.254,46.947 z' />
		</g>
	</svg>
);

/* eslint-enable max-len */

NoTailArrow.propTypes = {
	translateX: PropTypes.number,
	translateY: PropTypes.number,
	scaleX: PropTypes.number,
	scaleY: PropTypes.number,
	width: PropTypes.number,
	height: PropTypes.number,
};

NoTailArrow.defaultProps = {
	scaleX: 0.22221979,
	scaleY: 0.22221979,
	translateX: -2.1387033,
	translateY: -1.8887697,
	height: 18,
	width: 18,
};

export default NoTailArrow;
