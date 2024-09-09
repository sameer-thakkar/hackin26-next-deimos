import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import colors from 'Static/typography/colors';

const StyledSpinner = styled.div<{ $size: number; $trackColor?: string }>`
	position: relative;
	${({ $size }) => `
        width: ${$size}rem;
        height: ${$size}rem;
        `}
	margin: auto;

	&:before,
	&:after {
		content: '';
		position: absolute;
		transform: translateX(-50%);
		width: 100%;
		height: 100%;
		border-radius: 100%;
		border: 0.3125rem solid transparent;
		border-top-color: ${colors.GREY.E2};
	}

	&:before {
		z-index: 10;
		animation: spin 1s infinite;
	}

	&:after {
		border: 0.3125rem solid ${({ $trackColor }) => $trackColor};
	}

	@keyframes spin {
		0% {
			transform: translateX(-50%) rotate(0deg);
		}
		100% {
			transform: translateX(-50%) rotate(360deg);
		}
	}
`;

const ButtonSpinner = ({
	className = '',
	size = 2,
	trackColor = colors.BRAND_COLORS.SLATE_BLACK,
	...rest
}) => {
	return (
		<StyledSpinner
			$size={size}
			className={className}
			$trackColor={trackColor}
			{...rest}
		/>
	);
};

export default ButtonSpinner;
