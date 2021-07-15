import React from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { formatPrice } from 'Utils/gen';
import { strings } from 'Constants/strings';
import PropTypes from 'prop-types';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { InfoIconSvg } from 'Assets/svg/checkout';
import colors from 'Static/typography/colors';
import {
	RadioButtonSelected,
	RadioButtonUnselected,
} from 'Assets/svg/bookingPage';
import Conditional from 'Components/common/conditional';
import TYPE_LABELS from 'Static/typography/labels';

const TourGroupSelectionWrapper = styled.div`
	width: 100%;
	margin-top: 4rem;

	.group-price-info {
		width: 100%;
		display: flex;
		align-items: center;
		background-color: ${colors.GREY.F8};
		border-radius: 4px;
		padding: 1.2rem;
		margin-bottom: 3.2rem;

		svg {
			width: 1.2rem;
			height: 1.2rem;
			margin-right: 0.8rem;
		}

		span {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
			color: ${colors.GREY['66']};
			text-align: center;
		}
	}

	@media (max-width: 768px) {
		margin-top: 2.4rem;
	}
`;

const GroupOption = styled.div`
	display: flex;
	align-items: flex-start;
	justify-content: space-between;
	margin-bottom: 2.4rem;

	&:last-child {
		margin-bottom: 0;
	}

	.radio-button {
		display: flex;
		align-items: flex-start;

		svg {
			width: 2.4rem;
			height: 2.4rem;
			margin-right: 1.6rem;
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

const TourGroupSelection = ({
	finalProfileGroups,
	originalProfileGroups,
	currency,
	groupSize,
	onGroupSizeChange,
	minNumber,
	maxNumber,
}) => {
	const getOriginalPriceValue = size =>
		originalProfileGroups
			.find(originalGroup => originalGroup.get('people') === size)
			?.get('price');

	const selectionOptions = finalProfileGroups
		.map(group => {
			const { people, price: finalPriceValue } = group;
			const price = formatPrice(finalPriceValue, currency);
			const originalPriceValue = getOriginalPriceValue(people);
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
		.filter(group => group.size >= minNumber && group.size <= maxNumber);

	const getGroupOptions = () => {
		return selectionOptions.map(({ size, price, originalPrice }) => {
			const isSelected = size === groupSize;
			return (
				<GroupOption key={size} onClick={() => onGroupSizeChange(size)}>
					<div className='radio-button'>
						{isSelected ? (
							<RadioButtonSelected />
						) : (
							<RadioButtonUnselected />
						)}
						<LSpan className='group-number'>
							{strings.formatString(strings.GROUP_OF, size)}
						</LSpan>
					</div>
					<div className='price-info'>
						<div className='final-price'>{price}</div>
						<Conditional if={originalPrice}>
							<div className='original-price'>
								{originalPrice}
							</div>
						</Conditional>
					</div>
				</GroupOption>
			);
		});
	};

	return (
		<TourGroupSelectionWrapper>
			<div className='group-price-info'>
				<InfoIconSvg />
				<LSpan>{strings.GROUP_PRICE_DISPLAYED}</LSpan>
			</div>
			<div className='group-options-wrapper'>{getGroupOptions()}</div>
		</TourGroupSelectionWrapper>
	);
};

TourGroupSelection.propTypes = {
	finalProfileGroups: PropTypes.object.isRequired,
	originalProfileGroups: PropTypes.object.isRequired,
	onGroupSizeChange: PropTypes.func.isRequired,
	groupSize: PropTypes.number.isRequired,
	currency: PropTypes.string.isRequired,
	maxNumber: PropTypes.number.isRequired,
	minNumber: PropTypes.object.isRequired,
};

export default TourGroupSelection;
