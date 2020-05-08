/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

/* Components/Containers */
import LSpan from 'Components/core/common/localizedTags/localizedSpan';

/* Constants */
import { strings } from 'Constants/strings';

const ToggleButton = ({ onToggleChanged, isYesSelected, slabWidth }) => (
	<div className='toggle-button-wrapper'>
		<div
			className={`button-container no-button ${
				!isYesSelected ? 'selected' : ''
			}`}
			onClick={() => onToggleChanged(false)}
			style={{ width: slabWidth }}
		>
			<LSpan
				className={`button-text ${!isYesSelected ? 'selected' : ''}`}
			>
				{strings.NO}
			</LSpan>
		</div>
		<div
			className={`button-container ${isYesSelected ? 'selected' : ''}`}
			onClick={() => onToggleChanged(true)}
			style={{ width: slabWidth }}
		>
			<LSpan className={`button-text ${isYesSelected ? 'selected' : ''}`}>
				{strings.YES}
			</LSpan>
		</div>
	</div>
);

ToggleButton.propTypes = {
	id: PropTypes.string,
	onToggleChanged: PropTypes.func,
	isYesSelected: PropTypes.bool,
};

export default ToggleButton;
