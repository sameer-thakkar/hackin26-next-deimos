import React from 'react';
import PropTypes from 'prop-types';
import EmbedSvg from '../core/common/embedSVG';

const ArrowButton = ({ className, flatArrows }) => {
	const arrowSvg = flatArrows
		? require('../../../static/svg/rc-invite.svg')
		: require('../../../static/svg/feed-page.svg');
	return (
		<div
			className={`arrow-button ${className} ${
				flatArrows ? 'flat-arrows' : ''
			}`}
		>
			<EmbedSvg path={arrowSvg} symbolID='left-arrow' />
		</div>
	);
};

ArrowButton.propTypes = {
	className: PropTypes.string,
	flatArrows: PropTypes.bool,
};

export default ArrowButton;
