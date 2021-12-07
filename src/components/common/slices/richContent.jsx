/* Node Dependencies */
import React from 'react';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import { RichText } from 'prismic-reactjs';
import { getFontDetailsByLabel } from '@headout/aer';
/* Fonts/Colors */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Paragraph = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};

	&:not(:last-child) {
		padding-bottom: 2.4rem;
	}

	&& {
		${({ hasOnlyInlineEl }) =>
			hasOnlyInlineEl
				? ` 
					padding-bottom: 1.6rem;
					a {
						text-decoration: none;
						:hover {
							color: ${colors.CANDY_1};
							text-decoration: underline;
						}
					}
				`
				: ''}
	}

	:empty:not(:last-child) {
		height: 0.8rem;
		padding-bottom: 0;
		display: block;
	}

	@media (max-width: 768px) {
		:empty {
			height: 2.34em;
		}
		&& {
			${({ hasOnlyInlineEl }) =>
				hasOnlyInlineEl ? 'padding-bottom: 1.2rem;' : ''}
		}
	}
`;

export const TitleTextCombo = styled.div`
	display: grid;
	grid-row-gap: 2.4em;
	margin-bottom: ${({ noMargin }) => (noMargin ? '0' : '2em')};

	&& h2 {
		margin: 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}

	&& h3 {
		margin: 0;
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}

	p {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
	}

	@media (max-width: 768px) {
		grid-row-gap: 1.5em;

		&& h2 {
			margin: 0;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

export const H2 = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

	& + * {
		${({ noMargin }) =>
			!noMargin
				? `
			margin-top: 1.5em;
		`
				: ``}
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const H3 = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-bottom: 1.6rem;

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

export const Strong = styled.strong`
	font-weight: 500;
`;

export const Hyperlink = styled.a``;

const StyledRichContent = styled.div`
	color: ${colors.GREY[44]};
	font-size: 10px;
	max-width: 79.2rem;

	ul,
	ol {
		margin-left: 1.4rem;
		list-style: initial;

		li {
			::marker {
				font-size: 0.9rem;
			}
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		}
	}

	& div a,
	& p a,
	& li a {
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
		color: ${colors.CANDY_1};
		text-decoration: underline;
		:visited {
			color: ${colors.BRAND_COLORS.PURPS};
		}
		:hover {
			color: ${colors.HEADOUT_CANDY.DARK_TONE};
		}
	}

	@media (max-width: 768px) {
		ul,
		ol {
			li {
				font-size: 1.4em;
			}
		}
		max-width: unset;
	}
`;
const isOnlyInlineElement = (spans, fullText) =>
	spans.some(
		span =>
			['strong', 'hyperlink'].includes(span.type) &&
			fullText.length === span.end,
	);
const StyledParagraph = ({ children, spans, text }) => (
	<Paragraph hasOnlyInlineEl={isOnlyInlineElement(spans, text)}>
		{children}
	</Paragraph>
);
const StyledH2 = ({ children }) => <H2>{children}</H2>;
const StyledH3 = ({ children }) => <H3>{children}</H3>;
const StyledStrong = ({ children }) => <Strong>{children}</Strong>;
const StyledHyperlink = ({ children, data }) => (
	<Hyperlink
		href={data?.url}
		target={data?.target}
		onClick={e => e.stopPropagation()}
	>
		{children}
	</Hyperlink>
);

const RichContent = ({ render, noMargin = false }) => {
	return (
		<StyledRichContent noMargin={noMargin}>
			<RichText
				render={render}
				elements={{
					paragraph: StyledParagraph,
					heading2: StyledH2,
					heading3: StyledH3,
					strong: StyledStrong,
					hyperlink: StyledHyperlink,
				}}
			/>
		</StyledRichContent>
	);
};

RichContent.propTypes = {
	render: PropTypes.any,
};

export default RichContent;
