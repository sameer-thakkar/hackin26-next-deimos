import React from 'react';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { getTourSelectionState } from 'Utils/bookingUtils';
import { formatTime, getDayName } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { getPrefixedTourName } from 'Utils/tourUtils';

import { COMBO_SUBSTEP, FLEXIBLE_START_TIME } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourSelectionsWrapper = styled.div`
	width: 100%;
	padding: 1.6rem 2.4rem;
	background: ${colors.GREY.F8};
`;

const TourDetails = styled.div`
	display: grid;
	grid-template-areas: 'step name edit' '. selections .';
	grid-template-columns: max-content auto max-content;
	margin-bottom: ${props => ((props as any).isLastTab ? '0' : '2rem')};
	position: relative;

	&:not(:last-child):after {
		height: calc(100% + -0.7rem);
		content: '';
		border-right: 1px dashed #888888;
		position: absolute;
		left: 1.35rem;
		top: 2.65rem;
		z-index: 0;
	}
`;

const StepNumber = styled.div`
	grid-area: step;
	border-radius: 50%;
	border: 1px solid ${colors.GREY['88']};
	margin-right: 0.8rem;
	height: 2.8rem;
	width: 2.8rem;
	display: flex;
	justify-content: center;
	align-items: center;
	color: ${colors.GREY['88']};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
	line-height: 2.4rem;
`;

const TourName = styled.div`
	grid-area: name;
	align-self: center;

	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const TourSelections = styled.div`
	grid-area: selections;
	justify-content: flex-start;

	.tour-selection-text {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
	}
`;

const EditSection = styled.div`
	grid-area: edit;
	align-self: center;

	.edit-text {
		text-align: right;
		margin-left: 2.4rem;
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

type Props = {
	pricing: any;
	booking: any;
	currentStep: number;
	jumpToStep: (...args: any[]) => any;
	jumpToSubstep: (...args: any[]) => any;
};

const TourSelectionSummary = ({
	pricing,
	booking,
	currentStep,
	jumpToStep,
	jumpToSubstep,
}: Props) => {
	const { tourIds, tourMap } = pricing;

	const tourSteps = tourIds.map((tourId: any, index: any) => {
		const tour = tourMap?.[String(tourId)]?.[0];

		const getTourSelections = () => {
			let tourSelectionText = '';
			const selectionState = getTourSelectionState(booking, tourId);
			if (selectionState && index + 1 < currentStep) {
				const { selectedTourDate, selectedTourTime } = selectionState;
				const dayJSDate = dayjs(selectedTourDate);
				const day = getDayName(dayJSDate);
				const formattedDate = dayJSDate.format('D MMMM, YYYY');
				if (selectedTourTime === FLEXIBLE_START_TIME) {
					tourSelectionText = `${day}, ${formattedDate}`;
				} else {
					const formattedTime = formatTime(selectedTourTime);
					tourSelectionText = `${day}, ${formattedDate}, ${formattedTime}`;
				}
			}

			return tourSelectionText;
		};

		const handleTabClick = () => {
			if (index + 1 < currentStep) {
				jumpToStep(index + 1);
				jumpToSubstep(COMBO_SUBSTEP.DATE_TIME);
			}
		};

		if (index + 1 > currentStep) return null;

		return (
			<TourDetails
				key={tourId}
				onClick={handleTabClick}
				// @ts-expect-error TS(2769): No overload matches this call.
				isLastTab={index + 1 === currentStep}
			>
				<StepNumber>{index + 1}</StepNumber>
				<TourName>
					<LSpan className='tour-name-text'>
						{getPrefixedTourName(tour)}
					</LSpan>
				</TourName>
				<TourSelections>
					<span className='tour-selection-text'>
						{getTourSelections()}
					</span>
				</TourSelections>
				<EditSection>
					<Conditional if={index + 1 < currentStep}>
						<LSpan className='edit-text'>{strings.CMN_EDIT}</LSpan>
					</Conditional>
				</EditSection>
			</TourDetails>
		);
	});

	return <TourSelectionsWrapper>{tourSteps}</TourSelectionsWrapper>;
};

export default TourSelectionSummary;
