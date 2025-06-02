import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import dynamic from 'next/dynamic';
import rehypeRaw from 'rehype-raw';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ExternalLinkPopup = dynamic(
	() => import('./externalLinkPopup/externalLinkPopup'),
	{
		ssr: false,
	},
);

const Content = styled.div<{ $hasTopBorder: boolean }>`
	${({ $hasTopBorder }) =>
		$hasTopBorder &&
		`    border-top: 0.0625rem dashed ${colors.GREY_DS.G6};`}

	margin-top: -0.25rem;
	padding-top: 0.75rem;
	color: ${colors.GREY_DS.G3};

	ul {
		list-style: inherit;
		margin-left: 1rem;

		li {
			margin-bottom: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};

			::marker {
				font-size: 0.875rem;
				color: ${colors.GREY_DS.G2};
			}

			li {
				margin-top: 0.25rem;
				margin-bottom: 0;
				list-style-type: circle;

				li {
					list-style-type: square;
				}
			}
		}

		li:last-child {
			margin-bottom: 0;
		}
	}

	&& > *,
	&& a {
		${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};
	}

	&& a {
		text-decoration: underline;
	}

	p {
		display: none; //only render lists + nested lists; paras are not allowed
	}
`;

export const ReactMarkdownRenderer = ({
	hasTopBorder = false,
	externalLinkPopupHeader,
	markdown,
	metadata,
	enableExternalLinksPopup = false,
	disableStyles,
	addOnlyListStyles = false,
	listOverideStyles,
}: {
	markdown: string;
	hasTopBorder?: boolean;
	escapeHtml?: boolean;
	externalLinkPopupHeader?: string;
	metadata?: Record<string, any>;
	enableExternalLinksPopup?: boolean;
	disableStyles?: boolean;
	addOnlyListStyles?: boolean;
	listOverideStyles?: string;
}) => {
	const markdownComponents = useMemo(
		() =>
			enableExternalLinksPopup
				? {
						a({ href, children }: any) {
							return (
								<ExternalLinkPopup
									href={href ?? ''}
									externalLinkPopupHeader={
										externalLinkPopupHeader
									}
									metadata={metadata}
								>
									{children}
								</ExternalLinkPopup>
							);
						},
				  }
				: {},
		[externalLinkPopupHeader],
	);

	if (addOnlyListStyles) {
		return (
			<Box
				className={cx(
					css({
						'& ul': {
							listStyle: 'inherit',
							ml: '-space.6',
						},
						'& li': {
							marginBottom: 'space.8',
							'&:first-child': {
								marginTop: 'space.4',
							},
							'&:last-child': {
								marginBottom: '0',
							},

							'&::marker': {
								color: 'core.grey.800',
								fontSize: '0.875rem',
							},
						},

						'& a': {
							textDecoration: 'underline',
						},
					}),
					listOverideStyles ?? '',
				)}
			>
				<ReactMarkdown
					components={markdownComponents}
					rehypePlugins={[rehypeRaw]}
				>
					{markdown}
				</ReactMarkdown>
			</Box>
		);
	}

	if (disableStyles) {
		return (
			<ReactMarkdown
				components={markdownComponents}
				rehypePlugins={[rehypeRaw]}
			>
				{markdown}
			</ReactMarkdown>
		);
	}

	return (
		<Content $hasTopBorder={hasTopBorder}>
			<ReactMarkdown
				components={markdownComponents}
				rehypePlugins={[rehypeRaw]}
			>
				{markdown}
			</ReactMarkdown>
		</Content>
	);
};
