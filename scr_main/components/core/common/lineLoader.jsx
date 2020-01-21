import React from 'react';
import PropTypes from 'prop-types';

const LineLoader = props => {
	const { className, ...otherProps } = props;
	return (
		<div
			{...otherProps}
			className={`core-loading-animation ${className}`}
		/>
	);
};

LineLoader.propTypes = {
	className: PropTypes.string,
};

LineLoader.defaultProps = {
	className: '',
};

export default LineLoader;
