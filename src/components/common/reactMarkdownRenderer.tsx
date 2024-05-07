import ReactMarkdown from 'react-markdown';
// @ts-expect-error TS(7016): Could not find a declaration file for module... Remove this comment to see the full error message
import htmlParser from 'react-markdown/plugins/html-parser';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Content = styled.div<{ $hasTopBorder: boolean }>`
	${({ $hasTopBorder }) =>
		$hasTopBorder && `	border-top: 0.1rem dashed ${colors.GREY_DS.G6};`}

	margin-top: -0.4rem;
	padding-top: 1.2rem;
	color: ${colors.GREY_DS.G3};

	ul {
		list-style: inherit;
		margin-left: 1.6rem;

		li {
			margin-bottom: 0.8rem;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)};

			::marker {
				font-size: 1.4rem;
				color: ${colors.GREY_DS.G2};
			}

			li {
				margin-top: 0.4rem;
				margin-bottom: 0;
				list-style: '-  ';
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
	escapeHtml = false,
	markdown,
}: {
	hasTopBorder?: boolean;
	escapeHtml?: boolean;
	markdown: string;
}) => (
	<Content $hasTopBorder={hasTopBorder}>
		<ReactMarkdown
			escapeHtml={escapeHtml}
			astPlugins={[htmlParser()]}
			source={markdown}
			linkTarget='_blank'
		/>
	</Content>
);
