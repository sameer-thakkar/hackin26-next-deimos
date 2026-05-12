import React from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Hourglass from '@headout/onix/web/ui/stroke/Hourglass';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getTour } from 'Utils/pricingUtils';
import { getOpenCloseTime } from 'Utils/tourUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { INVENTORY_DURATION_TYPE } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const FlexiTimeDetailsWrapper = styled.div`
	background-color: ${colors.FADED_PALE};
	padding: 0.75rem 1rem;
	border-radius: 6px;

	.flexi-info {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		width: 100%;
		padding: 0.75rem;
	}
`;

const FlexiEnterInfo = styled.div`
	margin-bottom: 0.5rem;
`;

const TourInfo = styled.div`
	margin-bottom: 0.5rem;
	display: flex;
	align-items: center;

	svg {
		margin-right: 0.5rem;
	}

	.tour-info-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}

	&:last-child {
		margin-bottom: 0;
	}
`;

type Props = {
	date: string;
	tourId: string;
	pricing: any;
};

const FlexiTourTimeDetails = ({ pricing, date, tourId }: Props) => {
	const intl = useIntlAdapter();
	const { inventoryMapByTourDate } = pricing;
	const inventory = inventoryMapByTourDate?.[tourId]?.[date]?.[0];
	const tour = getTour(pricing, tourId);

	if (!inventory || !tour) return null;

	const { startTime, endTime, duration } = getSchedule(tour, inventory, intl);
	const inventoryType = getInventoryType(tour);
	const openCloseTime = getOpenCloseTime(
		startTime,
		endTime,
		inventoryType,
		intl,
	);
	return (
		<FlexiTimeDetailsWrapper>
			<FlexiEnterInfo>
				<LSpan className='flexi-info'>
					{intl.t('VPTLI_ENTER_INFO')}
				</LSpan>
			</FlexiEnterInfo>

			<Conditional if={openCloseTime}>
				<TourInfo>
					<Icon svg={Clock} width={14} />
					<span className='tour-info-text'>{openCloseTime}</span>
				</TourInfo>
			</Conditional>

			<Conditional
				if={
					duration &&
					inventoryType?.endsWith(
						INVENTORY_DURATION_TYPE.FIXED_DURATION,
					)
				}
			>
				<TourInfo>
					<Icon svg={Hourglass} width={14} />
					<span className='tour-info-text'>
						{intl.formatMessage('VPVD_FIXED', duration)}
					</span>
				</TourInfo>
			</Conditional>
		</FlexiTimeDetailsWrapper>
	);
};

export default FlexiTourTimeDetails;
