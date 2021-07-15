/* Node Dependencies */
import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants */
import { strings } from 'Constants/strings';

/* Components */
import Conditional from './conditional';

/* Typography */
import TYPE_LABELS from 'Static/typography/labels';
import colors from 'Static/typography/colors';

const CancellationRibbon = styled.div`
	position: absolute;
	top: 1.6rem;
	left: 1.6rem;
	display: flex;
	align-self: center;
	background: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.MISC_TAG_HEAVY)};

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
	hasFreeCancellation: PropTypes.bool,
};

export default FreeCancellationRibbon;
