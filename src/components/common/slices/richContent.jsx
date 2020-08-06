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
	font-size: 2em;
	line-height: 1.62;
	:empty {
		height: 1em;
		display: block;
	}
	@media (max-width: 768px) {
		font-size: 1.5em;
		:empty {
			height: 2.34em;
		}
	}
`;

export const hyperlink = styled.a`
	font-family: ${fonts.AVENIR};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.NORMAL};
	line-height: 1.62;
	color: ${colors.PURPLE};
`;

export const TitleTextCombo = styled.div`
	display: grid;
	grid-row-gap: 3em;
	h2 {
		margin: 0;
		font-size: 3em;
		font-family: ${fonts.GRAPHIK};
		font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	}
	p {
		font-size: 2em;
	}
	margin-bottom: ${({ noMargin }) => (noMargin ? '0px' : '2em')};
	@media (max-width: 768px) {
		grid-row-gap: 1.5em;
		h2 {
			font-size: 2em;
		}
	}
`;

export const H2 = styled.h2`
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-size: 3em;
	line-height: 1.08;
	& + * {
		${({ noMargin }) =>
			!noMargin
				? `
			margin-top: 2em;
		`
				: ``}
	}
	@media (max-width: 768px) {
		font-size: 2em;
	}
`;

export const H3 = styled.h3`
	font-family: ${fonts.GRAPHIK};
	font-style: normal;
	font-weight: ${fonts.FONT_WEIGHT.SEMI_BOLD};
	font-size: 2em;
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
	font-size: 8px;
	ul,
	ol {
		margin-left: 2em;
		line-height: 1.62;
		li {
			font-family: ${fonts.AVENIR};
			font-style: normal;
			font-weight: normal;
			font-size: 2em;
			line-height: 1.62;
		}
		list-style: initial;
	}
	& div a,
	& p a {
		font-size: inherit;
	}

	@media (max-width: 768px) {
		ul,
		ol {
			li {
				font-size: 1.5em;
			}
		}
	}
`;

const RichContent = ({ render, noMargin = false }) => {
	return (
		<StyledRichContent noMargin={noMargin}>
			<RichText
				render={render}
				className={'block'}
				elements={{
					paragraph: Paragraph,
					heading2: H2,
					heading3: H3,
					strong: Strong,
					hyperlink: hyperlink,
				}}
			/>
		</StyledRichContent>
	);
};

RichContent.propTypes = {
	render: PropTypes.any,
};

export default RichContent;
