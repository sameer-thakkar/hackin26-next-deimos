import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import TourPeopleSection from 'Containers/common/tourPeopleSection';
import TimeListWrapper from 'Containers/common/tourTimeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import PageLoader from 'Components/common/pageLoader';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { getTourSelectionState } from 'Utils/bookingUtils';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import { getCalendarInventories } from 'Utils/stateUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourDetailsWrapper = styled.div`
	max-width: 80rem;
	min-width: 80rem;
	border-bottom: 1px solid ${colors.GREY['E2']};
	padding-bottom: 6.8rem;
	margin-bottom: 4.4rem;
	scroll-margin-top: 8rem;

	&:last-child {
		border-bottom: none;
		margin-bottom: 0;
	}

	.instructions-banner {
		margin-top: 2.4rem;
		margin-bottom: -0.8rem;
	}
`;

const TourSectionHeading = styled.div`
	display: flex;
	align-items: center;
	padding: 2rem 0;
`;

const StepNumber = styled.div`
	flex-shrink: 0;
	border-radius: 50%;
	background-color: ${colors.GREY['44']};
	margin-right: 1.2rem;
	height: 3.6rem;
	width: 3.6rem;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE_HEAVY)};
	text-align: center;
	line-height: 3.2rem;
`;

const TourName = styled.div`
	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_LARGE)};
	}
`;

const TourSectionContent = styled.div`
	display: grid;
	grid-row-gap: 6.4rem;
	height: 100%;
	margin-top: 4.4rem;
`;

const TitleText = styled.div`
	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_REGULAR)};
		color: ${colors.GREY['44']};
		@media (max-width: 768px) {
			${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		}
	}
`;

const Block = styled.div``;

const TourDetailsSelection = ({
	id,
	tourId,
	pricing,
	index,
	booking,
	paxSelectionInfo,
}: any) => {
	const { inventoryMapByTourDate, tourMap } = pricing;
	const { tourMinInventoryData } = useSelector(state => {
		return {
			tourMinInventoryData:
				getCalendarInventories(state, id, tourId) ?? {},
		};
	});
	const { sortedInventoryDates } = tourMinInventoryData;
	const tour = tourMap?.[String(tourId)]?.[0];
	const isSingleDate = sortedInventoryDates?.length === 1;
	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
	const selectionState = getTourSelectionState(booking, tourId);
	const showLoader =
		!inventoryMapByTourDate?.[tourId]?.[selectionState?.selectedTourDate];

	return (
		<TourDetailsWrapper>
			<TourSectionHeading>
				<StepNumber>{index + 1}</StepNumber>
				<TourName>
					<LSpan className='tour-name-text'>
						{getPrefixedTourName(tour)}
					</LSpan>
				</TourName>
			</TourSectionHeading>
			<TourSectionContent>
				<TourDateListWrapper
					id={id}
					tourId={tourId}
					pricing={pricing}
				/>

				<Conditional if={!(isSingleDate && isSingleTime)}>
					<Block>
						<TimeListWrapper id={id} tourId={tourId} />
					</Block>
				</Conditional>
				<Block>
					<Conditional if={!showLoader}>
						<TitleText>
							<LSpan className='select-text'>
								{strings.CP_SELECT_NUMBER_OF_TIX}
							</LSpan>
						</TitleText>
					</Conditional>
					{!!paxSelectionInfo && (
						// @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					)}
					<TourPeopleSection id={id} tourId={tourId} />
				</Block>
			</TourSectionContent>

			<Conditional if={showLoader}>
				<PageLoader />
			</Conditional>
		</TourDetailsWrapper>
	);
};

export default TourDetailsSelection;
