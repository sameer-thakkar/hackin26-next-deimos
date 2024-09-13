/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const ColumnLayout = styled.div`
	display: flex;
	flex-direction: column;
`;

export const CustomFieldsWrapper = styled.div`
	padding-top: 0;
`;

export const EmailContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 8px;
`;

export const FormFieldsLayout = styled(ColumnLayout)`
	padding: 1.25rem 1rem;
	border-bottom: 6px solid ${colors.GREY.G8};
	background-color: ${colors.WHITE};
	gap: 12px;

	&.with-promo-code {
		padding-bottom: 0.25rem;
	}
`;

export const UserFieldsLayout = styled(ColumnLayout)`
	gap: 16px;
`;

export const HeadingRegular = styled.h3`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
	color: ${colors.GREY_DS.G2};
`;

export const HeadingSmall = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
	color: ${colors.GREY_DS.G2};
`;

export const HeadingXS = styled.h5`
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	color: ${colors.GREY_DS.G2};
`;
