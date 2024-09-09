/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import TYPE_LABELS from 'Static/typography/labels';

export const CardWrapper = styled.div`
	width: 133px;
	display: flex;
	flex-direction: column;
	@media (max-width: 768px) {
		width: 104px;
	}
`;

export const ImageWrapper = styled.div`
	height: 82px;
	border-radius: 8px;

	img {
		width: 100%;
		height: 100%;
		border-radius: 8px;
	}

	@media (max-width: 768px) {
		width: 104px;
		height: 63px;
	}
`;

export const CardContent = styled.div`
	padding-top: 0.375rem;
	white-space: break-spaces;
	display: grid;
	gap: 0.125rem;
	.card-title {
		color: ${COLORS.GRAY.G2};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
	}
	.card-subtitle {
		color: ${COLORS.GRAY.G3};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
	}
`;
