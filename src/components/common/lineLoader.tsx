import React from 'react';

type OwnProps = {
    className?: string;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof LineLoader.defaultProps;

// @ts-expect-error TS(7022): 'LineLoader' implicitly has type 'any' because it ... Remove this comment to see the full error message
const LineLoader =(props: Props) => {
	const { className, ...otherProps } = props;
	return (
		<div
			{...otherProps}
			className={`core-loading-animation ${className}`}
		/>
	);
};

LineLoader.defaultProps = {
	className: '',
};

export default LineLoader;
