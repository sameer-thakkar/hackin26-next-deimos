/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { RichText } from 'prismic-reactjs';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';

export const Paragraph = styled.div`
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	font-size: 1.6em;
	line-height: 1.62;

	:empty {
		height: 1em;
		display: block;
	}

	@media (max-width: 768px) {
		font-size: 1.4em;

		:empty {
			height: 2.34em;
		}
	}
`;

export const TitleTextCombo = styled.div`
	display: grid;
	grid-row-gap: 2.4em;
	margin-bottom: ${({ noMargin }) => (noMargin ? '0' : '2em')};

	h2 {
		margin: 0;
		font-size: 2.4em;
		line-height: 1.08;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	}

	p {
		font-size: 2em;
	}

	@media (max-width: 768px) {
		grid-row-gap: 1.5em;

		p {
			font-size: 1.4em;
		}

		h2 {
			font-size: 2.4em;
		}
	}
`;

export const H2 = styled.h2`
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-size: 2.4em;
	line-height: 1.2;

	& + * {
		${({ noMargin }) =>
			!noMargin
				? `
			margin-top: 1.5em;
		`
				: ``}
	}

	@media (max-width: 768px) {
		font-size: 2.4em;
	}
`;

export const H3 = styled.h3`
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-size: 1.6em;
	letter-spacing: 0.0035em;
	line-height: 24px;

	@media (max-width: 768px) {
		font-size: 1.2em;
	}
`;

export const Strong = styled.strong`
	font-family: ${fonts.GRAPHIK};
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
`;

const StyledRichContent = styled.div`
	color: ${colors.GREY[44]};
	font-size: 10px;

	ul,
	ol {
		margin-left: 2em;
		line-height: 1.62;
		list-style: initial;

		li {
			font-family: ${fonts.AVENIR};
			font-style: normal;
			font-weight: normal;
			font-size: 1.6em;
			line-height: 1.62;
		}
	}

	& div a,
	& p a {
		font-size: inherit;
		font-family: ${fonts.AVENIR};
		font-style: normal;
		font-weight: ${fonts.FONT_WEIGHT.NORMAL};
		line-height: 1.62;
		color: ${colors.PURPLE};
		text-decoration: none;
	}

	@media (max-width: 768px) {
		ul,
		ol {
			li {
				font-size: 1.4em;
			}
		}
	}
`;

const StyledParagraph = ({ children }) => <Paragraph>{children}</Paragraph>;
const StyledH2 = ({ children }) => <H2>{children}</H2>;
const StyledH3 = ({ children }) => <H3>{children}</H3>;
const StyledStrong = ({ children }) => <Strong>{children}</Strong>;

const RichContent = ({ render, noMargin = false }) => (
	<StyledRichContent noMargin={noMargin}>
		<RichText
			render={render}
			className={'block'}
			elements={{
				paragraph: StyledParagraph,
				heading2: StyledH2,
				heading3: StyledH3,
				strong: StyledStrong,
			}}
		/>
	</StyledRichContent>
);

RichContent.propTypes = {
	render: PropTypes.any,
};

export default RichContent;
