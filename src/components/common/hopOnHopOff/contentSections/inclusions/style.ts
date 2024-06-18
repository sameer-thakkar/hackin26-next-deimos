import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const InclusionExclusionWrapper = styled.div<{
	$numberOfItemsToShow?: number;
}>`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		color: ${COLORS.GRAY.G2};
		margin-bottom: 1rem;
	}
	ul {
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: 0.375rem;
		transition: all 0.2s ease-in-out;

		li {
			display: flex;
			align-items: flex-start;

			${({ $numberOfItemsToShow }) =>
				$numberOfItemsToShow &&
				` 
                :nth-child(n + ${$numberOfItemsToShow + 1}) { 
                    display: none;
                }
            `}

			.content-html {
				width: 100%;
				margin: 0;
				&,
				* {
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
					color: ${COLORS.GRAY.G2};
				}
			}

			svg {
				margin-right: 0.5rem;
				margin-top: 0.125rem;
				height: 1.5rem;
				width: 1.5rem;
				min-width: 1.5rem;
			}
		}
	}

	.show-more {
		display: flex;
		align-items: center;

		margin-top: 0.5rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.TEXT.PURPS_3};
		cursor: pointer;

		svg {
			height: 0.875rem;
			width: 0.875rem;
			margin-left: 0.25rem;
			margin-top: 0.125rem;
			transition: transform 0.2s ease-in-out;
			path {
				stroke: ${COLORS.TEXT.PURPS_3};
			}
		}
	}

	@media (max-width: 768px) {
		.title {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
			margin-bottom: 0.75rem;
		}
		ul {
			li {
				.content-html {
					&,
					* {
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
					}
				}
				svg {
					margin-right: 0.375rem;
					margin-top: 0.125rem;
					height: 1rem;
					width: 1rem;
					min-width: 1rem;
				}
			}
		}
	}
`;
