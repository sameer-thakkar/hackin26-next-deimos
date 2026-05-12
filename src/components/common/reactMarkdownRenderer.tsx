import { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import dynamic from 'next/dynamic';
import rehypeRaw from 'rehype-raw';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box } from '@headout/eevee';
import { css, cx } from '@headout/pixie/css';

import LinkCTA from 'Components/common/linkCTA';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import Conditional from './conditional';

const ExternalLinkPopup = dynamic(
	() => import('./externalLinkPopup/externalLinkPopup'),
	{
		ssr: false,
	},
);

const Content = styled.div<{ $hasTopBorder: boolean; $hasTopPadding: boolean }>`
	${({ $hasTopBorder }) =>
		$hasTopBorder &&
		`    border-top: 0.0625rem dashed ${colors.GREY_DS.G6};`}

	margin-top: -0.25rem;
	padding-top: ${({ $hasTopPadding }) => ($hasTopPadding ? '0.75rem' : '0')};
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

	&& > .tip-nudge-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	}

	&& a {
		text-decoration: underline;
	}

	p {
		display: none; // Hide standalone paragraphs; only render lists (paras in list items are shown via li > p rule below)
	}

	li > p {
		display: block; // ReactMarkdown wraps list item content in <p> tags, show these nested paragraphs
	}
`;

const tipNudgeText = css({
	color: 'core.candy.800', // or map to colors.HEADOUT_CANDY.DARK_TONE equivalent token
	marginBottom: 'space.12', // 0.75rem
});

export const ReactMarkdownRenderer = ({
	hasTopBorder = false,
	externalLinkPopupHeader,
	markdown,
	metadata,
	enableExternalLinksPopup = false,
	disableStyles,
	addOnlyListStyles = false,
	listOverideStyles,
	isFGT = false,
	hasTopPadding = true,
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
	isFGT?: boolean;
	hasTopPadding?: boolean;
}) => {
	const intl = useIntlAdapter();
	const markdownComponents = useMemo(
		() =>
			enableExternalLinksPopup
				? {
						a({ href, children, node, ...props }: any) {
							const hasTargetBlank =
								props.target === '_blank' ||
								node?.properties?.target === '_blank';

							if (hasTargetBlank) {
								return (
									<LinkCTA
										as='anchor'
										href={href}
										text={children}
										isExternalLink={true}
										target='_blank'
										rel='noopener noreferrer'
										underline={false}
										{...props}
									/>
								);
							}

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
		<Content $hasTopBorder={hasTopBorder} $hasTopPadding={hasTopPadding}>
			<Conditional if={isFGT}>
				<div className={cx('tip-nudge-text', tipNudgeText)}>
					{intl.t('FREE_GT_VARIANT_INFO_HEADING')}
				</div>
			</Conditional>
			<ReactMarkdown
				components={markdownComponents}
				rehypePlugins={[rehypeRaw]}
			>
				{markdown}
			</ReactMarkdown>
		</Content>
	);
};
