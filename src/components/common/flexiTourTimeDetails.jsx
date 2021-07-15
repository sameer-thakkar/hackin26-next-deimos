import React from 'react';
import PropTypes from 'prop-types';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { getOpenCloseTime } from 'Utils/tourUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { HourGlassSvg, TimeIconSvg } from 'Assets/svg/mobile/bookingPage';
import { strings } from 'Constants/strings';
import colors from 'Static/typography/colors';
import { getInventoryType, getSchedule } from 'Utils/bookingFlowUtils';
import { getTour } from 'Utils/pricingUtils';
import Conditional from 'Components/common/conditional';
import { INVENTORY_DURATION_TYPE } from 'Constants/constants';
import TYPE_LABELS from 'Static/typography/labels';

const FlexiTimeDetailsWrapper = styled.div`
	background-color: ${colors.FADED_PALE};
	padding: 1.2rem 1.6rem;
	border-radius: 6px;
	width: 40rem;

	.flexi-info {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY['44']};
	}

	@media (max-width: 768px) {
		width: 100%;
		padding: 1.2rem;
	}
`;

const FlexiEnterInfo = styled.div`
	margin-bottom: 0.8rem;
`;

const TourInfo = styled.div`
	margin-bottom: 0.8rem;
	display: flex;
	align-items: center;

	svg {
		width: 1.2rem;
		height: 1.2rem;
		margin-right: 0.8rem;
	}

	.tour-info-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['44']};
	}

	&:last-child {
		margin-bottom: 0;
	}
`;

const FlexiTourTimeDetails = ({ pricing, date, tourId }) => {
	const { inventoryMapByTourDate } = pricing;
	const inventory = inventoryMapByTourDate?.get(tourId)?.get(date)?.get(0);
	const tour = getTour(pricing, tourId);

	if (!inventory || !tour) return null;

	const { startTime, endTime, duration } = getSchedule(tour, inventory);
	const inventoryType = getInventoryType(tour);
	const openCloseTime = getOpenCloseTime(startTime, endTime, inventoryType);
	return (
		<FlexiTimeDetailsWrapper>
			<FlexiEnterInfo>
				<LSpan className='flexi-info'>{strings.VPTLI_ENTER_INFO}</LSpan>
			</FlexiEnterInfo>
			<Conditional if={openCloseTime}>
				<TourInfo>
					<TimeIconSvg />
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
					<HourGlassSvg />
					<span className='tour-info-text'>
						{strings.formatString(strings.VPVD_FIXED, duration)}
					</span>
				</TourInfo>
			</Conditional>
		</FlexiTimeDetailsWrapper>
	);
};

FlexiTourTimeDetails.propTypes = {
	date: PropTypes.string.isRequired,
	tourId: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
};

export default FlexiTourTimeDetails;
