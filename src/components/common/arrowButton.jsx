import classNames from 'classnames';
import PropTypes from 'prop-types';
import React from 'react';
import styled from 'styled-components';

import EmbedSvg from './embedSVG';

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
		background: white;
		box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.15);
	}

	svg {
		width: 1.6em;
		height: 1.6em;
		fill: #444444;
		stroke: #444444;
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
	const arrowSvg = flatArrows
		? require('Static/svg/rc-invite.svg')
		: require('Static/svg/feed-page.svg');
	const arrowClassNames = classNames(className, {
		'flat-arrows': flatArrows,
		disabled,
	});
	return (
		<StyledArrowButton
			className={arrowClassNames}
			onClick={!disabled ? onClick : null}
		>
			{icon || (
				<EmbedSvg
					path={arrowSvg}
					symbolID={flatArrows ? 'left-arrow' : 'chevron-right'}
				/>
			)}
		</StyledArrowButton>
	);
};

ArrowButton.propTypes = {
	className: PropTypes.string,
	flatArrows: PropTypes.bool,
};

export default ArrowButton;
