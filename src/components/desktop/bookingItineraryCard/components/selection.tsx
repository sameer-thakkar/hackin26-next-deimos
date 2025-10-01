import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box, Icon } from '@headout/eevee';
import SvgDirectionalArrowTopRight from '@headout/onix/web/ui/arrow/stroke/DirectionalArrowTopRight';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Chatbox from '@headout/onix/web/ui/stroke/Chatbox';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Edit from '@headout/onix/web/ui/stroke/Edit';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import Location from '@headout/onix/web/ui/stroke/Location';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import TicketTime from '@headout/onix/web/ui/stroke/TicketTime';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import { DateCard } from 'Components/common/dateCard';
import RenderOneOf from 'Components/common/renderOneOf';
import { getAddressLine } from 'Components/common/variantCard/utils';
import { overflowWithLineClamp } from 'Components/mobile/compactBookingItineraryCard/components/style';

import type { TServicePoint } from 'Hooks/useVariantDescriptors';
import { useVariantDescriptors } from 'Hooks/useVariantDescriptors';
import { trackEvent } from 'Utils/analytics';
import { checkIfGrandPrixProduct } from 'Utils/bookingFlowUtils';
import { getSelectSlotDateTime, isBroadwayShow } from 'Utils/bookingUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getCurrentDateInTimezone, getDateDayAndMonth } from 'Utils/dateUtils';
import {
	getFormattedValidUntilDate,
	getPropertyValueLocalisation,
	hasMultipleAvailableVariants,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { checkSelectPageExperimentEligibility } from 'Utils/select';
import { getHost } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import { getExperiment } from 'Reducers/experiments';

import { ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	BOOKING_FLOW_TYPE,
	HARRY_POTTER_CURSED_CHILD_TGID,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';
import { scrollToSelectPageSection } from '../utils';

const trackAnalytics = ({ type, id }: { type: string; id: string }) => {
	trackEvent({
		'Tour Group ID': Number(id),
		eventName: 'Itinerary Card Edit Button Clicked',
		Type: type,
	});
};

export const Container = styled.div`
	display: flex;
	gap: 0.75rem;
	align-items: stretch;
	padding-left: 1rem;
	padding-right: 1rem;
	margin-bottom: 1rem;

	& > div:last-child {
		margin-top: auto;
		margin-bottom: auto;
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		flex-grow: 1;
	}
`;

const Layout = styled.div<{ $cursorPointer: boolean; $alignStart?: boolean }>`
	display: flex;
	justify-content: space-between;
	align-items: ${({ $alignStart }) =>
		$alignStart ? 'flex-start' : 'center'};
	cursor: ${({ $cursorPointer }) => $cursorPointer && 'pointer'};
`;

const DescriptionText = styled.div<{ $alignStart?: boolean }>`
	display: flex;
	align-items: ${({ $alignStart }) =>
		$alignStart ? 'flex-start' : 'center'};
	gap: 0.375rem;
	padding-right: 0.3125rem;
`;

const TextBlock = styled.div<{
	$shouldTruncate?: boolean;
	$lineClamp?: number;
}>`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY['44']};

	${({ $shouldTruncate }) => $shouldTruncate && overflowWithLineClamp};

	display: inline;
	line-height: 20px;
	flex: 1;
`;

const TextBlockLight = styled(TextBlock)`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.GREY_DS.G2};
`;

const TextBlockBold = styled(TextBlock)`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const editButton = css({
	padding: '0.125rem',

	'&:hover': {
		borderRadius: '2px',
		backgroundColor: 'core.grey.200',
	},
});

export const iconAlignment = css({
	alignSelf: 'flex-start !important',
	marginTop: '3px',
});

const OpenDatedLayout = ({
	getTicketValidityForOpenDated,
	children,
	qaMarker,
}: {
	getTicketValidityForOpenDated?: () => string | null;
	children: ReactElement;
	qaMarker?: string;
}) => {
	const descriptionText = getTicketValidityForOpenDated?.() ?? null;

	return (
		<DescriptionText data-qa-marker={qaMarker}>
			{children}
			<div>
				{descriptionText ? (
					<div>
						<TextBlock>
							{
								strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION
									.TRAVEL_BEFORE
							}
						</TextBlock>{' '}
						<TextBlockBold>{descriptionText}</TextBlockBold>
					</div>
				) : (
					<TextBlock>
						{
							strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION
								.WITHOUT_VALIDITY
						}
					</TextBlock>
				)}
			</div>
		</DescriptionText>
	);
};

const SelectionLayout = ({
	description,
	children,
	shouldShowEditLink = true,
	isOpenDated,
	getTicketValidityForOpenDated,
	onClick,
	isMultiPartShow = false,
	booking,
	shouldTruncateDescription = true,
	qaMarker,
	isEditHyperLink = true,
	routeToLink,
	ariaLabel,
	lineClamp,
}: {
	description: string | [string[]];
	children: ReactElement;
	shouldShowEditLink?: boolean;
	onClick?: () => void;
	isOpenDated?: boolean;
	getTicketValidityForOpenDated?: () => string | null;
	isMultiPartShow?: boolean;
	shouldTruncateDescription?: boolean;
	booking?: any;
	qaMarker?: string;
	isEditHyperLink?: boolean;
	routeToLink?: string;
	ariaLabel?: string;
	lineClamp?: number;
}) => {
	const { back } = useRouter();
	const getTruncatedDesription = () => capitalizeOnlyFirstLetter(description);

	const onClickHandler = () => {
		if (!isEditHyperLink) {
			onClick?.();
			return;
		}
		if (shouldShowEditLink && !isOpenDated) {
			onClick?.();
			back();
		}
	};

	const alignItemAtStart = Array.isArray(description);

	return (
		<Layout
			onClick={onClickHandler}
			$cursorPointer={shouldShowEditLink && !isOpenDated}
			$alignStart={alignItemAtStart}
		>
			{isOpenDated ? (
				<OpenDatedLayout
					getTicketValidityForOpenDated={
						getTicketValidityForOpenDated
					}
					qaMarker={qaMarker}
				>
					{children}
				</OpenDatedLayout>
			) : (
				<>
					<DescriptionText $alignStart={alignItemAtStart}>
						{children}
						{Array.isArray(description) ? (
							<div>
								{description.map(([name, seats]: string[]) => (
									<div
										key={seats}
										className={css({
											paddingBottom: 'space.2',
										})}
									>
										<TextBlock>{name}</TextBlock>
										<TextBlockLight>{seats}</TextBlockLight>
									</div>
								))}
							</div>
						) : (
							<RenderOneOf
								positionalConditions={[
									!isMultiPartShow &&
										!!getTruncatedDesription(),
									isMultiPartShow,
								]}
								noDefault
							>
								<TextBlock
									data-qa-marker={qaMarker}
									$shouldTruncate={shouldTruncateDescription}
									$lineClamp={lineClamp}
								>
									<Conditional if={routeToLink}>
										<span
											className={css({
												textStyle:
													'ui.label.medium.heavy',
												color: 'semantic.text.grey.2',
											})}
										>
											{strings.MEET_AT}
										</span>{' '}
									</Conditional>
									{getTruncatedDesription()}
								</TextBlock>
								<TextBlock>
									{getShowPartTimeString(
										booking?.selectedTime,
									)}
								</TextBlock>
							</RenderOneOf>
						)}
					</DescriptionText>
					<Conditional if={shouldShowEditLink && description !== '-'}>
						<Box
							as='button'
							className={cx(editButton, iconAlignment)}
							aria-label={`edit ${ariaLabel}`}
							title={`Edit ${ariaLabel}`}
							data-qa-marker={qaMarker && `${qaMarker}-edit`}
						>
							<Icon svg={Edit} width={16} />
						</Box>
					</Conditional>
					<Conditional if={routeToLink}>
						<Icon
							svg={SvgDirectionalArrowTopRight}
							width={16}
							height={16}
							role='button'
							aria-label='Open in Google Maps'
							onClick={() => {
								trackEvent({
									eventName: 'Meeting Point Clicked',
									meetingPoint: description,
									[ANALYTICS_PROPERTIES.LINK]: routeToLink,
									[ANALYTICS_PROPERTIES.PLACEMENT]:
										'Itinerary card button',
								});
								window.open(routeToLink as string, '_blank');
							}}
							className={css({
								color: 'semantic.icon.grey.1',
								cursor: 'pointer',
							})}
						/>
					</Conditional>
				</>
			)}
		</Layout>
	);
};

export const Selection = ({
	seatNumbers,
	id,
	showDefaultVariantWhenNoSelection = false,
	isEditButtonHyperLink = true,
	isOnRetryPage = false,
	isOnSelectPage = false,
}: {
	seatNumbers?: string[];
	id: string;
	showDefaultVariantWhenNoSelection?: boolean;
	isEditButtonHyperLink?: boolean;
	onEditButtonClick?: (index: number) => void;
	isOnRetryPage?: boolean;
	isOnSelectPage?: boolean;
}) => {
	const router = useRouter();
	const {
		booking,
		pricing,
		product,
		lang = 'en',
		selectedDate,
		selectedTime,
		isOpenDated,
		checkoutMetadata,
		experienceTimeZone,
		getBookingCardInfo,
		getTicketValidityForOpenDated,
	} = useBookingCardCheckoutContext({ seatNumbers, id });
	const { date, time } = getSelectSlotDateTime(
		booking,
		pricing,
		lang as string,
	);
	const showOldDateLayout =
		product?.flowType === BOOKING_FLOW_TYPE.SEATMAP &&
		product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID);
	const { day, month, date: dateNumber } = getDateDayAndMonth(selectedDate);

	const hasSingleVariant = !hasMultipleAvailableVariants(product);

	let slotDescription =
		time &&
		product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID) &&
		selectedTime
			? `${date} ${strings.AT} ${time}`
			: date;

	slotDescription =
		isOnSelectPage || showOldDateLayout ? slotDescription : time ?? '';

	const { selectedTourId } = booking;

	const shouldTruncateDescription = !isBroadwayShow(product);

	const {
		ticketDescription,
		tourFilters,
		name: productName,
	} = getBookingCardInfo();

	let shouldShowEditLinkForTicketDescription = true;
	const ticketDescriptionWithDefault = (() => {
		if (
			isOnSelectPage &&
			typeof window !== 'undefined' &&
			!document.querySelector('#variant_selection_section')
		) {
			shouldShowEditLinkForTicketDescription = false;
		}

		if (Array.isArray(ticketDescription)) {
			return ticketDescription;
		}
		if (showDefaultVariantWhenNoSelection) {
			return ticketDescription ?? '-';
		}

		if (hasSingleVariant && !ticketDescription) {
			shouldShowEditLinkForTicketDescription = false;

			return productName;
		}

		return ticketDescription;
	})();

	const getTourFilterList = () => {
		if (!tourFilters?.length && booking?.filterValue) {
			return getPropertyValueLocalisation({
				product,
				propertyValueLabel: booking?.filterValue,
			});
		}
		return tourFilters
			?.map((filter: string) =>
				getPropertyValueLocalisation({
					product,
					propertyValueLabel: filter,
				}),
			)
			?.join(', ');
	};

	const ticketValidity = getTicketValidityByTourId({
		checkoutMetadata,
		tourId: booking?.selectedTourId,
	});

	const { ticketValidityType: validityType } = ticketValidity;

	const getTicketValidityDescription = () =>
		strings.formatString(
			strings.VALIDITY.VALID_UNTIL,
			getFormattedValidUntilDate({
				ticketValidity,
				creationDateTime: getCurrentDateInTimezone(experienceTimeZone),
			}),
		);

	const isFirstAvailableDateSelected =
		pricing?.sortedInventoryDates?.[0] === selectedDate;

	const { servicePoints } = useVariantDescriptors({
		tourId: selectedTourId,
		time: selectedTime,
	});

	const { showVariantDescriptors, host } = useSelector((state: any) => ({
		showVariantDescriptors:
			!checkSelectPageExperimentEligibility({
				product,
				currentUrl: router.asPath,
			}) &&
			getExperiment(
				state,
				EXPERIMENT_NAMES.VARIANT_DESCRIPTORS_EXPERIMENT,
			) === VARIANTS.TREATMENT,
		host: getHost(state),
	}));

	const scrollToElement = (
		elementSelector:
			| '.time-slot-section'
			| '#desktop-variant-selector'
			| '#desktop-filter-selector'
			| 'top'
			| null,
	) => {
		if (!isOnSelectPage && elementSelector) {
			try {
				sessionStorage.setItem('scroll:afterBack', elementSelector);
			} catch (_e) {
				void 0;
			}
			return;
		}
		scrollToSelectPageSection({
			elementSelector,
			host,
		});
	};

	return (
		<Container>
			<Conditional
				if={!isOpenDated && !isOnSelectPage && !showOldDateLayout}
			>
				<DateCard
					date={dateNumber}
					month={month}
					day={day}
					triggerAnimation={isFirstAvailableDateSelected}
				/>
			</Conditional>
			<div>
				<Conditional
					if={
						(booking?.filterValue || tourFilters?.length) &&
						(isFilterPropertiesFlow(product) ||
							isGuidedTourFlow(product))
					}
				>
					<SelectionLayout
						description={getTourFilterList()}
						shouldShowEditLink={
							!booking.instantCheckout && !isOnRetryPage
						}
						isEditHyperLink={!isOnSelectPage}
						ariaLabel='property preference'
						shouldTruncateDescription={shouldTruncateDescription}
						qaMarker='itinerary-card-filter'
						onClick={() => {
							scrollToElement('#desktop-filter-selector');
							trackAnalytics({
								type: 'Filter',
								id: product?.id,
							});
						}}
					>
						<RenderOneOf
							positionalConditions={[
								isGuidedTourFlow(product),
								isFilterPropertiesFlow(product),
							]}
						>
							<Icon
								svg={Chatbox}
								width={16}
								className={iconAlignment}
							/>
							<Icon
								svg={Grid}
								width={16}
								aria-label='property preference'
								className={iconAlignment}
							/>
						</RenderOneOf>
					</SelectionLayout>
				</Conditional>

				<Conditional
					if={
						Array.isArray(ticketDescription)
							? ticketDescription.length > 0
							: !!ticketDescriptionWithDefault &&
							  ticketDescriptionWithDefault !== '-'
					}
				>
					<SelectionLayout
						description={ticketDescriptionWithDefault}
						ariaLabel='variant preference'
						shouldShowEditLink={
							!booking.instantCheckout &&
							!isOnRetryPage &&
							shouldShowEditLinkForTicketDescription
						}
						shouldTruncateDescription={shouldTruncateDescription}
						qaMarker={
							QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.VARIANT_NAME
						}
						isEditHyperLink={
							isEditButtonHyperLink && !isOnSelectPage
						}
						onClick={() => {
							scrollToElement('#desktop-variant-selector');
							trackAnalytics({ type: 'Tour', id: product?.id });
						}}
					>
						<Icon
							width={16}
							svg={Ticket}
							aria-label='tour preference'
							className={iconAlignment}
						/>
					</SelectionLayout>
				</Conditional>

				<Conditional
					if={
						!booking.instantCheckout &&
						(isOpenDated || !!slotDescription)
					}
				>
					<SelectionLayout
						description={slotDescription}
						ariaLabel='date and time'
						isEditHyperLink={
							isEditButtonHyperLink && !isOnSelectPage
						}
						isOpenDated={isOpenDated}
						getTicketValidityForOpenDated={
							getTicketValidityForOpenDated
						}
						shouldShowEditLink={
							!checkIfGrandPrixProduct(product?.id) &&
							!isOnRetryPage
						}
						onClick={() => {
							scrollToElement(
								isOnSelectPage && !selectedTime
									? null
									: '.time-slot-section',
							);
							trackAnalytics({
								type: 'Datetime',
								id: product?.id,
							});
						}}
						isMultiPartShow={
							product?.id ===
							Number(HARRY_POTTER_CURSED_CHILD_TGID)
						}
						booking={booking}
						qaMarker={QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.DATE}
					>
						{isOnSelectPage || showOldDateLayout || isOpenDated ? (
							<Icon
								svg={Calendar}
								height={16}
								width={16}
								className={iconAlignment}
							/>
						) : (
							<Icon
								svg={Clock}
								width={16}
								className={iconAlignment}
							/>
						)}
					</SelectionLayout>
				</Conditional>
				<Conditional
					if={
						selectedTourId &&
						selectedTime &&
						servicePoints &&
						servicePoints?.length > 0 &&
						showVariantDescriptors &&
						!isOnSelectPage
					}
				>
					<SelectionLayout
						description={
							getAddressLine(
								servicePoints?.[0] as TServicePoint,
							) as string
						}
						shouldTruncateDescription
						lineClamp={2}
						shouldShowEditLink={false}
						routeToLink={servicePoints?.[0]?.googleMapLink}
					>
						<Icon
							color='semantic.icon.grey.1'
							width={16}
							svg={Location}
							className={iconAlignment}
						/>
					</SelectionLayout>
				</Conditional>

				<Conditional
					if={
						!isOpenDated &&
						(validityType === VALIDITY_TYPES.UNTIL_DATE ||
							validityType ===
								VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE)
					}
				>
					<SelectionLayout
						shouldTruncateDescription={false}
						description={getTicketValidityDescription()}
						shouldShowEditLink={false}
					>
						<Icon
							width={16}
							svg={TicketTime}
							className={iconAlignment}
						/>
					</SelectionLayout>
				</Conditional>
			</div>
		</Container>
	);
};
