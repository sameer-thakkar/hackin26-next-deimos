import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LivePriceStripContainer = styled.div<{ $hasIcon?: boolean }>`
	display: grid;
	row-gap: 0.75rem;
	column-gap: 0.5rem;
	align-items: center;
	padding: 0.5rem 1rem;
	justify-content: space-around;
	background-color: ${colors.GREY_DS.G8};
	grid-template-columns: 1rem auto;

	@media (max-width: 768px) {
		align-items: flex-start;
	}
`;

const Description = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
`;

export const Title = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
`;

const IconTextStrip = ({
	description,
	icon: Icon,
}: {
	description: string | React.ReactNode;
	icon: React.FunctionComponent<React.PropsWithChildren<unknown>>;
}) => {
	return (
		<LivePriceStripContainer>
			<Icon />
			<Description>{description}</Description>
		</LivePriceStripContainer>
	);
};

export default IconTextStrip;
