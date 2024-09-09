/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Text = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY['44']};
`;

const Layout = styled.div`
	display: flex;
	justify-content: space-between;
`;

export const TotalPayable = ({ priceAsString }: { priceAsString: string }) => (
	<Layout>
		<Text>{strings.CP_TOTAL_PAYABLE}</Text>
		<Text>{priceAsString}</Text>
	</Layout>
);
