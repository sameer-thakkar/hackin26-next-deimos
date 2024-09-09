import React from 'react';
import { RichText } from 'prismic-reactjs';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

/* Fonts/Colors */
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Paragraph = styled.div<{ hasOnlyInlineEl: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};

	&:not(:last-child) {
		padding-bottom: 1.5rem;
	}

	&& {
		${({ hasOnlyInlineEl }) =>
			hasOnlyInlineEl
				? ` 
                    padding-bottom: 1rem;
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
		height: 0.5rem;
		padding-bottom: 0;
		display: block;
	}

	@media (max-width: 768px) {
		:empty {
			height: 1.4625rem;
		}
		&& {
			${({ hasOnlyInlineEl }) =>
				hasOnlyInlineEl ? 'padding-bottom: 0.75rem;' : ''}
		}
	}
`;

export const TitleTextCombo = styled.div<{ noMargin?: boolean }>`
	display: grid;
	grid-row-gap: 1.5rem;
	margin-bottom: ${({ noMargin }) => (noMargin ? '0' : '1.25rem')};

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
		grid-row-gap: 0.9375rem;

		&& h2 {
			margin: 0;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		}
	}
`;

export const H2 = styled.h2<{ noMargin?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};

	& + * {
		${({ noMargin }) =>
			!noMargin
				? `
            margin-top: 0.9375rem;
        `
				: ``}
	}

	@media (max-width: 768px) {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	}
`;

export const H3 = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	margin-bottom: 1rem;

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
	max-width: 49.5rem;

	ul,
	ol {
		margin-left: 0.875rem;
		list-style: initial;

		li {
			::marker {
				font-size: 0.5625rem;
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
				font-size: 0.875rem;
			}
		}
		max-width: unset;
	}
`;
const isOnlyInlineElement = (spans: any, fullText: any) =>
	spans.some(
		(span: any) =>
			['strong', 'hyperlink'].includes(span.type) &&
			fullText.length === span.end,
	);
const StyledParagraph = ({ children, spans, text }: any) => (
	<Paragraph hasOnlyInlineEl={isOnlyInlineElement(spans, text)}>
		{children}
	</Paragraph>
);

const StyledH2: React.FC<React.PropsWithChildren<Record<string, any>>> = ({
	children,
}) => <H2>{children}</H2>;
const StyledH3: React.FC<React.PropsWithChildren<Record<string, any>>> = ({
	children,
}) => <H3>{children}</H3>;
const StyledStrong: React.FC<React.PropsWithChildren<Record<string, any>>> = ({
	children,
}) => <Strong>{children}</Strong>;
const StyledHyperlink = ({ children, data }: any) => (
	<Hyperlink
		href={data?.url}
		target={data?.target}
		onClick={e => e.stopPropagation()}
	>
		{children}
	</Hyperlink>
);

type RichContentProps = {
	render?: any;
};

// @ts-expect-error TS(2339): Property 'noMargin' does not exist on type 'RichCo... Remove this comment to see the full error message
const RichContent = ({ render, noMargin = false }: RichContentProps) => {
	return (
		// @ts-expect-error TS(2769): No overload matches this call.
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

export default RichContent;
