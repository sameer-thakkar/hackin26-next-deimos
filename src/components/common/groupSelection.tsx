import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';
import { InfoIconSvg } from 'Assets/svg/checkout';

import { formatPrice } from 'Utils/currencyUtils';
import { getMinMaxPaxForPaxType } from 'Utils/pricingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { PAX_TYPES } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const GroupSelectionWrapper = styled.div`
	width: 100%;
	margin-top: 1.5rem;

	.group-price-info {
		width: 100%;
		display: flex;
		align-items: center;
		background-color: ${colors.GREY.F8};
		border-radius: 4px;
		padding: 0.75rem;
		margin-bottom: 1.25rem;

		svg {
			width: 0.75rem;
			height: 0.75rem;
			margin-right: 0.5rem;
		}

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${colors.GREY['66']};
			text-align: center;
		}
	}

	@media (max-width: 768px) {
		margin-top: 1.5rem;
	}
`;

const GroupOption = styled.div`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	margin-bottom: 1.25rem;

	&:last-child {
		margin-bottom: 0;
	}

	.radio-button {
		display: flex;
		align-items: flex-start;

		svg {
			width: 1.5rem;
			height: 1.5rem;
			margin-right: 1rem;
			cursor: pointer;
		}

		.group-number {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
			color: ${colors.GREY['44']};
			font-feature-settings: 'ss04' on;
		}
	}

	.price-info {
		.final-price {
			${getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
			color: ${colors.GREY['44']};
			text-align: right;
			font-feature-settings: 'tnum' on, 'lnum' on, 'ss04' on;
		}

		.original-price {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${colors.GREY['88']};
			text-decoration: line-through;
			text-align: right;
		}
	}

	@media (max-width: 768px) {
		.radio-button {
			.group-number {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			}
		}

		.price-info {
			.final-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
			}

			.original-price {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
			}
		}
	}
`;

type Props = {
	finalProfileGroups: any;
	onGroupSizeChange: (...args: any[]) => any;
	groupSize: number;
	currency: any;
	maxNumber?: number;
	minNumber?: number;
	paxValidation?: any;
	paxAvailability?: any;
	tour?: any;
	showOriginalPriceAsPrimary?: boolean;
};

const GroupSelection = ({
	finalProfileGroups,
	currency,
	groupSize,
	onGroupSizeChange,
	paxValidation,
	paxAvailability,
	tour,
	showOriginalPriceAsPrimary,
}: Props) => {
	const intl = useIntlAdapter();
	const { minPax: minNumber, maxPax: maxNumber } = getMinMaxPaxForPaxType({
		paxValidation,
		paxAvailability,
		paxType: PAX_TYPES.GROUP,
		tour,
	});

	const selectionOptions = finalProfileGroups
		.map((group: any) => {
			const {
				people,
				listingPrice: finalPriceValue,
				retailPrice: originalPriceValue,
			} = group;
			const price = formatPrice(finalPriceValue, currency);
			const originalPrice =
				originalPriceValue > finalPriceValue
					? formatPrice(originalPriceValue, currency)
					: '';
			return {
				size: people,
				price,
				originalPrice,
			};
		})
		.filter(
			(group: any) => group.size >= minNumber && group.size <= maxNumber,
		);

	const getGroupOptions = () =>
		// @ts-expect-error TS(7031): Binding element 'size' implicitly has an 'any' typ... Remove this comment to see the full error message
		selectionOptions.map(({ size, price, originalPrice }) => (
			<GroupOption key={size} onClick={() => onGroupSizeChange(size)}>
				<div className='radio-button'>
					{size === groupSize ? (
						<RadioButtonSelected />
					) : (
						<RadioButtonUnselected />
					)}
					<LSpan className='group-number'>
						{intl.formatMessage('GROUP_OF', size)}
					</LSpan>
				</div>
				<div className='price-info'>
					<div className='final-price'>
						{showOriginalPriceAsPrimary ? originalPrice : price}
					</div>

					<Conditional
						if={originalPrice && !showOriginalPriceAsPrimary}
					>
						<div className='original-price'>{originalPrice}</div>
					</Conditional>
				</div>
			</GroupOption>
		));

	return (
		<GroupSelectionWrapper>
			<div className='group-price-info'>
				<InfoIconSvg />
				<LSpan>{intl.t('GROUP_PRICE_DISPLAYED')}</LSpan>
			</div>
			<div className='group-options-wrapper'>{getGroupOptions()}</div>
		</GroupSelectionWrapper>
	);
};

export default GroupSelection;
