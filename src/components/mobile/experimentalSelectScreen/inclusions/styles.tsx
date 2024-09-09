/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const InfoBox = styled.div`
	border-radius: 0.25rem;
	position: relative;

	.openList {
		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
			padding: 0 !important;
			margin: 0 !important;
			line-height: 1rem;
		}
		ul {
			li {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
				position: relative;
				padding: 0;
				margin: 0;
				padding-left: 0.625rem;
				margin-bottom: 0.5rem;
				color: ${colors.GREY[66]};

				&:last-child {
					margin-bottom: 0.75rem;
				}

				&::after {
					content: '';
					position: absolute;
					height: 0.25rem;
					width: 0.25rem;
					color: ${colors.GREY[66]};
					margin: 0 auto;
					left: 0;
					top: 0;
					margin-top: 0.375rem;
				}
				li {
					&:first-child {
						margin-top: 0.375rem;
					}

					&::after {
						content: '';
						position: absolute;
						height: 0.0625rem;
						width: 0.25rem;
						margin: 0 auto;
						left: 0;
						margin-top: 0.46875rem;
						border-radius: 0;
					}
				}
			}
		}
	}
`;

export const InclusionSectionWrapper = styled.div<{
	$showPurpsBackground: boolean;
}>`
	padding: 0.75rem;
	background: ${colors.GREY.FA};
	max-height: 31.25rem;
	overflow: hidden;
	transition: max-height 300ms cubic-bezier(0.7, 0, 0.3, 1);
	border-top: 1px solid ${colors.GREY['F0']};

	ul {
		li {
			margin-bottom: 0.375rem;
			padding-left: 0.75rem;
			position: relative;
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
			&::after {
				content: '';
				position: absolute;
				height: 0.25rem;
				width: 0.25rem;
				left: 0;
				top: 0.0625rem;
				background: ${colors.GREY.G3};
				margin: 0 auto;
				border-radius: 50%;
				margin-top: 0.375rem;
			}
		}
	}
`;
