import React from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';

import { formatPrice } from 'Utils/gen';

import { getAllPaxTypes } from 'Reducers/paxStore';

import { PaxDetails, PaxPrice, PaxSelection } from './styles';

interface IBreakupPriceProfileContainer {
	currency: any;
	paxNum: any;
	paxType: string;
	displayName: string;
	priceBreakupByPaxType: any;
}

const BreakupPriceProfileContainer = ({
	currency,
	paxNum,
	paxType,
	displayName,
	priceBreakupByPaxType,
}: IBreakupPriceProfileContainer) => {
	const paxTypes = useSelector(getAllPaxTypes);
	const name =
		(Number(paxNum) > 1
			? paxTypes?.[paxType]?.displayNamePlural
			: paxTypes?.[paxType]?.displayName) || displayName;

	const price = priceBreakupByPaxType?.[paxType]?.retailPrice;
	if (!price || !name) return null;

	const paxSelectionText = `${paxNum} ${name}`;
	const priceText = formatPrice(price, currency);

	return (
		<Conditional key={paxType} if={Number(paxNum) > 0}>
			<PaxDetails>
				<PaxSelection>{paxSelectionText}</PaxSelection>
				<PaxPrice>{priceText}</PaxPrice>
			</PaxDetails>
		</Conditional>
	);
};

export default BreakupPriceProfileContainer;
