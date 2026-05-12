import React, { useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import Router from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import TextBlock from '@headout/aer/src/atoms/TextBlock';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Button } from '@headout/eevee';

import { ComboUrgencyBanner } from 'Containers/common/comboUrgencyBanner/comboUrgencyBanner';
import TourPeopleSection from 'Containers/common/oldTourPeopleSection';
import TimeListWrapper from 'Containers/common/tourTimeList';

import BookPageBanner from 'Components/common/bookPageBanner';
import { BrandLoader } from 'Components/common/brandLoader';
import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import type { TToastType } from 'Components/common/notify';
import { notify } from 'Components/common/notify';
import TourDateListWrapper from 'Components/common/tourDateListWrapper';

import { useLiveInventorySupport } from 'Hooks/useLiveInventorySupport';
import { trackBookingFlowCTAClick, trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoute,
	getBookingFlowRoutes,
	getBookingFlowUrl,
	getToursForLiveInventoryCheck,
} from 'Utils/bookingFlowUtils';
import {
	validateComboEqualSelection,
	validateComboPaxRatio,
} from 'Utils/breakupUtils';
import { formatTime } from 'Utils/dateUtils';
import dayjs from 'Utils/dayjsUtil';
import { truncateWithEllipsis } from 'Utils/gen';
import { doesTourHaveSingleTimeSlot } from 'Utils/pricingUtils';
import {
	getBooking,
	getCalendarInventories,
	getProduct,
} from 'Utils/stateUtils';
import { capitalizeFirstLetter } from 'Utils/stringUtils';
import {
	changePageQuery,
	getQueryObjectFromUrl,
	getSanitizedTourPaxQuery,
	pushPageQuery,
} from 'Utils/urlUtils';
import { validateTourPaxSelections } from 'Utils/validationUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import {
	ANALYTICS_FLOW_TYPE,
	BOOKING_FLOW_STAGE,
	COMBO_SUBSTEP,
	FLEXIBLE_START_TIME,
	NOTIFY_TOAST_TYPES,
	QUERY_PARAM,
	TOUR_SELECTION_MODAL,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const TourDetailsWrapper = styled.div`
	width: 100%;
	position: relative;
	padding-bottom: 1.5rem;
	scroll-margin-top: 5rem;

	.date-list-wrapper {
		padding-left: 0;
		padding-right: 0;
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
		margin-top: 2.5rem;
	}
`;

const ButtonWrapper = styled.div<{
	$fullWidthButton: boolean;
	$selectionState?: any;
}>`
	display: ${({ $selectionState }) => ($selectionState ? 'grid' : 'none')};
	width: 100%;
	position: fixed;
	grid-auto-flow: column;
	grid-template-columns: ${({ $fullWidthButton }) =>
		$fullWidthButton ? 'none' : 'repeat(2, 1fr)'};
	bottom: 0;
	left: 0;
	background: ${colors.WHITE};
	padding: 0.875rem 1.5rem;
	box-shadow: 0px -2px 6px rgba(0, 0, 0, 0.08);
`;

const TourSelectionDetails = styled.div`
	display: flex;
	flex-direction: column;
`;

const TourName = styled.div`
	color: ${colors.GREY['44']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
	margin-bottom: 0.25rem;
`;

const DateTime = styled.div`
	color: ${colors.GREY['66']};
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
`;

const TitleLayout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.25rem;
`;

type Props = {
	id: string;
	tourId: string;
	pricing: any;
	booking: any;
	selectionState: any;
	isLastStep: boolean;
	currentStep: number;
	jumpToStep: (...args: any[]) => any;
	currentSubstep: string;
	jumpToSubstep: (...args: any[]) => any;
	paxSelectionInfo: any;
	tourIds?: any[];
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
	tourIds,
}: Props) => {
	const intl = useIntlAdapter();
	const activeTab = useRef(null);
	const { inventoryMapByTourDate, tourMap } = pricing;
	const { tourMinInventoryData, product, booking } = useSelector(state => ({
		tourMinInventoryData: getCalendarInventories(state, id, tourId) ?? {},
		product: getProduct(state, id),
		booking: getBooking(state, id),
	}));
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

	const {
		isLiveInventoryCheckInProgress,
		requestLiveInventoryCheckByProduct,
		fetchNonCachedInventoryForCombos,
		trackLiveInventoryEvent,
	} = useLiveInventorySupport({ tourGroupId: id });

	useEffect(() => {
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

	const handleNextClick = async () => {
		if (!selectionState) return;

		const {
			selectedTourDate,
			selectedTourTime,
			tourSelectionMap,
			tourGroupSize,
		} = selectionState;
		const { liveInventoryCheck } = product;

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
			(activeTab.current as any)?.scrollIntoView?.({
				behavior: 'smooth',
			});
			trackBookingFlowCTAClick({
				label: intl.t('NEXT'),
				tgid: id,
				drawerType: TOUR_SELECTION_MODAL.TIME,
				flowType: ANALYTICS_FLOW_TYPE.COMBO,
				ranking: currentStep,
			});
		} else if (currentSubstep === COMBO_SUBSTEP.PAX_FIELDS) {
			if (!validateTourPaxSelections(tourSelectionMap, tourGroupSize)) {
				notify.show({
					text: intl.t('CP_VALIDATION_TEXT.SINGULAR'),
					type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
					timeout: 5000,
				});
				return;
			}
			const people = {
				selectionMap: tourSelectionMap,
				groupSize: tourGroupSize,
			};
			if (isLastStep) {
				if (liveInventoryCheck) {
					const tours = getToursForLiveInventoryCheck({
						tourIds,
						booking,
						pricing,
					});

					const shouldUpdateInventory =
						await requestLiveInventoryCheckByProduct(tours);

					if (shouldUpdateInventory && tourIds) {
						fetchNonCachedInventoryForCombos({
							tours,
							tourIds,
							variantId: booking?.selectedVariantId,
						});
						trackLiveInventoryEvent({ tourIds });

						const selectStageRoute = getBookingFlowRoute({
							stage: BOOKING_FLOW_STAGE.SELECT,
							lang: Router.query.lang,
							variantId: booking?.selectedVariantId,
							whitelistedQueryparams: {
								showInventoryPopup: true,
							},
						});

						const selectStageUrl = getBookingFlowUrl({
							id,
							stage: BOOKING_FLOW_STAGE.SELECT,
							lang: Router.query.lang,
							variantId: booking?.selectedVariantId,
							whitelistedQueryparams: {
								showInventoryPopup: true,
							},
						});

						return Router.push(selectStageRoute, selectStageUrl);
					}
				}

				changePageQuery(
					getSanitizedTourPaxQuery(people, tourId),
					false,
					false,
				);

				if (Number(id) === 15698 || Number(id) === 34020) {
					const hasBothToursEqualPaxSelction =
						validateComboEqualSelection(booking, pricing);

					if (!hasBothToursEqualPaxSelction) {
						return notify.show({
							text: intl.t('COMBOS_EQUAL_PAX_ERROR'),
							type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
							timeout: 5000,
						});
					}
				}

				const validatedPaxRatio = validateComboPaxRatio(booking);
				if (validatedPaxRatio) {
					const { minPax, maxPax, delta, tourId } = validatedPaxRatio;
					notify.show({
						text: intl.formatMessage(
							'CP_PAX_RATIO_VALIDATION_TEXT',
							minPax + delta,
						),
						type: NOTIFY_TOAST_TYPES.ERROR as TToastType,
						timeout: 10000,
						trackProps: {
							minPax,
							maxPax,
							'Error Message': 'Combo pax ratio error',
						},
					});
					if (tourIds) {
						jumpToStep(tourIds.indexOf(parseInt(tourId)) + 1);
					}
					return;
				}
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
					label: intl.t('PROCEED_TO_PAYMENT'),
					tgid: id,
					drawerType: TOUR_SELECTION_MODAL.PAX,
					flowType: ANALYTICS_FLOW_TYPE.COMBO,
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
				(activeTab.current as any)?.scrollIntoView?.({
					behavior: 'smooth',
				});
				trackBookingFlowCTAClick({
					label: intl.t('NEXT'),
					tgid: id,
					drawerType: TOUR_SELECTION_MODAL.PAX,
					flowType: ANALYTICS_FLOW_TYPE.COMBO,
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

	if (showLoader) {
		return <BrandLoader isLoading />;
	}

	return (
		<TourDetailsWrapper ref={activeTab}>
			<TabContent>
				<Conditional if={currentSubstep === COMBO_SUBSTEP.DATE_TIME}>
					<TitleText>
						<LSpan className='select-text'>
							{intl.t('SELECT_PREFERRED_DATE')}
						</LSpan>
					</TitleText>
					<TextBlock
						className='block'
						style={{
							marginTime: '0.25rem',
							marginBottom: '0.75rem',
						}}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
					>
						{intl.formatMessage(
							'HORIZONTAL_DATE_LIST.FOOTNOTE',
							`${pricing?.currency?.code || ''} (${
								pricing?.currency?.localSymbol || ''
							})`,
						)}
					</TextBlock>
					<TourDateListWrapper
						id={id}
						tourId={tourId}
						pricing={pricing}
						tourIndex={currentStep}
					/>

					<Conditional if={!(isSingleDate && isSingleTime)}>
						<TimeListWrapper id={id} tourId={tourId} />
					</Conditional>
				</Conditional>

				<Conditional if={currentSubstep === COMBO_SUBSTEP.PAX_FIELDS}>
					<TitleLayout>
						<TitleText>
							<LSpan className='select-text'>
								{intl.t('CP_SELECT_NUMBER_OF_TIX')}
							</LSpan>
						</TitleText>
						<ComboUrgencyBanner tourId={tourId} isMobile />
					</TitleLayout>
					{!!paxSelectionInfo && (
						<BookPageBanner
							markdown={paxSelectionInfo}
							showHeading={false}
						/>
					)}
					<TourPeopleSection id={id} tourId={tourId} />
				</Conditional>
			</TabContent>
			<ButtonWrapper
				$fullWidthButton={currentSubstep !== COMBO_SUBSTEP.PAX_FIELDS}
				$selectionState={selectionState}
			>
				<Conditional if={currentSubstep === COMBO_SUBSTEP.PAX_FIELDS}>
					<TourSelectionDetails>
						<TourName>
							{truncateWithEllipsis({ text: name, limit: 20 })}
						</TourName>
						<DateTime>{getTourSelections()}</DateTime>
					</TourSelectionDetails>
				</Conditional>
				<Button
					as={'button'}
					primaryText={capitalizeFirstLetter(
						intl.t('CMN_NEXT').toLowerCase(),
					)}
					data-qa-marker='next-buttom'
					onClick={handleNextClick}
					state={
						isLiveInventoryCheckInProgress ? 'loading' : 'default'
					}
				/>
			</ButtonWrapper>
		</TourDetailsWrapper>
	);
};

export default TourDetailsSelection;
