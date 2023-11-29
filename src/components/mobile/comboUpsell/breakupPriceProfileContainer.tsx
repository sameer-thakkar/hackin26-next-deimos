import React from 'react';

import Conditional from 'Components/common/conditional';

import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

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
	const name =
		(Number(paxNum) > 1
			? strings.CP_PERSON_TYPES[paxType]?.plural
			: strings.CP_PERSON_TYPES[paxType]?.singular) || displayName;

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
