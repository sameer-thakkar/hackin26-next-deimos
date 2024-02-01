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
	top: calc(50% - 1.2rem); // 1.1rem = 2.2rem / 2 (height of svg
	left: 1.2rem;

	svg {
		width: 2.2rem;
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

	left: 4.3rem;
	top: 1rem;
`;

export const StyledInput = styled.input<{
	readOnly?: boolean;
}>`
	border-radius: 0.8rem;
	border: 1px solid ${COLORS.GRAY.G6};
	padding: 2.6rem 1.2rem 1.2rem 4.2rem;
	&:focus {
		outline: none;
		border: 1px solid ${COLORS.PURPS.LIGHT_TONE_1};
		box-shadow: 0px 0px 8px 0px rgba(128, 0, 255, 0.16);
	}

	font-family: ${fonts.HALYARD.TEXT};
	font-size: 1.5rem;
	font-weight: 400;
	line-height: 1.6rem; /* 106.667% */

	height: 5.8rem;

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
	top: calc(100% + 0.8rem);
	background: white;
	border-radius: 8px;
	border: 1px solid ${COLORS.GRAY.G6};
	width: 100%;

	padding: 1rem 0;
	z-index: 2;

	max-height: 24rem;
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
		width: 0.6rem;
	}

	::-webkit-scrollbar-thumb {
		background-color: ${COLORS.GRAY.G5};
		border-radius: 0.4rem;
	}

	.core-loading-dots {
		padding: 1rem;
		margin: auto;
		justify-content: center;
	}

	.no-results-text {
		padding: 1rem;
		text-align: center;
		color: ${COLORS.GRAY.G4};
	}
`;

export const Option = styled.div`
	display: flex;
	align-items: center;
	padding: 1.2rem 1.6rem;
	cursor: pointer;
	gap: 0.8rem;

	&:hover {
		background: ${COLORS.GRAY.G8};
	}

	svg {
		flex-shrink: 0;
	}
`;

export const OptionTextWrapper = styled.div`
	margin-left: 0.8rem;

	.option-title {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
		margin-bottom: 0.2rem;
	}

	.option-subtitle {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.GRAY.G4A};
	}
`;
