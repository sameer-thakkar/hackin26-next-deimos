import React from 'react';
import PropTypes from 'prop-types';

const TextInputBox = props => {
	const { className, ...otherProps } = props;
	return (
		<input
			type='text'
			{...otherProps}
			className={`core-text-input-box ${className}`}
		/>
	);
};

TextInputBox.propTypes = {
	className: PropTypes.string,
};

TextInputBox.defaultProps = {
	className: '',
};

export default TextInputBox;
