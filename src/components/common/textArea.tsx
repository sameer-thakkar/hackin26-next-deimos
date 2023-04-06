import React from 'react';

type OwnProps = {
    className?: string;
    value?: string;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof TextArea.defaultProps;

// @ts-expect-error TS(7022): 'TextArea' implicitly has type 'any' because it do... Remove this comment to see the full error message
const TextArea =(props: Props) => {
	const { className, ...otherProps } = props;
	return (
		<textarea className={`core-text-area ${className}`} {...otherProps} />
	);
};

TextArea.defaultProps = {
	className: '',
};

export default TextArea;
