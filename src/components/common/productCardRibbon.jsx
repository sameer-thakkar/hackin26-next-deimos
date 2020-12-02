import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import product from 'Static/svg/product.svg';
import EmbedSVG from 'Components/common/embedSVG';
import Conditional from 'Components/common/conditional';
import LSpan from './localizedTags/localizedSpan';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

const StyledRibbon = styled.div`
	padding: 0.3333em 0.66666em;
	background: ${colors.WHITE};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
	font-family: ${fonts.GRAPHIK};
	position: absolute;
	z-index: 1;
	top: 0.8em;
	left: 0.8em;
	color: ${colors.GREY['44']};

	box-shadow: 0px 4px 6px rgba(0, 0, 0, 0.08);
	display: grid;
	grid-template-columns: auto auto;
	grid-column-gap: 0.5em;
	align-items: center;
	border-radius: 0.2em;
	font-size: 1.2em;
	font-weight: 500;
	line-height: 1.166666em;

	.generic-ribbon-icon {
		height: 1.1em;
		width: 1.1em;
	}
`;

const FloatingRibbon = ({ string, iconSymbolID = false }) => (
	<StyledRibbon>
		<Conditional if={iconSymbolID}>
			<EmbedSVG
				path={product}
				symbolID={iconSymbolID}
				className='generic-ribbon-icon'
			/>
		</Conditional>
		<LSpan className='block'>{string}</LSpan>
	</StyledRibbon>
);

FloatingRibbon.propTypes = {
	string: PropTypes.string.isRequired,
	iconSymbolID: PropTypes.string,
};

export default FloatingRibbon;
