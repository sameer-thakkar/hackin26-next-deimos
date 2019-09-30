import React from 'react';
import PropTypes from 'prop-types';

const ContentOverlay = ({ children, visible }) =>
	visible ? (
		<div key={1} className='overlay-container'>
			{children}
		</div>
	) : null;

ContentOverlay.propTypes = {
	children: PropTypes.object,
	visible: PropTypes.bool,
};

export default ContentOverlay;
