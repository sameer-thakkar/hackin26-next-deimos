import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from './embedSVG';

const ArrowButton = ({ className, flatArrows }) => {
	const arrowSvg = flatArrows
		? require('Static/svg/rc-invite.svg')
		: require('Static/svg/feed-page.svg');
	return (
		<div
			className={`arrow-button ${className} ${
				flatArrows ? 'flat-arrows' : ''
			}`}
		>
			<EmbedSvg
				path={arrowSvg}
				symbolID={flatArrows ? 'left-arrow' : 'chevron-right'}
			/>
		</div>
	);
};

ArrowButton.propTypes = {
	className: PropTypes.string,
	flatArrows: PropTypes.bool,
};

export default ArrowButton;
