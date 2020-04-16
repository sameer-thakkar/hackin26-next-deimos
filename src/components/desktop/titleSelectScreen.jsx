import React from 'react';
import PropTypes from 'prop-types';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

const TitleSelectScreen = ({ text }) => (
	<div className='select-screen-title'>
		<LSpan>{text}</LSpan>
	</div>
);

TitleSelectScreen.propTypes = {
	text: PropTypes.string.isRequired,
};

export default TitleSelectScreen;
