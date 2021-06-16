import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { strings } from 'Constants/strings';
import Conditional from './conditional';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const CancellationRibbon = styled.div`
	position: absolute;
	top: 1.6rem;
	left: 1.6rem;
	display: flex;
	align-self: center;
	background: ${colors.WHITE};
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	${({ isProductPage }) =>
		isProductPage
			? `
		font-size: 1.2em;
		padding: 0.6rem 0.8rem;
	`
			: `
		font-size: 1.2em;
		padding: 0.33333333em 0.66666666em;
	`}
	border-radius: 0.2em;
	color: ${colors.GREY['44']};
	z-index: 10;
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
