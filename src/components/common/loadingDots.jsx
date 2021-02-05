import React from 'react';
import PropTypes from 'prop-types';

const LoadingDots = props => {
	const { className, ...otherProps } = props;
	return (
		<div
			key='loading-dots'
			{...otherProps}
			className={`core-loading-dots ${className}`}
		>
			<div className='dot' key='dot-1' />
			<div className='dot' key='dot-2' />
			<div className='dot' key='dot-3' />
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
