/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const Container = styled.div<{ $isSelected?: boolean }>`
	display: flex;
	flex-direction: row;
	padding: 0.75rem 1rem;
	align-items: center;
	width: max-content;
	cursor: pointer;
	transition: all 0.3s;

	background: ${({ $isSelected }) =>
		$isSelected ? '#F3E9FF' : colors.WHITE};
	border: 1px solid
		${({ $isSelected }) =>
			$isSelected ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G6};
	border-radius: 6.25rem;

	.pill-selector-text {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
		color: ${({ $isSelected }) =>
			$isSelected ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
		transform: translateY(-1px);
		transition: all 0.3s;
		width: max-content;
	}

	.pill-selector-unselect-icon {
		visibility: ${({ $isSelected }) =>
			$isSelected ? 'visible' : 'hidden'};
		opacity: ${({ $isSelected }) => ($isSelected ? 1 : 0)};
		height: 1rem;
		width: ${({ $isSelected }) => ($isSelected ? '1rem' : 0)};
		margin-left: ${({ $isSelected }) => ($isSelected ? '0.375rem' : 0)};

		transition: all 0.3s;

		path {
			stroke: ${({ $isSelected }) =>
				$isSelected ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
		}
	}

	@media (max-width: 768px) {
		padding: 0.625rem 0.75rem;

		.pill-selector-text {
			${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)}
		}

		.pill-selector-unselect-icon {
			height: 0.875rem;
			width: ${({ $isSelected }) => ($isSelected ? '0.875rem' : 0)};
		}
	}
`;

export const Icon = styled.div<{
	$svgUrl: string;
	$isActive: boolean;
}>`
	flex-shrink: 1;
	background-color: ${({ $isActive }) =>
		$isActive ? colors.BRAND_COLORS.PURPS : colors.GREY_DS.G2};
	mask: ${({ $svgUrl }) => `url("${$svgUrl}") no-repeat center / contain`};
	height: 1rem;
	width: 1rem;
	margin-right: 0.375rem;
	transition: all 0.3s;

	@media (max-width: 768px) {
		height: 0.875rem;
		width: 0.875rem;
	}
`;
