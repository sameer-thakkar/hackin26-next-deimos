import React from 'react';
import PropTypes from 'prop-types';

const TextArea = props => {
	const { className, ...otherProps } = props;
	return (
		<textarea className={`core-text-area ${className}`} {...otherProps} />
	);
};

TextArea.propTypes = {
	className: PropTypes.string,
	value: PropTypes.string.isRequired,
};

TextArea.defaultProps = {
	className: '',
};

export default TextArea;
