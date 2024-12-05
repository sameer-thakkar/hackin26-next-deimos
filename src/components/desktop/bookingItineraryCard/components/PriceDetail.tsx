/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Row = styled.div`
	display: flex;
	justify-content: space-between;
	gap: 0.75rem;
	align-items: center;
`;

export const Selection = styled.div<{ $color?: string; $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM)};
	color: ${({ $color }) => $color ?? colors.GREY['44']};
`;

const Price = styled.div<{ $color?: string; $isMobile: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.TABLE_REGULAR_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.TABLE_MEDIUM_HEAVY)};
	color: ${({ $color }) => $color ?? colors.GREY['44']};
`;

export const PriceDetail = ({
	selection,
	price,
	customTextColor,
	isMobile = false,
	dataQaMarker,
}: {
	selection: string;
	price: string;
	customTextColor?: string;
	isMobile?: boolean;
	dataQaMarker?: string;
}) => (
	<Row data-qa-marker={dataQaMarker}>
		<Selection $color={customTextColor} $isMobile={isMobile}>
			{selection}
		</Selection>
		<Price $color={customTextColor} $isMobile={isMobile}>
			{price}
		</Price>
	</Row>
);
