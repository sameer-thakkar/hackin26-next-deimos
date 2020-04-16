import React from 'react';
import PropTypes from 'prop-types';

const TextInput = props => {
	const {
		className,
		label,
		description,
		errorMessage,
		value,
		required,
		...otherProps
	} = props;
	return (
		<div className='core-text-input-wrapper'>
			{label ? (
				<div className='core-text-input-label'>{label}</div>
			) : null}
			<input
				type='text'
				value={value}
				{...otherProps}
				className={`core-text-input ${className} ${
					required && !value ? 'input-empty' : ''
				} ${errorMessage ? 'input-error' : ''}`}
			/>
			{errorMessage ? (
				<p className='core-text-input-error'>{errorMessage}</p>
			) : (
				<p className='core-text-input-description'>{description}</p>
			)}
		</div>
	);
};

TextInput.propTypes = {
	className: PropTypes.string,
	label: PropTypes.string,
	value: PropTypes.string,
	required: PropTypes.bool,
	description: PropTypes.string,
	errorMessage: PropTypes.string,
};

TextInput.defaultProps = {
	className: '',
	required: false,
};

export default TextInput;
