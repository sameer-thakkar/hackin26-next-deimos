import React from 'react';
import DOMPurify from 'isomorphic-dompurify';
import styled from 'styled-components';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getFontDetailsByLabel } from '@headout/aer';

export const RedemptionContainer = styled.div`
	.footer-instructions {
		h2,
		p > strong {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
			color: ${colors.GREY_DS.G2};
			margin-top: 24px;
			margin-bottom: 8px;
		}

		h3,
		b {
			font-family: halyard-text;
			font-weight: 400;
			font-size: 14px;
			line-height: 20px;
			color: ${colors.GREY_DS.G2};
		}

		li,
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			color: ${colors.GREY_DS.G2};
		}

		img {
			margin: 24px 0;
		}

		a {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			margin-top: 8px;
		}

		p > strong,
		b {
			display: inline-block !important;
		}

		ul,
		ol {
			margin: 0px;
			padding-left: 20px;
			list-style: square;
		}

		ul ::marker,
		ol::marker {
			font-size: 8px;
			text-align: center;
		}
	}
`;

export default function RedemptionInstruction({ data }) {
	return (
		<RedemptionContainer>
			<div
				className='footer-instructions'
				dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(data) }}
			/>
		</RedemptionContainer>
	);
}
