/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';

const ToggleButton = ({ id, onToggleChanged, checked }) => (
	<div className='toggle-button-container'>
		<label className='switch'>
			<input
				type='checkbox'
				id={id}
				onChange={onToggleChanged}
				checked={checked}
			/>
			<span className='slider round' />
		</label>
	</div>
);

ToggleButton.propTypes = {
	id: PropTypes.string,
	onToggleChanged: PropTypes.func,
	checked: PropTypes.bool,
};

export default ToggleButton;
