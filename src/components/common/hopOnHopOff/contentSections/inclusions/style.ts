/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const InclusionExclusionWrapper = styled.div<{
	$numberOfItemsToShow?: number;
	$showHoHoExperimentV2?: boolean;
}>`
	.title {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)}
		color: ${COLORS.GRAY.G2};
		margin-bottom: 1rem;
	}
	.content-html {
		width: 100%;
		ul {
			list-style: none;
			display: flex;
			flex-direction: column;
			gap: 0.375rem;
			transition: all 0.2s ease-in-out;
			li {
				display: flex;
				align-items: flex-start;
				margin: 0;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}

				${({ $numberOfItemsToShow }) =>
					$numberOfItemsToShow &&
					` 
					:nth-child(n + ${$numberOfItemsToShow + 1}) { 
						display: none;
					}
            	`}
				&::before {
					content: url('/static/svg/tick.svg');
					position: absolute;
					margin-top: 0.2rem;
					left: 0;
					@media (max-width: 768px) {
						content: url('/static/svg/tick-mobile.svg');
						transform: scale(0.8);
					}
				}

				padding-left: 0.5rem;
				p {
					width: 100%;
					margin: 0;
					&,
					* {
						${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)}
						color: ${COLORS.GRAY.G2};
					}
				}
				a {
					margin-left: 0.2rem;
					font-size: 14px;
					transform: translateY(-1.5px);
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
	}
	.exclusions {
		.content-html {
			ul {
				li {
					&::before {
						content: url('/static/svg/close.svg');

						@media (max-width: 768px) {
							content: url('/static/svg/close-mobile.svg');
							transform: scale(0.8);
						}
					}
				}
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
			${({ $showHoHoExperimentV2 }) =>
				$showHoHoExperimentV2
					? `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)}
		`
					: `
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)}
		`}
			margin-bottom: 0.75rem;
		}
		.content-html {
			ul {
				position: relative;
				padding: 0;
				padding-left: 1rem;
				li {
					padding-left: 8px;
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)}
					p {
						&,
						* {
							${getFontDetailsByLabel(
								TYPE_LABELS.PARAGRAPH_REGULAR,
							)}
						}
					}
					&::before {
						position: absolute;
						margin-top: 0rem;
						height: 1rem;
						width: 1rem;
						background-size: contain;
					}
				}
			}
		}
	}
`;
