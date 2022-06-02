import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import Conditional from 'Components/common/conditional';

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

/**
 * This component handles the core button with two variants - primary and secondary
 * All classes can be overridden via a "styleClassName" and the disabled button
 * can be overridden via "disabledClassName"
 */
const Button = ({
	styleClassName,
	customStyle,
	disabledClassName,
	primary,
	disabled,
	borderButton,
	buttonSvg,
	onClick,
	children,
	...modProps
}) => {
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
			style={customStyle}
		>
			<ButtonTextWrapper className='block'>{children}</ButtonTextWrapper>
			<Conditional if={buttonSvg}>
				<ButtonSvgWrapper>{buttonSvg}</ButtonSvgWrapper>
			</Conditional>
		</ButtonWrapper>
	);
};

Button.propTypes = {
	styleClassName: PropTypes.string,
	disabledClassName: PropTypes.string,
	primary: PropTypes.bool,
	borderButton: PropTypes.bool,
	disabled: PropTypes.bool,
	children: PropTypes.node,
	onClick: PropTypes.func,
};

Button.defaultProps = {
	styleClassName: '',
	disabledClassName: 'core-disabled-button',
	primary: true,
	disabled: false,
	borderButton: false,
};

export default Button;
