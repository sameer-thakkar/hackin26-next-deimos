import React from 'react';
import Router from 'next/router';
import styled from 'styled-components';
import PropTypes from 'prop-types';
import moment from 'moment';
import { getFontDetailsByLabel } from '@headout/aer';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';
import Conditional from 'Components/common/conditional';
import { strings } from 'Constants/strings';
import TimeListWrapper from 'Containers/common/tourTimeList';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import TourPeopleSection from 'Containers/common/tourPeopleSection';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import { getBookingFlowRoutes } from 'Utils/bookingFlowUtils';
import {
	changePageQuery,
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	pushPageQuery,
} from 'Utils/urlUtils';
import {
	BOOKING_FLOW_STAGE,
	COMBO_SUBSTEP,
	FIELD_LEVEL,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	NOTIFY_TOAST_TYPES,
	QUERY_PARAM,
} from 'Constants/constants';
import { notify } from 'Components/common/notify';
import { truncateWithEllipsis } from 'Utils/gen';
import { formatTime } from 'Utils/dateUtils';
import CustomTourFields from 'Components/desktop/customTourFields';
import {
	getUserFieldErrorMessage,
	getInvalidCustomFields,
	validateTourPaxSelections,
	getCustomerCount,
} from 'Utils/validationUtils';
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
		props.fullWidthButton ? 'none' : 'repeat(2, 1fr)'};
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
	box-shadow: 0px 8px 15px rgba(128, 0, 255, 0.3);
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
}) => {
	const activeTab = React.useRef(null);
	const [forceValidate, setForceValidate] = React.useState(false);
	const {
		sortedInventoryDatesByTour,
		inventoryMapByTourDate,
		tourMap,
	} = pricing;
	const isSingleDate = sortedInventoryDatesByTour.get(tourId)?.length === 1;
	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
	const tour = tourMap?.getIn([String(tourId), 0]);
	const { name, userFields } = tour;
	const customerCount = getCustomerCount({
		selectionMap: selectionState?.get('tourSelectionMap'),
		groupSize: selectionState?.get('tourGroupSize'),
	});
	const hasCustomTourFields = userFields.some(
		userField =>
			userField?.get('name') === FIELD_NAME.CUSTOM ||
			(userField.get('level') === FIELD_LEVEL.ALL_CUSTOMER &&
				customerCount > 1),
	);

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
			const momentDate = moment(selectedTourDate);
			const formattedDate = momentDate.format('MMM D');
			if (selectedTourTime === FLEXIBLE_START_TIME) {
				tourSelectionText = formattedDate;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				tourSelectionText = `${formattedDate}, ${formattedTime}`;
			}
		}

		return tourSelectionText;
	};

	const handleNextClick = () => {
		if (!selectionState) return;

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
			tourUserFields,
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
			pushPageQuery(
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
				},
				false,
			);
			jumpToSubstep(COMBO_SUBSTEP.PAX_FIELDS);
			activeTab.current?.scrollIntoView({
				behavior: 'smooth',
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
			const invalidCustomFields = getInvalidCustomFields(tourUserFields);
			if (invalidCustomFields.size > 0) {
				setForceValidate(true);
				notify.show(
					getUserFieldErrorMessage(invalidCustomFields.first()),
					NOTIFY_TOAST_TYPES.ERROR,
					5000,
				);
				return;
			}
			setForceValidate(false);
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
				} = getBookingFlowRoutes({
					id,
					lang,
					query,
					stage: BOOKING_FLOW_STAGE.CHECKOUT,
				});
				Router.push(checkoutRoute, checkoutLink);
			} else {
				changePageQuery(
					getSanitizedTourPaxQuery(people, tourId),
					false,
					false,
				);
				pushPageQuery(getSanitizedTourPaxQuery(people, tourId), false);
				jumpToStep(currentStep + 1);
				jumpToSubstep(COMBO_SUBSTEP.DATE_TIME);
				activeTab.current?.scrollIntoView({
					behavior: 'smooth',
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
					<TourPeopleSection id={id} tourId={tourId} />
					<Conditional if={hasCustomTourFields}>
						<TitleText className='section-spacing'>
							<LSpan className='select-text'>
								{strings.ENTER_DETAILS}
							</LSpan>
						</TitleText>
						<CustomTourFields
							forceValidate={forceValidate}
							id={id}
							tourId={tourId}
						/>
					</Conditional>
				</Conditional>
			</TabContent>
			<ButtonWrapper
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
				<NextButton onClick={handleNextClick}>
					{capitalizeFirstLetter(strings.CMN_NEXT?.toLowerCase())}
				</NextButton>
			</ButtonWrapper>
		</TourDetailsWrapper>
	);
};

TourDetailsSelection.propTypes = {
	id: PropTypes.string.isRequired,
	tourId: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
	selectionState: PropTypes.object.isRequired,
	isLastStep: PropTypes.bool.isRequired,
	currentStep: PropTypes.number.isRequired,
	jumpToStep: PropTypes.func.isRequired,
	currentSubstep: PropTypes.number.isRequired,
	jumpToSubstep: PropTypes.func.isRequired,
};

export default TourDetailsSelection;
