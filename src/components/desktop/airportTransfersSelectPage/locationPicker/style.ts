/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const IconWrapper = styled.span`
	position: absolute;
	top: calc(50% - 0.6875rem); // (height of svg
	left: 1rem;

	svg {
		width: 1.375rem;
		height: 1.375rem;
	}
`;

export const LocationSearchWrapper = styled.div`
	position: relative;

	&:focus-within {
		${IconWrapper} svg:not(.location-icon-svg) path {
			stroke: ${COLORS.BRAND_COLORS.PURPS};
		}

		${IconWrapper} svg.location-icon-svg path {
			fill: ${COLORS.BRAND_COLORS.PURPS};
		}
	}
`;

export const TopText = styled.div<{
	$shouldDim: boolean;
}>`
	position: absolute;

	${({ $shouldDim }) =>
		$shouldDim
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};

	font-size: 0.75rem;
	transition: font-weight 0.1s ease-in;
	color: ${({ $shouldDim }) =>
		$shouldDim ? COLORS.GRAY.G3 : COLORS.GRAY.G2};

	left: 3.125rem;
	top: 0.8125rem;
`;

export const StyledInput = styled.input<{
	readOnly?: boolean;
	$isSpacedOut?: boolean;
	$focused?: boolean;
}>`
	border-radius: 0.5rem;
	border: 1px solid ${COLORS.GRAY.G6};
	padding: ${({ $isSpacedOut }) =>
		$isSpacedOut
			? '1.8125rem 1rem 0.8125rem 2.875rem;'
			: '1.8125rem 1rem 0.8125rem 3.125rem;'};

	${({ $focused }) =>
		$focused &&
		`
		outline: none;
		border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	`};

	&:focus {
		outline: none;
		border: 1px solid ${COLORS.BRAND_COLORS.PURPS};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	line-height: 1.25rem;
	font-size: 0.9375rem;

	height: 3.875rem;

	::placeholder {
		font-size: 0.9375rem;

		color: ${COLORS.GRAY.G3};
		font-weight: 300;
	}

	width: 100%;

	overflow: hidden;
	text-overflow: ellipsis;

	cursor: ${({ readOnly }) => (readOnly ? 'pointer' : 'edit')};
`;

export const DropdownContainer = styled.div`
	position: absolute;
	top: calc(100% + 0.75rem);
	background: white;
	border-radius: 8px;
	border: 1px solid ${COLORS.GRAY.G6};
	width: 21.25rem;

	padding: 0.5rem 0;
	z-index: 2;

	max-height: 15rem;
	overflow-y: auto;
	overflow-x: hidden;

	box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
		0px 0px 1px 0px rgba(0, 0, 0, 0.1);

	.scroll-container {
		overflow-y: auto;
	}

	/* For Webkit browsers (Chrome, Safari) */
	::-webkit-scrollbar {
		width: 20px;
	}

	::-webkit-scrollbar-track {
		border: solid 4px transparent;
	}

	::-webkit-scrollbar-thumb {
		background-color: ${COLORS.GRAY.G6};
		border-radius: 16px;
		box-shadow: inset 0 0 10px 10px ${COLORS.GRAY.G6};
		border: solid 8px white;
	}

	.core-loading-dots {
		padding: 0.625rem;
		margin: auto;
		justify-content: center;
	}

	.no-results-text {
		padding: 0.625rem;
		text-align: center;
		color: ${COLORS.GRAY.G4};
	}
`;

export const Option = styled.div<{ $isSpacedOut?: boolean }>`
	display: flex;
	padding: 0.75rem 1rem;
	cursor: pointer;
	gap: 0.5rem;
	align-items: center;

	${({ $isSpacedOut }) =>
		$isSpacedOut &&
		`
		padding-right: 1.25rem;
	`};
	&:hover {
		background: ${COLORS.GRAY.G8};

		&:focus-visible {
			outline: none;
		}
	}

	&:focus-visible {
		outline-offset: 0rem;
		border-radius: 0.5rem;
	}

	svg {
		flex-shrink: 0;
		width: 1.375rem;
		height: 1.375rem;
		margin-top: 4px;
	}
`;

export const OptionTextWrapper = styled.div`
	.option-title {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)};
		font-size: 0.875rem;
		margin-bottom: 0.125rem;
	}

	.option-subtitle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
		font-size: 0.875rem;

		color: ${COLORS.GRAY.G3};
	}
`;
