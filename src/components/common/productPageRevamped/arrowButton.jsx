import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import EmbedSvg from '../embedSVG';
import colors from 'Static/typography/colors';

const ArrowButtonWrapper = styled.div`
	position: absolute;
	top: 50%;
	margin-top: -2em;
	width: 4em;
	height: 4em;
	border-radius: 2em;
	transition: all 0.7s ease;

	${props =>
		!props.flatArrows &&
		`background: ${colors.WHITE}; 
        box-shadow: 0 2px 5px 0 rgba(0, 0, 0, 0.15);`}

	.arrow-svg {
		width: 1.5em;
		height: 1.5em;
		margin: 1.3em;
		fill: ${colors.CHARCOAL};
		stroke: ${colors.CHARCOAL};
		transition: all 0.7s ease;
	}

	&.prev-button {
		svg {
			transform: translateX(-50%);
			transform: rotate(180deg);
		}
	}

	&.next-button {
		${props =>
			!props.flatArrows &&
			`box-shadow: 0 -2px 5px 0 rgba(0, 0, 0, 0.15);`}
	}
`;

const ArrowButton = ({ className, flatArrows }) => {
	const arrowSvg = flatArrows
		? require('Static/svg/rc-invite.svg')
		: require('Static/svg/feed-page.svg');
	return (
		<ArrowButtonWrapper flatArrows={flatArrows} className={className}>
			<EmbedSvg
				className={'arrow-svg'}
				path={arrowSvg}
				symbolID={flatArrows ? 'left-arrow' : 'chevron-right'}
			/>
		</ArrowButtonWrapper>
	);
};

ArrowButton.propTypes = {
	className: PropTypes.string,
	flatArrows: PropTypes.bool,
};

export default ArrowButton;
