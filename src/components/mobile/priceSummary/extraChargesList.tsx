import React from 'react';

import LP from 'Components/common/localizedTags/localizedParagraph';
import BreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';

import { getCurrency, getExtraChargesList } from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';

import { strings } from 'Constants/strings';

import { BreakupLabel, BreakupRow, BreakupValue } from './styles';

const ExtraChargesList = (props: any) => {
	const { breakup, isSelectScreenExperiment } = props;
	const currency = getCurrency(breakup);
	const extraChargesList = getExtraChargesList(breakup);

	return (
		extraChargesList?.map((item: any, index: any) => {
			const { name, value } = item;
			let itemName = name;
			let tooltip = null;
			const valueAsString = formatPrice(value, currency);
			if (name === 'Fees') {
				itemName = strings.EXTRA_CHARGES.SERVICE_FEE.TEXT;
				tooltip = (
					<BreakupItemTooltip
						className='service-fee-tooltip'
						text={itemName}
						isSelectScreenExperiment={isSelectScreenExperiment}
						tooltipHTML={
							<LP className='block'>
								{strings.EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT}
							</LP>
						}
						tooltipType='service fee'
					/>
				);
			}

			return (
				<BreakupRow key={index}>
					<BreakupLabel className='block item-name'>
						{tooltip || itemName}
					</BreakupLabel>
					<BreakupValue className='block value'>
						{valueAsString}
					</BreakupValue>
				</BreakupRow>
			);
		}) ?? null
	);
};

export default ExtraChargesList;
