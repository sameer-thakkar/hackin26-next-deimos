import React from 'react';
import styled from 'styled-components';

import Icon from '@headout/aer/src/atoms/Icon';

import { PAYMENT_CARD_ICONS } from 'Constants/constants';

const Grid = styled.div`
	display: grid;
	grid-template-columns: repeat(5, 35px);
`;

const GridItem = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	width: 28px;
	height: 28px;
`;

const AcceptedMethods: React.FC = () => {
	const PAYMENT_METHODS = Object.entries(PAYMENT_CARD_ICONS);

	return (
		<Grid>
			{PAYMENT_METHODS.map(([iconName, iconURL]) => {
				return (
					<GridItem key={iconName}>
						<Icon src={iconURL} alt={iconName} />
					</GridItem>
				);
			})}
		</Grid>
	);
};

export default AcceptedMethods;
