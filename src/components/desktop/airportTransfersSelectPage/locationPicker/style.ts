/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

export const LocationSearchWrapper = styled.div`
	position: relative;
`;

export const IconWrapper = styled.span`
	position: absolute;
	top: calc(50% - 0.75rem); // 0.6875rem = 1.375rem / 2 (height of svg
	left: 0.75rem;

	svg {
		width: 1.375rem;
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
	transition: font-weight, 0.1s ease-in;
	color: ${({ $shouldDim }) =>
		$shouldDim ? COLORS.GRAY.G3 : COLORS.GRAY.G2};

	left: 2.6875rem;
	top: 0.625rem;
`;

export const StyledInput = styled.input<{
	readOnly?: boolean;
}>`
	border-radius: 0.5rem;
	border: 1px solid ${COLORS.GRAY.G6};
	padding: 1.625rem 0.75rem 0.75rem 2.625rem;
	&:focus {
		outline: none;
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}

	font-family: ${fonts.HALYARD.TEXT};
	font-size: 0.9375rem;
	font-weight: 400;
	line-height: 1rem; /* 106.667% */

	height: 3.625rem;

	::placeholder {
		color: ${COLORS.GRAY.G4};
		font-weight: 300;
	}

	width: 100%;

	overflow: hidden;
	text-overflow: ellipsis;

	cursor: ${({ readOnly }) => (readOnly ? 'pointer' : 'edit')};
`;

export const DropdownContainer = styled.div`
	position: absolute;
	top: calc(100% + 0.5rem);
	background: white;
	border-radius: 8px;
	border: 1px solid ${COLORS.GRAY.G6};
	width: 100%;

	padding: 0.625rem 0;
	z-index: 2;

	max-height: 15rem;
	overflow-y: auto;
	overflow-x: hidden;

	box-shadow: 0px 4px 8px 0px rgba(0, 0, 0, 0.12),
		0px -1px 2px 0px rgba(0, 0, 0, 0.08);

	.scroll-container {
		overflow-y: auto;
	}

	::-webkit-scrollbar-track {
		background-color: ${COLORS.GRAY.G7};
	}

	::-webkit-scrollbar {
		width: 0.375rem;
	}

	::-webkit-scrollbar-thumb {
		background-color: ${COLORS.GRAY.G5};
		border-radius: 0.25rem;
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

export const Option = styled.div`
	display: flex;
	align-items: center;
	padding: 0.75rem 1rem;
	cursor: pointer;
	gap: 0.5rem;

	&:hover {
		background: ${COLORS.GRAY.G8};
	}

	svg {
		flex-shrink: 0;
	}
`;

export const OptionTextWrapper = styled.div`
	margin-left: 0.5rem;

	.option-title {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
		margin-bottom: 0.125rem;
	}

	.option-subtitle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.GRAY.G4A};
	}
`;
