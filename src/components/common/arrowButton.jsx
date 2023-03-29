import React from 'react';
import classNames from 'classnames';
import PropTypes from 'prop-types';
import styled from 'styled-components';

import { ChevronRightSvg } from 'Assets/svg/feedPage/ChevronRightSvg';
import { LeftArrowSvg } from 'Assets/svg/rcInvite/LeftArrowSvg';

import colors from 'Static/typography/colors';

const StyledArrowButton = styled.div`
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	width: 3.6em;
	height: 3.6em;
	border-radius: 2em;
	display: flex;
	justify-content: center;
	align-items: center;
	cursor: pointer;
	transition: all 0.7s ease;

	&:not(.flat-arrows) {
		background: ${colors.WHITE};
		box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.15);
	}

	svg {
		width: 1.6em;
		height: 1.6em;
		stroke: ${colors.GREY_DS.G2};
		transition: all 0.2s ease-in-out 0s;
	}

	&.disabled {
		display: none;
	}

	&.prev-button {
		svg {
			transform: translateX(-50%);
			transform: rotate(180deg);
		}
	}

	&:hover {
		&:not(.flat-arrows) {
			box-shadow: 0 3px 10px 0 rgba(0, 0, 0, 0.2);
		}
	}
`;

const ArrowButton = ({
	className,
	flatArrows,
	onClick = null,
	icon,
	disabled,
}) => {
	const arrowClassNames = classNames(className, {
		'flat-arrows': flatArrows,
		disabled,
	});

	return (
		<StyledArrowButton
			className={arrowClassNames}
			onClick={!disabled ? onClick : null}
		>
			{icon || (flatArrows ? <LeftArrowSvg /> : <ChevronRightSvg />)}
		</StyledArrowButton>
	);
};

ArrowButton.propTypes = {
	className: PropTypes.string,
	flatArrows: PropTypes.bool,
};

export default ArrowButton;
