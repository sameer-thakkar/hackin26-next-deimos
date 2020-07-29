import React from 'react';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import PropTypes from 'prop-types';

const StyledChevron = styled.div`
	width: 1.25em;
	height: 1.25em;
	display: inline-block;
	position: relative;
	cursor: pointer;
	&::before,
	&::after {
		content: '';
		top: 0.5em;
		position: absolute;
		width: 0.75em;
		height: 0.1em;
		background-color: ${colors.GREY[44]};
		display: inline-block;
		transition: all 0.2s ease !important;
	}
	&::before {
		left: 0;
		transform: rotate(45deg);
	}
	&::after {
		right: 0;
		-webkit-transform: rotate(-45deg);
		transform: rotate(-45deg);
	}
	${({ isActive }) => {
		return isActive
			? `&::before {
      -webkit-transform: rotate(-45deg);
              transform: rotate(-45deg);
      }
    &::after {
      -webkit-transform: rotate(45deg);
              transform: rotate(45deg);
    }
    `
			: '';
	}}
	@media(max-width: 768px) {
		width: 1.2em;
		height: 1.2em;
	}
`;

const Chevron = (props) => <StyledChevron {...props}></StyledChevron>;

Chevron.prototype = {
	isActive: PropTypes.bool.isRequired,
};

export default Chevron;
