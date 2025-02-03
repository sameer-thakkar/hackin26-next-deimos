/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import Price from 'Components/common/price';
import { SavedTag } from 'Components/common/priceBlock';

import { DiscountTagOpener } from 'Assets/svg/discountTagOpener';

import { getSavingsPercent } from 'Utils/productUtils';

import { strings } from 'Constants/strings';

import TYPE_LABELS from 'Static/typography/labels';

export const PricingSection = styled.div<{
	$isUnavailable?: boolean;
	$showVerticalVersion?: boolean;
}>`
	display: flex;
	flex-direction: column;
	align-items: end;

	.price {
		display: flex;
		flex-direction: row;
		align-items: center;
		/* max-width: 100px; */
		flex-wrap: wrap;
		justify-content: end;
		.scratch-price {
			height: max-content;
			width: max-content;
			.original,
			.from {
				margin-right: 0.125rem;
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
				color: ${COLORS.GRAY.G4};
				text-decoration: line-through;
				position: relative !important;
			}
			.from {
				text-decoration: none;
			}
		}
		.original {
			flex-wrap: wrap;
			row-gap: 6px;
		}

		.final {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			color: ${COLORS.GRAY.G2};
		}
	}
	.discount-wrapper {
		display: flex;
		flex-direction: row;
		align-self: end;
		${SavedTag} {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			border-radius: 0 0.25rem 0.25rem 0;
			padding-left: 0;
			display: flex;
			align-items: center;
			background-color: #088943;
		}
	}

	${({ $isUnavailable }) =>
		$isUnavailable &&
		`
		.price {
			.scratch-price .original, 
			.final {
					color: ${COLORS.GRAY.G4} !important;
				}
		}
		.discount-wrapper { 
			svg {
				path {
					fill: ${COLORS.GRAY.G4A};
				}
			}
			${SavedTag} {
				background-color: ${COLORS.GRAY.G4A};
			}
		}
	`}

	${({ $showVerticalVersion }) =>
		$showVerticalVersion &&
		`
        flex-direction: row;
        width: 100%;
        flex-wrap: wrap;
		align-items: center;
		
        .price {
            display: flex;
            flex-direction: column;
            justify-content: start;
            align-items: start;
            position: relative;
            margin-right: 0.2937rem;
			.scratch-price {
				display: flex;
			}
			.original {
				display: flex;
				justify-content: start;
				align-items: center;
				.final {
					margin-right: 0.25rem;
				}
			}
        }

        .discount-wrapper {
            min-width: 3.25rem;
            ${SavedTag} {
                padding-top: 1px;
                width: 100%;
            }
        }
    `}
`;

export const PriceTagSection = ({
	currencyCode,
	originalPrice,
	bestDiscount = 0,
	finalPrice,
	showFrom,
	isUnavailable,
	showVerticalVersion,
}: {
	currencyCode: string;
	originalPrice: number;
	bestDiscount?: number;
	finalPrice: number;
	showFrom?: boolean;
	isUnavailable?: boolean;
	showVerticalVersion?: boolean;
}) => {
	const hasScratchPrice = originalPrice > finalPrice;

	const discountElement = (
		<div className='discount-wrapper'>
			<DiscountTagOpener />
			<SavedTag>
				{strings.formatString(
					strings?.HOHO.OFF_PERCENT,
					Number(bestDiscount),
				)}
			</SavedTag>
		</div>
	);
	return (
		<PricingSection
			$isUnavailable={isUnavailable}
			$showVerticalVersion={showVerticalVersion}
		>
			<div className='price'>
				<div className='scratch-price'>
					<Conditional if={showFrom}>
						<span className='from'>{strings.FROM}</span>
					</Conditional>
					<Conditional if={hasScratchPrice}>
						<Price
							className='original'
							currencyCode={currencyCode}
							amount={originalPrice}
						/>
					</Conditional>
				</div>
				<div className='original'>
					<Price
						className='final'
						currencyCode={currencyCode}
						amount={finalPrice}
					/>
					<Conditional
						if={
							bestDiscount &&
							bestDiscount > 0 &&
							showVerticalVersion
						}
					>
						{discountElement}
					</Conditional>
				</div>
			</div>
			<Conditional
				if={bestDiscount && bestDiscount > 0 && !showVerticalVersion}
			>
				{discountElement}
			</Conditional>
		</PricingSection>
	);
};
