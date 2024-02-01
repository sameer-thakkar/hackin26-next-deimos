import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import { LocationPickerContainer } from 'Components/common/airportTransfers/selectPage/styles';

import TYPE_LABELS from 'Static/typography/labels';

export const StyledLocationPickerContainer = styled(LocationPickerContainer)``;

export const StyledRadioList = styled.ul`
	flex: 1;

	// compensate for scrollbar
	padding-right: 2.4rem;
	margin-right: -2.4rem;

	display: flex;
	flex-direction: column;
	margin-top: 0.8rem;
	padding-bottom: 10rem;

	overflow-y: auto;
`;

export const StyledListItem = styled.li<{
	$isSelected: boolean;
}>`
	display: flex;
	align-items: center;
	gap: 1.6rem;
	padding: 1.6rem 0;
	border-bottom: 1px solid ${COLORS.GRAY.G6};

	.radio {
		width: 2rem;
	}

	> svg path {
		fill: ${({ $isSelected }) =>
			$isSelected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G4A};
	}
`;

export const StyledTextWrapper = styled.div<{
	$isSelected: boolean;
}>`
	flex: 1;

	.title {
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_REGULAR)}
		display: block;

		color: ${({ $isSelected }) =>
			$isSelected ? COLORS.BRAND_COLORS.PURPS : COLORS.GRAY.G2};
	}

	.subtitle {
		display: block;

		margin-top: 0.4rem;
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
		color: ${COLORS.GRAY.G4A};
	}
`;

export const StyledLoadingContainer = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;

	width: 100%;

	height: 100%;

	.core-loading-dots {
		padding: 1rem;
		margin: auto;
		justify-content: center;
	}
`;
