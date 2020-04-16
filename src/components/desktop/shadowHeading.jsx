import React from 'react';
import PropTypes from 'prop-types';

const ShadowHeading = ({ className, shadowHeading, heading }) => (
	<div className={`header-shadow-wrapper ${className}`}>
		<div className='header-shadow'>
			<span>{shadowHeading}</span>
		</div>
		<div className='header-title'>
			<h1>{heading}</h1>
		</div>
	</div>
);

ShadowHeading.propTypes = {
	heading: PropTypes.string.isRequired,
	shadowHeading: PropTypes.string.isRequired,
	className: PropTypes.string.isRequired,
};

export default ShadowHeading;
