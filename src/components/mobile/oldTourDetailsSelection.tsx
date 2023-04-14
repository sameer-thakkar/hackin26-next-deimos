import React from 'react';
import { useSelector } from 'react-redux';
import Router from 'next/router';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import TourPeopleSection from 'Containers/common/oldTourPeopleSection';
import TimeListWrapper from 'Containers/common/tourTimeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { trackBookingFlowCTAClick, trackEvent } from 'Utils/analytics';
import { getBookingFlowRoutes } from 'Utils/bookingFlowUtils';
import { formatTime } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { truncateWithEllipsis } from 'Utils/gen';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import { getCalendarInventories } from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	changePageQuery,
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	pushPageQuery,
} from 'Utils/urlUtils';
import { validateTourPaxSelections } from 'Utils/validationUtils';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	COMBO_SUBSTEP,
	FLEXIBLE_START_TIME,
	NOTIFY_TOAST_TYPES,
	QUERY_PARAM,
	TOUR_SELECTION_MODAL,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import { EN } from 'Static/labels/english';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

const TourDetailsWrapper = styled.div`
	width: 100%;
	position: relative;
	padding-bottom: 2.4rem;
	scroll-margin-top: 8rem;

	.date-list-wrapper {
		padding-left: 0;
	}
`;

const TabContent = styled.div`
	width: 100%;
`;

const TitleText = styled.div`
	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY['66']};
	}

	&.section-spacing {
		margin-top: 4rem;
	}
`;

const ButtonWrapper = styled.div`
	width: 100%;
	position: fixed;
	display: grid;
	grid-auto-flow: column;
	grid-template-columns: ${props =>
		(props as any).fullWidthButton ? 'none' : 'repeat(2, 1fr)'};
	bottom: 0;
	left: 0;
	background: ${colors.WHITE};
	padding: 1.4rem 2.4rem;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
`;

const NextButton = styled.button`
	width: 100%;
	padding: 1.5rem 0;
	font-family: ${fonts.HALYARD.DISPLAY};
	font-size: 1.6rem;
	letter-spacing: 0.6px;
	line-height: 2rem;
	background-color: ${colors.PURPS};
	color: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0 8px 15px rgba(128, 0, 255, 0.3);
	cursor: pointer;
`;

const TourSelectionDetails = styled.div`
	display: flex;
	flex-direction: column;
`;

const TourName = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	margin-bottom: 0.4rem;
`;

const DateTime = styled.div`
	color: ${colors.GREY['66']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
`;

type Props = {
	id: string;
	tourId: string;
	pricing: any;
	selectionState: any;
	isLastStep: boolean;
	currentStep: number;
	jumpToStep: (...args: any[]) => any;
	currentSubstep: string;
	jumpToSubstep: (...args: any[]) => any;
	paxSelectionInfo: any;
};

const TourDetailsSelection = ({
	id,
	tourId,
	pricing,
	selectionState,
	isLastStep,
	currentStep,
	jumpToStep,
	currentSubstep,
	jumpToSubstep,
	paxSelectionInfo,
}: Props) => {
	const activeTab = React.useRef(null);
	const { inventoryMapByTourDate, tourMap } = pricing;
	const { tourMinInventoryData } = useSelector(state => {
		return {
			tourMinInventoryData:
				getCalendarInventories(state, id, tourId) ?? {},
		};
	});
	const { sortedInventoryDates } = tourMinInventoryData;
	const isSingleDate = sortedInventoryDates?.length === 1;
	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
	const tour = tourMap?.[String(tourId)]?.[0];
	const { name } = tour;
	const showLoader =
		selectionState?.selectedTourDate &&
		!inventoryMapByTourDate?.[tourId]?.[selectionState?.selectedTourDate];

	React.useEffect(() => {
		if (selectionState && currentSubstep === COMBO_SUBSTEP.PAX_FIELDS) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			if (!selectedTourDate || !selectedTourTime) {
				jumpToSubstep(COMBO_SUBSTEP.DATE_TIME);
			}
		}
	}, [selectionState, currentSubstep, jumpToSubstep]);

	const getTourSelections = () => {
		let tourSelectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const dayJSDate = dayjs(selectedTourDate);
			const formattedDate = dayJSDate.format('MMM D');
			if (selectedTourTime === FLEXIBLE_START_TIME) {
				tourSelectionText = formattedDate;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				tourSelectionText = `${formattedDate}, ${formattedTime}`;
			}
		}

		return tourSelectionText;
	};

	if (showLoader) {
		return <PageLoader />;
	}

	const handleNextClick = () => {
		if (!selectionState) return;

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = selectionState;

		if (currentSubstep === COMBO_SUBSTEP.DATE_TIME) {
			const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
			const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
			changePageQuery(
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
				},
				false,
				false,
			);
			// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
			pushPageQuery(
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
				},
				false,
			);
			jumpToSubstep(COMBO_SUBSTEP.PAX_FIELDS);
			(activeTab.current as any)?.scrollIntoView({
				behavior: 'smooth',
			});
			trackBookingFlowCTAClick({
				label: EN.NEXT,
				tgid: id,
				// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
				drawerType: TOUR_SELECTION_MODAL.TIME,
				// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
				flowType: ANALYTICS_FLOW_TYPE.COMBO,
				// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'null | un... Remove this comment to see the full error message
				ranking: currentStep,
			});
		} else if (currentSubstep === COMBO_SUBSTEP.PAX_FIELDS) {
			if (!validateTourPaxSelections(tourSelectionMap, tourGroupSize)) {
				notify.show(
					strings.CP_VALIDATION_TEXT.SINGULAR,
					NOTIFY_TOAST_TYPES.ERROR,
					5000,
				);
				return;
			}
			const people = {
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			};
			if (isLastStep) {
				changePageQuery(
					getSanitizedTourPaxQuery(people, tourId),
					false,
					false,
				);
				const { lang } = Router.query;
				const url = window?.location.href || Router.asPath;
				const query = getQueryObjectFromUrl(url);
				const {
					calculatedRoute: checkoutLink,
					calculatedPagesRoute: checkoutRoute,
					// @ts-expect-error TS(2345): Argument of type '{ id: string; lang: string | str... Remove this comment to see the full error message
				} = getBookingFlowRoutes({
					id,
					lang,
					query,
					stage: BOOKING_FLOW_STAGE.CHECKOUT,
				});
				trackBookingFlowCTAClick({
					label: EN.PROCEED_TO_PAYMENT,
					tgid: id,
					// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
					drawerType: TOUR_SELECTION_MODAL.PAX,
					// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
					flowType: ANALYTICS_FLOW_TYPE.COMBO,
					// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'null | un... Remove this comment to see the full error message
					ranking: currentStep,
				});
				Router.push(checkoutRoute, checkoutLink);
			} else {
				changePageQuery(
					getSanitizedTourPaxQuery(people, tourId),
					false,
					false,
				);
				// @ts-expect-error TS(2554): Expected 3 arguments, but got 2.
				pushPageQuery(getSanitizedTourPaxQuery(people, tourId), false);
				jumpToStep(currentStep + 1);
				jumpToSubstep(COMBO_SUBSTEP.DATE_TIME);
				(activeTab.current as any)?.scrollIntoView({
					behavior: 'smooth',
				});
				trackBookingFlowCTAClick({
					label: EN.NEXT,
					tgid: id,
					// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
					drawerType: TOUR_SELECTION_MODAL.PAX,
					// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
					flowType: ANALYTICS_FLOW_TYPE.COMBO,
					// @ts-expect-error TS(2322): Type 'number' is not assignable to type 'null | un... Remove this comment to see the full error message
					ranking: currentStep,
				});
				trackEvent({
					eventName: 'Select Page Drawer Viewed',
					'Tour Group ID': id,
					'Drawer Type': TOUR_SELECTION_MODAL.TIME,
					Ranking: currentStep,
				});
			}
		}
	};

	return (
		<TourDetailsWrapper ref={activeTab}>
			<TabContent>
				<Conditional if={currentSubstep === COMBO_SUBSTEP.DATE_TIME}>
					<TitleText>
						<LSpan className='select-text'>
							{strings.SELECT_PREFERRED_DATE}
						</LSpan>
					</TitleText>
					<TourDateListWrapper
						id={id}
						tourId={tourId}
						pricing={pricing}
					/>

					<Conditional if={!(isSingleDate && isSingleTime)}>
						<TimeListWrapper id={id} tourId={tourId} />
					</Conditional>
				</Conditional>

				<Conditional if={currentSubstep === COMBO_SUBSTEP.PAX_FIELDS}>
					<TitleText>
						<LSpan className='select-text'>
							{strings.CP_SELECT_NUMBER_OF_TIX}
						</LSpan>
					</TitleText>
					{!!paxSelectionInfo && (
						// @ts-expect-error TS(2741): Property 'id' is missing in type '{ markdown: any;... Remove this comment to see the full error message
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					)}
					<TourPeopleSection id={id} tourId={tourId} />
				</Conditional>
			</TabContent>
			<ButtonWrapper
				// @ts-expect-error TS(2769): No overload matches this call.
				fullWidthButton={currentSubstep !== COMBO_SUBSTEP.PAX_FIELDS}
			>
				<Conditional if={currentSubstep === COMBO_SUBSTEP.PAX_FIELDS}>
					<TourSelectionDetails>
						<TourName>
							{truncateWithEllipsis({ text: name, limit: 20 })}
						</TourName>
						<DateTime>{getTourSelections()}</DateTime>
					</TourSelectionDetails>
				</Conditional>
				<NextButton
					data-qa-marker='next-buttom'
					onClick={handleNextClick}
				>
					{capitalizeFirstLetter(strings.CMN_NEXT?.toLowerCase())}
				</NextButton>
			</ButtonWrapper>
		</TourDetailsWrapper>
	);
};

export default TourDetailsSelection;
