import React from 'react';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import PropTypes from 'prop-types';

const StyledChevron = styled.div`
	width: 1.6rem;
	height: 1.6rem;
	display: inline-block;
	position: relative;
	cursor: pointer;
	&::before,
	&::after {
		content: '';
		top: 0.75rem;
		position: absolute;
		width: 1rem;
		height: 0.2rem;
		background-color: ${colors.GREY[44]};
		display: inline-block;
		transition: all 0.2s ease !important;
		border-radius: 0.4rem;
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
		width: 1.6rem;
		height: 1.6rem;
		&::before,
		&::after {
		}
	}
`;

const Chevron = props => <StyledChevron {...props}></StyledChevron>;

Chevron.prototype = {
	isActive: PropTypes.bool,
};

export default Chevron;
