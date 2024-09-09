import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

const ButtonWrapper = styled.button.attrs(props => ({
	disabled: props.disabled,
}))`
	display: flex;
	align-items: center;
	justify-content: center;
`;

const ButtonTextWrapper = styled.span`
	white-space: pre;
	font-size: 20px;
`;

const ButtonSvgWrapper = styled.span`
	white-space: pre;
`;

type OwnProps = {
	styleClassName?: string;
	disabledClassName?: string;
	primary?: boolean;
	borderButton?: boolean;
	disabled?: boolean;
	children?: React.ReactNode;
	onClick?: (...args: any[]) => any;
};

// @ts-expect-error TS(2456): Type alias 'Props' circularly references itself.
type Props = OwnProps & typeof Button.defaultProps;

/**
 * This component handles the core button with two variants - primary and secondary
 * All classes can be overridden via a "styleClassName" and the disabled button
 * can be overridden via "disabledClassName"
 */
// @ts-expect-error TS(7022): 'Button' implicitly has type 'any' because it does... Remove this comment to see the full error message
const Button = ({
	styleClassName,
	disabledClassName,
	primary,
	disabled,
	borderButton,
	onClick,
	children,
	...modProps
}: Props) => {
	let computedClassName = primary
		? 'core-primary-button'
		: 'core-secondary-button';
	if (disabled) {
		computedClassName = disabledClassName;
	}

	return (
		<ButtonWrapper
			className={`core-button ${computedClassName} ${styleClassName} ${
				borderButton ? 'border-button' : ''
			}`}
			{...modProps}
			onClick={e => {
				if (!disabled && onClick) {
					onClick(e);
				}
			}}
			disabled={disabled}
		>
			<ButtonTextWrapper className='btn-text-wrapper block'>
				{children}
			</ButtonTextWrapper>
		</ButtonWrapper>
	);
};

Button.defaultProps = {
	styleClassName: '',
	disabledClassName: 'core-disabled-button',
	primary: true,
	disabled: false,
	borderButton: false,
};

export default Button;
