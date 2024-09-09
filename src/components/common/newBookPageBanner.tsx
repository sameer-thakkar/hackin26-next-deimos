import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled, { css } from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { PaxInfoSection } from 'Components/mobile/experimentalSelectScreen/paxInfoList';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const StyledBanner = styled.div<{
	showPromoBanner: boolean;
	clampText: boolean;
	isSingleItem: boolean;
	$isArabianGrandPrixProduct: boolean;
	$isExperimentalSelectPage?: boolean;
}>`
	width: 100%;
	max-width: 75rem;
	margin: ${({ showPromoBanner }) =>
		!showPromoBanner ? '2rem auto 0' : 'unset'};

	.markdown-container {
		background: ${colors.PALE_YELLOW};
		padding: 1rem 1.25rem;
		border-radius: 0.75rem;
		width: 50rem;

		.banner-heading {
			display: flex;
			margin-bottom: 0.5rem;
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};

			svg {
				margin-right: 0.5rem;
			}
		}

		ul {
			list-style: ${({ isSingleItem }) =>
				isSingleItem ? 'none' : 'disc'};
			margin-left: ${({ isSingleItem, $isExperimentalSelectPage }) =>
				isSingleItem
					? '0 !important'
					: $isExperimentalSelectPage
					? '0.625rem'
					: '1.25rem'};

			li {
				margin-left: 0.25rem;
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}

		p {
			${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
		}
	}

	@media (max-width: 768px) {
		max-width: auto;
		margin-top: 0;

		.markdown-container {
			width: ${({ $isExperimentalSelectPage }) =>
				$isExperimentalSelectPage ? '100%' : 'calc(100vw - 3rem)'};
			padding: 1rem;
			margin: auto;

			.banner-heading {
				margin-bottom: 0.75rem;
			}

			${({ clampText }) =>
				clampText &&
				`
            .markdown-wrapper {
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
            }

            .read-more-button {
                margin: 0.25rem 0 0 1.4375rem;
                color: ${colors.JOY_MUSTARD_3};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			}`}

			ul {
				li {
					margin-left: 0.1875rem;
					${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)}
				}
			}

			p {
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}
		}
	}

	${({ $isArabianGrandPrixProduct }) =>
		$isArabianGrandPrixProduct &&
		css`
			margin-top: 0.75rem;

			.markdown-container {
				width: 100%;
			}

			@media (max-width: 768px) {
				margin-top: 0 !important;
				margin-bottom: 0.75rem !important;

				.markdown-container {
					padding: 1rem 1.625rem;
				}
			}
		`};
`;

type BookPageBannerProps = {
	id?: string;
	markdown?: any;
	showHeading?: boolean;
	showPromoBanner?: boolean;
	shouldClampText?: boolean;
	isExperimentalSelectPage?: boolean;
};

const NewBookPageBanner = ({ markdown }: BookPageBannerProps) => {
	return <PaxInfoSection markdown={markdown} />;
};

export default NewBookPageBanner;
