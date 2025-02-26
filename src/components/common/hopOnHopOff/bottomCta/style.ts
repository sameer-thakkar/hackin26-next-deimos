/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { SavedTag } from 'Components/common/priceBlock';
import { PricingSection } from 'Components/common/priceTagSection';

import TYPE_LABELS from 'Static/typography/labels';

export const BottomCtaWrapper = styled.div<{
	$hadDiscount?: boolean;
	$startAnimation?: boolean;
	$hasSelectedVariant?: boolean;
	$isSingleVariant?: boolean;
}>`
	position: relative;
	z-index: 5;

	min-height: 4.5rem;
	width: 100%;

	display: flex;
	justify-content: space-between;

	padding: 0.75rem 1rem 1rem;
	border: 1px solid #e2e2e2;
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	${({ $hasSelectedVariant, $isSingleVariant }) =>
		(!$hasSelectedVariant || $isSingleVariant) &&
		`
	
		box-shadow: 0px -2px 12px 0px #0000001A;
	`};

	.proceed-button {
		min-width: 13.6875rem;

		&.proceed {
			min-width: 11.625rem;
		}

		display: flex;
		flex-direction: row-reverse;
		justify-content: center;
		span:not(.arrow-wrapper, .arrow) {
			svg {
				transform: translateY(0.2125rem);
			}
			@keyframes bounceAlpha {
				0%,
				10.18% {
					transform: translateY(0px) scale(1);
					animation-timing-function: cubic-bezier(0.6, 0, 0.4, 1);
				}
				4.5%,
				13.77% {
					transform: translateY(-10px) scaleX(0.9);
				}
				9.18%,
				18.36% {
					transform: translateY(0px) scale(1);
				}
			}
			.arrow-wrapper {
				display: flex;
				flex-direction: column;
				height: 12px;
				width: 12px;

				.arrow {
					display: inline-block;

					${({ $startAnimation }) =>
						$startAnimation &&
						`
                        animation-name: bounceAlpha;
                        animation-duration: 9.8s;
                        animation-iteration-count: infinite;
                        animation-delay: 0.5s;
                    `}

					svg {
						width: 9.5px;
						height: 4.75px;
						path {
							stroke: ${COLORS.BRAND_COLORS.WHITE};
						}
					}
				}
				.segunda {
					animation-delay: 0.535s;
				}
			}
		}
	}

	${({ $hadDiscount }) =>
		$hadDiscount &&
		`
        flex-direction: column;

        .proceed-button {
            margin-top: 1rem;
            width: 100%;
        }
    `};

	${PricingSection} {
		margin-top: 0;
		.price {
			.scratch-price {
				.from,
				.original {
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
					color: ${COLORS.GRAY.G3};
				}
			}
			.final {
				${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				color: ${COLORS.GRAY.G2};
			}
		}

		.discount-wrapper {
			margin-bottom: 0.125rem;
			${SavedTag} {
				padding-top: 0.0625rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
			}
		}
	}
`;

export const VariantStrip = styled.div<{ $hasSelectedVariant?: boolean }>`
	padding: 0.625rem 1rem;
	width: 100%;
	background-color: ${COLORS.BRAND_COLORS.WHITE};

	display: flex;
	z-index: 0;
	border-top: 1px solid ${COLORS.GRAY.G6};
	justify-content: space-between;

	${({ $hasSelectedVariant }) =>
		$hasSelectedVariant &&
		`
		box-shadow: 0px -2px 12px 0px #0000001A;
	`};

	.variant-name {
		display: flex;
		align-items: center;
		width: calc(100% - 1rem);

		.text {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			overflow: hidden;
			text-overflow: ellipsis;
			white-space: nowrap;
			width: fit-content;
			height: 18px;
		}

		svg {
			margin-right: 0.375rem;
			min-height: 1rem;
			min-width: 1rem;
			margin-bottom: 1px;
		}
	}

	.edit-button {
		min-height: 1rem;
		min-width: 1rem;
	}
`;
