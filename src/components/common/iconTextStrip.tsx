import React from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

export const LivePriceStripContainer = styled.div<{ $hasIcon?: boolean }>`
	display: grid;
	row-gap: 1.2rem;
	column-gap: 0.8rem;
	align-items: center;
	padding: 0.8rem 1.6rem;
	justify-content: space-around;
	background-color: ${colors.GREY_DS.G8};
	grid-template-columns: 1.6rem auto;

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
	icon: React.FunctionComponent;
}) => {
	return (
		<LivePriceStripContainer>
			<Icon />
			<Description>{description}</Description>
		</LivePriceStripContainer>
	);
};

export default IconTextStrip;
