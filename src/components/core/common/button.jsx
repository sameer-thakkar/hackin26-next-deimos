import React from 'react';
import PropTypes from 'prop-types';

/**
 * This component handles the core button with two variants - primary and secondary
 * All classes can be overridden via a "styleClassName" and the disabled button
 * can be overridden via "disabledClassName"
 */
const Button = props => {
	const {
		styleClassName,
		disabledClassName,
		primary,
		disabled,
		borderButton,
		...modProps
	} = props;
	let computedClassName = primary
		? 'core-primary-button'
		: 'core-secondary-button';
	if (disabled) {
		computedClassName = disabledClassName;
	}
	return (
		<button
			className={`core-button ${computedClassName} ${styleClassName} ${
				borderButton ? 'border-button' : ''
			}`}
			{...modProps}
			onClick={e => {
				if (!disabled && props.onClick) {
					props.onClick(e);
				}
			}}
		>
			{props.children}
		</button>
	);
};

Button.propTypes = {
	styleClassName: PropTypes.string,
	disabledClassName: PropTypes.string,
	primary: PropTypes.bool,
	borderButton: PropTypes.bool,
	disabled: PropTypes.bool,
	children: PropTypes.node.isRequired,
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
