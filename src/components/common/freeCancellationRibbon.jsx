import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CancellationRibbon = styled.div`
	position: absolute;
	top: 0.91666em;
	left: 0.8em;
	display: flex;
	align-self: center;
	background: ${colors.WHITE};
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	line-height: 1;
	${({ isProductPage }) =>
		isProductPage
			? `
		font-size: 1.4em;
		padding: 0.572em;
	`
			: `
		font-size: 1.2em;
		padding: 0.3333em 0.66666em;
	`}
	border-radius: 0.2em;
	color: ${colors.GREY['44']};
	z-index: 10;
	@media (max-width: 768px) {
		line-height: 1em;
	}
`;

const FreeCancellationRibbon = ({
	hasFreeCancellation,
	isProductPage = false,
}) => (
	<Conditional if={hasFreeCancellation}>
		<CancellationRibbon isProductPage={isProductPage}>
			{strings.PPD_FREE_CANCEL}
		</CancellationRibbon>
	</Conditional>
);

FreeCancellationRibbon.propTypes = {
	hasFreeCancellation: PropTypes.bool.isRequired,
};

export default FreeCancellationRibbon;
