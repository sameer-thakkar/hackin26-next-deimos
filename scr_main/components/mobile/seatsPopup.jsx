import React from 'react';
import PropTypes from 'prop-types';

const SeatsPopup = ({ show, text }) => (
	<div className={`seats-popup-container${show ? ' visible' : ''}`}>
		<div className='popup-text-wrapper'>
			<span>{text}</span>
		</div>
		<div className='popup-arrow-down' />
	</div>
);

SeatsPopup.propTypes = {
	show: PropTypes.bool.isRequired,
	text: PropTypes.string.isRequired,
};

export default SeatsPopup;
