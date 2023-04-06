import React from 'react';
import { useSelector } from 'react-redux';
import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import TourPeopleSection from 'Containers/common/tourPeopleSection';
import TimeListWrapper from 'Containers/common/tourTimeList';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import Modal from 'Components/common/modal';
import { notify } from 'Components/common/notify';
import PageLoader from 'Components/common/pageLoader';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { PencilSvg, PlusSvg } from 'Assets/svg/bookingPage';

import {
	trackBookingFlowCTAClick,
	trackEvent,
	trackMwebDrawer,
} from 'Utils/analytics';
import {
	getAnalyticsFlowType,
	getTourPaxDescription,
} from 'Utils/bookingFlowUtils';
import { formatTime } from 'Utils/dateUtils';
import {
	doesTourDateHaveSingleTimeSlot,
	doesTourHaveSingleTimeSlot,
} from 'Utils/pricingUtils';
import { getCalendarInventories } from 'Utils/stateUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';

import {
	ANALYTICS_FLOW_TYPE,
	FLEXIBLE_START_TIME,
	MWEB_DRAWER_TYPES,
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
	padding-bottom: 4.8rem;
	margin-bottom: 4.8rem;
	scroll-margin-top: 8rem;
	border-bottom: 1px solid ${colors.GREY.E2};

	&:last-child {
		margin-bottom: 0;
		border-bottom: none;
	}

	.date-list-wrapper {
		margin-top: 0.8rem;
		padding: 0 0 1.2rem 0;
	}
`;

const TourHeading = styled.div`
	display: flex;
`;

const StepNumber = styled.div`
	grid-area: step;
	border-radius: 50%;
	background-color: ${colors.GREY['44']};
	margin-right: 0.8rem;
	height: 2.8rem;
	width: 2.8rem;
	display: flex;
	flex-shrink: 0;
	justify-content: center;
	align-items: center;
	color: ${colors.WHITE};
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL_HEAVY)};
`;

const TourName = styled.div`
	grid-area: name;
	align-self: center;

	.tour-name-text {
		color: ${colors.GREY['44']};
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
	}
`;

const TitleText = styled.div`
	margin-top: 3.2rem;

	.select-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)};
		color: ${colors.GREY['66']};
	}
`;

const SelectionBox = styled.div`
	height: 4.8rem;
	border: 1px solid ${colors.GREY.E2};
	width: 100%;
	margin-top: 0.8rem;
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 1.6rem;

	svg {
		width: 16px;
		height: 16px;
	}
`;

const SelectionBoxText = styled.span`
	font-family: ${fonts.HALYARD.TEXT};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY_DS.G2};
`;

const ModalWrapper = styled.div`
	.modal-container {
		width: 100%;
		align-items: flex-end;
		padding-bottom: ${props => ((props as any).hasButton ? '7.2rem' : '0')};
	}

	.modal-content {
		width: 100%;
		min-height: 30%;
		max-height: 70%;
		border-radius: 20px 20px 0 0;
		padding: 2.4rem;
		overflow: scroll;

		.tour-time-dropdown-wrapper {
			width: 100%;
			margin: 0;
		}
	}
`;

const ModalTitleText = styled.div`
	text-align: left;
	width: 100%;

	.modal-title-text {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['66']};
	}
`;

const ButtonWrapper = styled.div`
	width: 100%;
	position: fixed;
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
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	background-color: ${props =>
		props.disabled ? colors.GREY_DS.G5 : colors.PURPS};
	color: ${colors.WHITE};
	border-radius: 0.8rem;
	box-shadow: 0 8px 15px rgba(128, 0, 255, 0.3);
	cursor: pointer;
`;

const TourDetailsSelection = ({
	id,
	tourId,
	tourNumber,
	tour,
	pricing,
	selectionState,
}: any) => {
	const [activeModal, changeActiveModal] = React.useState(null);
	const { inventoryMapByTourDate } = pricing;
	const { tourMinInventoryData } = useSelector(state => {
		return {
			tourMinInventoryData:
				getCalendarInventories(state, id, tourId) ?? {},
		};
	});
	const { sortedInventoryDates } = tourMinInventoryData;
	const isSingleDate = sortedInventoryDates?.length === 1;
	const showLoader =
		selectionState?.selectedTourDate &&
		!inventoryMapByTourDate?.[tourId]?.[selectionState?.selectedTourDate];

	if (showLoader) {
		return <PageLoader />;
	}

	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
	const isSingleTimeUnderDate = doesTourDateHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
		selectionState?.selectedTourDate,
	);

	const getSelectionBoxSvg = (selection: any) =>
		selection ? <PencilSvg /> : <PlusSvg />;

	const { selectedTourTime } = selectionState || {};
	const tourPaxDesc = getTourPaxDescription({
		pricing,
		selectionState,
		tourId,
	});

	const closeModal = () => {
		changeActiveModal(null);
		document.body.style.overflow = 'unset';
	};

	const cancelActiveModal = (drawerType: any) => {
		trackEvent({
			eventName: 'Select Page Drawer Closed',
			'Tour Group ID': id,
			'Drawer Type': drawerType,
		});
		closeModal();
	};

	return (
		<TourDetailsWrapper>
			<TourHeading>
				<StepNumber>{tourNumber}</StepNumber>
				<TourName>
					<LSpan className='tour-name-text'>
						{getPrefixedTourName(tour)}
					</LSpan>
				</TourName>
			</TourHeading>
			<TitleText>
				<LSpan className='select-text'>
					{strings.SELECT_PREFERRED_DATE}
				</LSpan>
			</TitleText>
			<TourDateListWrapper id={id} tourId={tourId} pricing={pricing} />

			<Conditional if={!(isSingleDate && isSingleTime)}>
				<Conditional
					if={
						!isSingleTime &&
						!isSingleTimeUnderDate &&
						selectedTourTime !== FLEXIBLE_START_TIME
					}
				>
					<TitleText>
						<LSpan className='select-text'>
							{strings.SELECT_PREFERRED_TIME}
						</LSpan>
					</TitleText>
					<SelectionBox
						onClick={() => {
							// @ts-expect-error TS(2345): Argument of type 'string' is not assignable to par... Remove this comment to see the full error message
							changeActiveModal(TOUR_SELECTION_MODAL.TIME);
							document.body.style.overflow = 'hidden';
							trackMwebDrawer({
								isOpen: true,
								tgid: id,
								type: MWEB_DRAWER_TYPES.TIME_DRAWER,
								Ranking: tourNumber,
								flowType: ANALYTICS_FLOW_TYPE.COMBO,
							});
						}}
					>
						<SelectionBoxText>
							{selectedTourTime
								? formatTime(selectedTourTime)
								: ''}
						</SelectionBoxText>
						{getSelectionBoxSvg(selectedTourTime)}
					</SelectionBox>
				</Conditional>

				<Conditional
					if={
						isSingleTime ||
						isSingleTimeUnderDate ||
						selectedTourTime === FLEXIBLE_START_TIME
					}
				>
					<TimeListWrapper id={id} tourId={tourId} />
				</Conditional>
			</Conditional>
			<TitleText>
				<LSpan className='select-text'>{strings.WHO_ALL}</LSpan>
			</TitleText>
			<SelectionBox
				onClick={() => {
					if (selectedTourTime) {
						// @ts-expect-error TS(2345): Argument of type 'string' is not assignable to par... Remove this comment to see the full error message
						changeActiveModal(TOUR_SELECTION_MODAL.PAX);
						document.body.style.overflow = 'hidden';
						trackMwebDrawer({
							isOpen: true,
							tgid: id,
							type: MWEB_DRAWER_TYPES.PAX_DRAWER,
							Ranking: tourNumber,
							flowType: ANALYTICS_FLOW_TYPE.COMBO,
						});
					} else {
						notify.show(
							strings.SELECT_PREFERRED_TIME,
							'error',
							4000,
						);
					}
				}}
			>
				<SelectionBoxText>{tourPaxDesc}</SelectionBoxText>
				{getSelectionBoxSvg(tourPaxDesc)}
			</SelectionBox>
			<ModalWrapper>
				<Modal
					open={activeModal === TOUR_SELECTION_MODAL.TIME}
					onRequestClose={() => {
						trackMwebDrawer({
							isOpen: false,
							tgid: id,
							type: (MWEB_DRAWER_TYPES as any).TIME,
							Ranking: tourNumber,
							flowType: ANALYTICS_FLOW_TYPE.COMBO,
						});
						cancelActiveModal(TOUR_SELECTION_MODAL.TIME);
					}}
					containerClassName='modal-container'
					contentClassName='modal-content'
					// @ts-expect-error TS(2769): No overload matches this call.
					showCloseButton
				>
					<TimeListWrapper
						id={id}
						tourId={tourId}
						modalView
						onClick={closeModal}
					/>
				</Modal>
			</ModalWrapper>
			{/* @ts-expect-error TS(2769): No overload matches this call. */}
			<ModalWrapper hasButton>
				<Modal
					open={activeModal === TOUR_SELECTION_MODAL.PAX}
					onRequestClose={() => {
						trackMwebDrawer({
							isOpen: false,
							tgid: id,
							type: (MWEB_DRAWER_TYPES as any).PAX,
							Ranking: tourNumber,
							flowType: ANALYTICS_FLOW_TYPE.COMBO,
						});
						cancelActiveModal(TOUR_SELECTION_MODAL.PAX);
					}}
					containerClassName='modal-container'
					contentClassName='modal-content'
					// @ts-expect-error TS(2769): No overload matches this call.
					showCloseButton
				>
					<ModalTitleText>
						<LSpan className='modal-title-text'>
							{strings.WHO_ALL}
						</LSpan>
					</ModalTitleText>
					<TourPeopleSection id={id} tourId={tourId} />
					<ButtonWrapper>
						<NextButton
							data-qa-marker='next-button'
							onClick={() => {
								closeModal();
								trackBookingFlowCTAClick({
									label: EN.NEXT,
									tgid: id,
									// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
									drawerType: MWEB_DRAWER_TYPES.PAX_DRAWER,
									// @ts-expect-error TS(2322): Type 'string' is not assignable to type 'null | un... Remove this comment to see the full error message
									flowType: getAnalyticsFlowType(pricing),
									ranking: tourNumber,
								});
							}}
						>
							{strings.NEXT}
						</NextButton>
					</ButtonWrapper>
				</Modal>
			</ModalWrapper>
		</TourDetailsWrapper>
	);
};

export default TourDetailsSelection;
