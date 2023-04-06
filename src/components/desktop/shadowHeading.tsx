import React from 'react';

type Props = {
    heading?: string;
    shadowHeading?: string;
    className?: string;
};

const ShadowHeading = ({ className, shadowHeading, heading }: Props) => (
	<div className={`header-shadow-wrapper ${className}`}>
		<div className='header-shadow'>
			<span>{shadowHeading}</span>
		</div>
		<div className='header-title'>
			<h1>{heading}</h1>
		</div>
	</div>
);

export default ShadowHeading;
