import React from 'react';

type OwnProps = {
    className?: string;
    label?: string;
    value?: string;
    required?: boolean;
    description?: string;
    errorMessage?: string;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof TextInput.defaultProps;

// @ts-expect-error TS(7022): 'TextInput' implicitly has type 'any' because it d... Remove this comment to see the full error message
const TextInput =(props: Props) => {
	const {
		className,
		label,
		description,
		errorMessage,
		value,
		required,
		...otherProps
	} = props;
	return (
		<div className='core-text-input-wrapper'>
			{label ? (
				<div className='core-text-input-label'>{label}</div>
			) : null}
			<input
				type='text'
				value={value}
				{...otherProps}
				className={`core-text-input ${className} ${
					required && !value ? 'input-empty' : ''
				} ${errorMessage ? 'input-error' : ''}`}
			/>
			{errorMessage ? (
				<p className='core-text-input-error'>{errorMessage}</p>
			) : (
				<p className='core-text-input-description'>{description}</p>
			)}
		</div>
	);
};

TextInput.defaultProps = {
	className: '',
	required: false,
};

export default TextInput;
