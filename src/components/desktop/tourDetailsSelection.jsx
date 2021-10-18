import React from 'react';
import Router from 'next/router';
import styled from 'styled-components';
import moment from 'moment';
import PropTypes from 'prop-types';
import AnimateHeight from 'react-animate-height';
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
import {
	getAnalyticsFlowType,
	getBookingFlowRoutes,
} from 'Utils/bookingFlowUtils';
import {
	getCustomerCount,
	getInvalidCustomFields,
	getUserFieldErrorMessage,
	validateTourPaxSelections,
} from 'Utils/validationUtils';
import { Chevron } from 'Assets/commonSvgs';
import {
	changePageQuery,
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	pushPageQuery,
} from 'Utils/urlUtils';
import {
	BOOKING_FLOW_STAGE,
	FIELD_LEVEL,
	FIELD_NAME,
	FLEXIBLE_START_TIME,
	NOTIFY_TOAST_TYPES,
	QUERY_PARAM,
} from 'Constants/constants';
import { formatTime, getDayName } from 'Utils/dateUtils';
import { trackEvent } from 'Utils/analytics';
import { notify } from 'Components/common/notify';
import CustomTourFields from 'Components/desktop/customTourFields';
import TYPE_LABELS from 'Static/typography/labels';
import { getPrefixedTourName } from 'Utils/tourUtils';

const TourDetailsWrapper = styled.div`
	max-width: 120rem;
	min-width: 120rem;
	margin: 0 auto;
	border-bottom: 1px solid ${colors.GREY['E2']};
	padding-bottom: ${props => (props.isActiveTab ? '6.8rem' : '0')};
	scroll-margin-top: 8rem;

	&:last-child {
		border-bottom: ${props =>
			props.isActiveTab ? 'none' : `1px solid ${colors.GREY['E2']}`};
	}
`;

const AccordionTab = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	padding: 2rem 0;
	margin-bottom: ${props => (props.isActiveTab ? '4.4rem' : '0')};
	cursor: ${props => (props.isClickable ? 'pointer' : 'initial')};
`;

const TabLeftSection = styled.div`
	display: flex;
	align-items: center;
	justify-content: flex-start;
`;

const TabRightSection = styled.div`
	flex-shrink: 0;
	display: flex;
	align-items: center;
	justify-content: flex-start;
`;

const EditSection = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_LARGE)}
	text-align: right;
	color: ${colors.GREY['66']};
	margin-right: 8rem;
	display: flex;
	align-items: center;

	.edit-text {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)}
		text-align: right;
		color: ${colors.BEACH};
		margin-left: 2.4rem;
	}
`;

const StepNumber = styled.div`
	flex-shrink: 0;
	border-radius: 50%;
	border: 1px solid ${colors.GREY['88']};
	margin-right: 0.8rem;
	height: 3.6rem;
	width: 3.6rem;
	color: ${colors.GREY['88']};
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

const TabContent = styled.div`
	width: 67%;
	display: grid;
	grid-row-gap: 6.4rem;
	height: 100%;
	overflow: ${props => (props.isActiveTab ? 'visible' : 'hidden')};
	animation: ${props => (props.isActiveTab ? '2s delay-overflow' : 'none')};

	@keyframes delay-overflow {
		from {
			overflow: hidden;
		}
	}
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

const NextButton = styled.button`
	width: 40rem;
	padding: 1.2rem 0;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_BIG)};
	background-color: ${colors.PURPS};
	color: ${colors.WHITE};
	border-radius: 4px;
	cursor: pointer;
`;

const Block = styled.div``;

const TourDetailsSelection = ({
	id,
	tourId,
	pricing,
	selectionState,
	index,
	currentStep,
	jumpToStep,
}) => {
	const activeTab = React.useRef(null);
	const [forceValidate, setForceValidate] = React.useState(false);
	const {
		sortedInventoryDatesByTour,
		inventoryMapByTourDate,
		tourMap,
	} = pricing;
	const tour = tourMap?.getIn([String(tourId), 0]);
	const { userFields } = tour;
	const isSingleDate = sortedInventoryDatesByTour.get(tourId)?.length === 1;
	const isSingleTime = doesTourHaveSingleTimeSlot(
		inventoryMapByTourDate,
		tourId,
	);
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
	const tourLength = tourMap?.keySeq().toArray().length;
	const isActiveTab = currentStep === index + 1;
	const isLastTab = tourLength - 1 === index;

	const getEditSectionText = () => {
		let editSectionText = '';
		if (selectionState) {
			const { selectedTourDate, selectedTourTime } = selectionState;
			const momentDate = moment(selectedTourDate);
			const day = getDayName(momentDate);
			const formattedDate = momentDate.format('D MMMM, YYYY');
			if (selectedTourTime === FLEXIBLE_START_TIME) {
				editSectionText = `${day}, ${formattedDate}`;
			} else {
				const formattedTime = formatTime(selectedTourTime);
				editSectionText = `${day}, ${formattedDate}, ${formattedTime}`;
			}
		}
		return editSectionText;
	};

	const handleTabClick = () => {
		if (index + 1 < currentStep) {
			jumpToStep(index + 1);
		}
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

		const eventAction = isLastTab ? 'Proceed To Payment' : 'Next';
		trackEvent({
			eventName: `Select Screen ${eventAction} CTA Clicked`,
			'Tour Group Id': id,
			'Tour Id': tourId,
			'Flow Type': getAnalyticsFlowType(pricing),
		});
		const dateQueryParam = `${[QUERY_PARAM.DATE]}.${tourId}`;
		const timeQueryParam = `${[QUERY_PARAM.TIME]}.${tourId}`;
		const people = {
			selectionMap: tourSelectionMap,
			groupSize: tourGroupSize,
		};

		if (isLastTab) {
			changePageQuery(
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
					...getSanitizedTourPaxQuery(people, tourId),
				},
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
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
					...getSanitizedTourPaxQuery(people, tourId),
				},
				false,
				false,
			);
			pushPageQuery(
				{
					[dateQueryParam]: selectedTourDate,
					[timeQueryParam]: selectedTourTime,
					...getSanitizedTourPaxQuery(people, tourId),
				},
				false,
			);
			jumpToStep(currentStep + 1);
			activeTab.current?.scrollIntoView({
				behavior: 'smooth',
			});
		}
	};

	return (
		<TourDetailsWrapper isActiveTab={isActiveTab} ref={activeTab}>
			<AccordionTab
				onClick={handleTabClick}
				isActiveTab={isActiveTab}
				isClickable={index + 1 < currentStep}
			>
				<TabLeftSection>
					<StepNumber>{index + 1}</StepNumber>
					<TourName>
						<LSpan className='tour-name-text'>
							{getPrefixedTourName(tour)}
						</LSpan>
					</TourName>
				</TabLeftSection>
				<TabRightSection>
					<Conditional if={index + 1 < currentStep}>
						<EditSection>
							{getEditSectionText()}
							<div className='edit-text'>{strings.CMN_EDIT}</div>
						</EditSection>
					</Conditional>
					<Chevron
						orientation={isActiveTab ? 'up' : 'down'}
						strokeColor={
							isActiveTab ? colors.GREY['44'] : colors.GREY.C4
						}
					/>
				</TabRightSection>
			</AccordionTab>
			<AnimateHeight duration={1000} height={isActiveTab ? 'auto' : 0}>
				<TabContent isActiveTab={isActiveTab}>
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
						<TitleText>
							<LSpan className='select-text'>
								{strings.CP_SELECT_NUMBER_OF_TIX}
							</LSpan>
						</TitleText>
						<TourPeopleSection id={id} tourId={tourId} />
					</Block>
					<Conditional if={hasCustomTourFields}>
						<Block>
							<TitleText>
								<LSpan className='select-text'>
									{strings.ENTER_DETAILS}
								</LSpan>
							</TitleText>
							<CustomTourFields
								forceValidate={forceValidate}
								id={id}
								tourId={tourId}
							/>
						</Block>
					</Conditional>
					<NextButton onClick={handleNextClick}>
						{isLastTab
							? strings.PROCEED_TO_PAYMENT
							: capitalizeFirstLetter(
									strings.CMN_NEXT?.toLowerCase(),
							  )}
					</NextButton>
				</TabContent>
			</AnimateHeight>
		</TourDetailsWrapper>
	);
};

TourDetailsSelection.propTypes = {
	id: PropTypes.string.isRequired,
	tourId: PropTypes.string.isRequired,
	pricing: PropTypes.object.isRequired,
	selectionState: PropTypes.object.isRequired,
	index: PropTypes.number.isRequired,
	currentStep: PropTypes.number.isRequired,
	jumpToStep: PropTypes.func.isRequired,
};

export default TourDetailsSelection;
