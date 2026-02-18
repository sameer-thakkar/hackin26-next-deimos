/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantListWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.75rem;
	padding-bottom: 2.25rem;
`;

export const VariantCardWrapper = styled.div<{
	isSelected: boolean;
	isUnavailable: boolean;
}>`
	border-radius: 0.75rem;
	border: 0.0625rem solid
		${({ isSelected }) => (isSelected ? colors.PURPS : colors.GREY_DS.G6)};
	display: flex;
	justify-content: space-between;
	flex-direction: column;
	overflow: hidden;
	.tour-name {
		margin: 0.75rem 0.75rem 1rem;
		display: flex;
		gap: 1.5rem;
		span {
			color: ${({ isUnavailable }) =>
				isUnavailable ? colors.GREY_DS.G4 : colors.GREY_DS.G2};
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
		}
		.sold-out-label {
			${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
			color: ${colors.GREY_DS.G4};
			margin-left: auto;
			white-space: nowrap;
		}
	}
	.closest-availability {
		margin: 0.25rem 0.75rem 0.75rem;
		cursor: pointer;
		display: flex;
		align-items: end;
		gap: 0.25rem;
	}
`;

export const VariantBody = styled.div<{ isAvailable?: boolean }>`
	margin: 0 0.75rem 0.75rem;
	height: 2.125rem;
	display: flex;
	justify-content: space-between;
	align-items: end;
	button {
		white-space: nowrap;
		&:hover,
		&:active {
			background-color: ${({ isAvailable }) =>
				isAvailable ? colors.PURPS_LEVEL[10] : 'transparent'};
		}
	}
`;

export const VariantBodyLeftGroup = styled.div<{ unavailable?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 0.125rem;
	align-items: start;
	gap: 0.25rem;
	.sold-out {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		color: ${colors.GREY_DS.G2};
	}
	.scratch-price {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
		color: ${colors.GREY_DS.G4};
		.scratch {
			text-decoration: line-through;
		}
	}
	.price-composition {
		display: flex;
		gap: 0.5rem;
		align-items: center;
		.save-booster-tag {
			font-family: ${fonts.HALYARD.TEXT};
			font-size: 0.625rem;
			font-weight: 400;
			line-height: 0.75rem;
			letter-spacing: 0.0125rem;
			border-radius: 0.125rem;
			padding: 0 0.25rem 0.125rem;
			color: ${colors.WHITE};
			background-color: ${colors.GREEN_3};
		}
		.price {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
			color: ${({ unavailable }) => {
				if (unavailable) return colors.GREY_DS.G4;
				return colors.GREY_DS.G2;
			}};
			@media (max-width: 768px) {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
			}
		}
	}
`;

export const ReadMoreSection = styled.div<{ isReadMoreOpen?: boolean }>`
	background-color: ${colors.GREY_DS.G8};
	padding: 0.75rem;
	display: flex;
	flex-direction: column;
	max-height: ${({ isReadMoreOpen }) =>
		isReadMoreOpen ? '25rem' : '2.5rem'};
	overflow: hidden;
	transition: max-height 300ms cubic-bezier(0.7, 0, 0.3, 1);
	.heading-wrapper {
		display: flex;
		justify-content: space-between;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		color:${colors.GREY_DS.G3};
		svg {
			width: 0.75rem;
			height: 0.75rem;
			transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
		}
	}
	.read-more-content {
		color: ${colors.GREY_DS.G3};
		ul {
			list-style: square;
		}
		ul li {
			margin: 0 !important;
			${getFontDetailsByLabel(TYPE_LABELS.LIST_REGULAR)}
			&::marker {
				font-size: 0.625rem !important;
				color: ${colors.GREY_DS.G3} !important;
			}
		}
	}
`;
