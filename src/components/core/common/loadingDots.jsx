import React from 'react';
import PropTypes from 'prop-types';

const LoadingDots = props => {
	const { className, ...otherProps } = props;
	return (
		<div {...otherProps} className={`core-loading-dots ${className}`}>
			<div className='dot' />
			<div className='dot' />
			<div className='dot' />
		</div>
	);
};

LoadingDots.propTypes = {
	className: PropTypes.string,
};

LoadingDots.defaultProps = {
	className: '',
};

export default LoadingDots;
