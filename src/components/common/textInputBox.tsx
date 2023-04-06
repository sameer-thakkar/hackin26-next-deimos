import React from 'react';

type OwnProps = {
    className?: string;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof TextInputBox.defaultProps;

// @ts-expect-error TS(7022): 'TextInputBox' implicitly has type 'any' because i... Remove this comment to see the full error message
const TextInputBox =(props: Props) => {
	const { className, ...otherProps } = props;
	return (
		<input
			type='text'
			{...otherProps}
			className={`core-text-input-box ${className}`}
		/>
	);
};

TextInputBox.defaultProps = {
	className: '',
};

export default TextInputBox;
