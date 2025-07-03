import type { ReactElement } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Chatbox from '@headout/onix/web/ui/stroke/Chatbox';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Edit from '@headout/onix/web/ui/stroke/Edit';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import TicketTime from '@headout/onix/web/ui/stroke/TicketTime';
import { css, cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import { DateCard } from 'Components/common/dateCard';
import RenderOneOf from 'Components/common/renderOneOf';
import { overflowWithLineClamp } from 'Components/mobile/compactBookingItineraryCard/components/style';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfGrandPrixProduct,
	getBookingFlowUrl,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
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
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';

import {
	BOOKING_FLOW_STAGE,
	BOOKING_FLOW_TYPE,
	HARRY_POTTER_CURSED_CHILD_TGID,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { QA_MARKERS } from 'Constants/qaMarkers';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';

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

const EditLink = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	letter-spacing: 0.6px;
	text-transform: uppercase;
	color: ${colors.BEACH};
	margin-top: 1px;
	padding: 0.125rem 0.375rem;

	&:hover {
		background-color: ${colors.GREY_DS.G8};
		border-radius: 0.25rem;
		transition: background-color 0.25s ease-in-out;
	}

	&:active {
		transform: scale(0.98);
		transition: transform 0.25s ease-in-out;
	}
`;

const editButton = css({
	padding: '0.125rem',

	'&:hover': {
		borderRadius: '2px',
		backgroundColor: 'core.grey.200',
	},
});

const iconAlignment = css({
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
	editUrl,
	shouldShowEditLink = true,
	isOpenDated,
	getTicketValidityForOpenDated,
	onClick,
	isMultiPartShow = false,
	booking,
	shouldTruncateDescription = true,
	qaMarker,
	isEditHyperLink = true,
	isOnSelectPage = false,
}: {
	description: string | [string[]];
	children: ReactElement;
	editUrl?: string;
	shouldShowEditLink?: boolean;
	onClick?: () => void;
	isOpenDated?: boolean;
	getTicketValidityForOpenDated?: () => string | null;
	isMultiPartShow?: boolean;
	shouldTruncateDescription?: boolean;
	booking?: any;
	qaMarker?: string;
	isEditHyperLink?: boolean;
	isOnSelectPage: boolean;
}) => {
	const { back } = useRouter();
	const isVariantEdit = editUrl?.includes('date');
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
								>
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
						<RenderOneOf positionalConditions={[isOnSelectPage]}>
							<EditLink
								aria-label={`edit ${
									isVariantEdit
										? 'tour preference'
										: 'date and time'
								}`}
								title={`Edit ${
									isVariantEdit
										? 'tour preference'
										: 'date and time'
								}`}
								role='button'
								data-qa-marker={qaMarker && `${qaMarker}-edit`}
							>
								{strings.CMN_EDIT}
							</EditLink>
							<button
								className={cx(editButton, iconAlignment)}
								aria-label={`edit ${
									isVariantEdit
										? 'tour preference'
										: 'date and time'
								}`}
								title={`Edit ${
									isVariantEdit
										? 'tour preference'
										: 'date and time'
								}`}
								data-qa-marker={qaMarker && `${qaMarker}-edit`}
							>
								<Icon svg={Edit} width={16} />
							</button>
						</RenderOneOf>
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
	onEditButtonClick,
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
		getStage,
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

	const isExternalSeatmap = isExternalSeatmapProduct(product);
	const hasSingleVariant = !hasMultipleAvailableVariants(product);

	let slotDescription =
		time &&
		product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID) &&
		selectedTime
			? `${date} ${strings.AT} ${time}`
			: date;

	slotDescription =
		isOnSelectPage || showOldDateLayout ? slotDescription : time ?? '';

	const editStage = getStage({
		stageForDateSelect: true,
		isMobile: false,
	});

	const { selectedVariantId, selectedTourId, isExperimentalFlow } = booking;

	const slotEditUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: editStage,
		...(isExperimentalFlow && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
	});

	const lastStage = getStage({
		isMobile: false,
	});

	const lastStageUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: lastStage,
		date: selectedDate,
		time: selectedTime,
		...(isExperimentalFlow && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
	});
	const shouldTruncateDescription = !isBroadwayShow(product);

	const {
		ticketDescription,
		tourFilters,
		name: productName,
	} = getBookingCardInfo();

	let shouldShowEditLinkForTicketDescription = true;
	const ticketDescriptionWithDefault = (() => {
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

	const getTourLanguageList = () => {
		return tourFilters
			?.map((lang: string) =>
				getPropertyValueLocalisation({
					product,
					propertyValueLabel: lang,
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
						tourFilters?.length &&
						(isFilterPropertiesFlow(product) ||
							isGuidedTourFlow(product))
					}
				>
					<SelectionLayout
						description={getTourLanguageList()}
						editUrl={lastStageUrl}
						shouldShowEditLink={
							!booking.instantCheckout && !isOnRetryPage
						}
						shouldTruncateDescription={shouldTruncateDescription}
						qaMarker='itinerary-card-language'
						onClick={() =>
							trackAnalytics({
								type: 'Language',
								id: product?.id,
							})
						}
						isOnSelectPage={isOnSelectPage}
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
						isOnSelectPage={isOnSelectPage}
						description={ticketDescriptionWithDefault}
						editUrl={lastStageUrl}
						shouldShowEditLink={
							!booking.instantCheckout &&
							!isOnRetryPage &&
							shouldShowEditLinkForTicketDescription
						}
						shouldTruncateDescription={shouldTruncateDescription}
						qaMarker={
							QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.VARIANT_NAME
						}
						isEditHyperLink={isEditButtonHyperLink}
						onClick={() => {
							if (!isEditButtonHyperLink) {
								onEditButtonClick?.(0);
							}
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
						isOnSelectPage={isOnSelectPage}
						description={slotDescription}
						editUrl={slotEditUrl}
						isEditHyperLink={isEditButtonHyperLink}
						isOpenDated={isOpenDated}
						getTicketValidityForOpenDated={
							getTicketValidityForOpenDated
						}
						shouldShowEditLink={
							!checkIfGrandPrixProduct(product?.id) &&
							!isOnRetryPage
						}
						onClick={() => {
							if (!isEditButtonHyperLink) {
								onEditButtonClick?.(0);
							}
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
						!isOpenDated &&
						(validityType === VALIDITY_TYPES.UNTIL_DATE ||
							validityType ===
								VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE)
					}
				>
					<SelectionLayout
						isOnSelectPage={isOnSelectPage}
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
