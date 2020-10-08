import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CancellationRibbon = styled.div`
	position: absolute;
	top: 0.8em;
	left: 1em;
	display: flex;
	align-self: center;
	background: ${colors.GREY[46]};
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-size: 1em;
	text-transform: uppercase;
	line-height: 1em;
	padding: 0.2em 0.8em;
	border-radius: 0.2em;
	color: ${colors.WHITE};
	z-index: 10;
`;

const FreeCancellationRibbon = ({ hasFreeCancellation }) => (
	<Conditional if={hasFreeCancellation}>
		<CancellationRibbon>{strings.PPD_FREE_CANCEL}</CancellationRibbon>
	</Conditional>
);

FreeCancellationRibbon.propTypes = {
	hasFreeCancellation: PropTypes.bool.isRequired,
};

export default FreeCancellationRibbon;
