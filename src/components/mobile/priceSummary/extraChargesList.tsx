import React, { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PriceBreakupItemTooltip from 'Components/common/priceBreakupItemWithTooltip';
import { FeeText } from 'Components/desktop/bookingItineraryCard/components/additionalFees';

import {
	getCurrency,
	getExtraChargesList,
	getFeeLabel,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { BreakupLabel, BreakupRow, BreakupValue } from './styles';

const Message = styled.div<{ $showTooltipOnClick?: boolean }>`
	${getFontDetailsByLabel(TYPE_LABELS.LIST_SMALL)}
	color: ${colors.GREY['66']};
	padding: ${({ $showTooltipOnClick }) =>
		$showTooltipOnClick ? '0.25rem' : 0};
`;

const ExtraChargesList = (props: any) => {
	const intl = useIntlAdapter();
	const { breakup, isSelectScreenExperiment } = props;
	const currency = getCurrency(breakup);
	const extraChargesList = getExtraChargesList(breakup);

	const tooltipRef = useRef<null | { closeTooltip: () => void }>(null);

	useEffect(() => {
		if (!tooltipRef.current) return;
		const handleClickAnywhere = (event: MouseEvent) => {
			const target = event.target as Element;

			const serviceFeeTooltip = target.closest('.service-fee-tooltip');

			if (!serviceFeeTooltip && tooltipRef.current?.closeTooltip) {
				tooltipRef.current.closeTooltip();
			}
		};

		document.addEventListener('click', handleClickAnywhere);

		return () => {
			document.removeEventListener('click', handleClickAnywhere);
		};
	}, []);

	return (
		extraChargesList?.map((item: any, index: any) => {
			const { name, value } = item;
			let itemName = name;
			let tooltip = null;
			const valueAsString = formatPrice(value, currency);

			if (name.toLowerCase() === 'fees' || name.toLowerCase() === 'fee') {
				return (
					<BreakupRow key={index}>
						<PriceBreakupItemTooltip
							className='service-fee-tooltip'
							showInfoIconOnMobile={false}
							tooltipRef={tooltipRef}
							tooltipHTML={
								<div
									onClick={e => e.stopPropagation()}
									onKeyUp={e => e.stopPropagation()}
								>
									<Message $showTooltipOnClick={true}>
										{intl.t(
											'EXTRA_CHARGES.SERVICE_FEE.TOOLTIP_TEXT',
										)}
									</Message>
								</div>
							}
							position='br'
							tooltipType='service fee'
							renderDesktopToolTipOnMobile={true}
							skipHidingBottomBar={true}
						>
							<FeeText $isDesktop={false}>
								{getFeeLabel(intl, name)}
							</FeeText>
						</PriceBreakupItemTooltip>
						<BreakupValue className='block value'>
							{valueAsString}
						</BreakupValue>
					</BreakupRow>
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
