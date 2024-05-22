import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantsWrapper = styled.div<{ $hasBottomSheet?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	${({ $hasBottomSheet }) => $hasBottomSheet && 'padding-bottom: 5rem;'}
`;

export const VariantSectionWrapper = styled.div`
	margin-top: 1.25rem;
	padding: 1rem;
`;

export const Heading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
	color: ${colors.GREY[44]};
	margin-bottom: 1.25rem;
`;
