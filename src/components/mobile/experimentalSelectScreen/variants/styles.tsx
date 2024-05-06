import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantsWrapper = styled.div<{ $hasBottomSheet?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 1.6rem;
	${({ $hasBottomSheet }) => $hasBottomSheet && 'padding-bottom: 8rem;'}
`;

export const VariantSectionWrapper = styled.div`
	margin-top: 2rem;
	padding: 1.6rem;
`;

export const Heading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_PRODUCT_CARD)}
	color: ${colors.GREY[44]};
	margin-bottom: 2rem;
`;
