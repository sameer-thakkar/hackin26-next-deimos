import React from 'react';
import PropTypes from 'prop-types';

const TitleSelectScreen = ({ text }) => (
	<div className='select-screen-title'>{text}</div>
);

TitleSelectScreen.propTypes = {
	text: PropTypes.string.isRequired,
};

export default TitleSelectScreen;
