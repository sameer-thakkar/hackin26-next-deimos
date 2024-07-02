import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const VariantsWrapper = styled.div<{ $hasBottomSheet?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: 1rem;
	position: relative;
	${({ $hasBottomSheet }) => $hasBottomSheet && 'padding-bottom: 5rem;'}
`;

export const VariantSectionWrapper = styled.div`
	margin-top: 2rem;
	padding: 1rem;
	padding-top: 0;
`;

export const LoaderWrapper = styled.div`
	width: 100%;
	height: 100vh;
	background: white;
	display: flex;
	flex-direction: column;
	gap: 16px;
	position: absolute;
	top: 0;
	left: 0;
`;

export const Heading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY[44]};
	margin-bottom: 1rem;
`;
