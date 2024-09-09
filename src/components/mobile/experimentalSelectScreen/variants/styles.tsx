/* eslint-disable-next-line no-restricted-imports */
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
	min-height: 100vh;
	height: 100%;
	background: white;
	display: flex;
	flex-direction: column;
	gap: 16px;
`;

export const Heading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY[44]};
	margin-bottom: 1rem;
`;
