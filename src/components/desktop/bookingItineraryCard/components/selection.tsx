import type { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Grid from '@headout/onix/web/ui/stroke/Grid';
import Language from '@headout/onix/web/ui/stroke/miscellaneous/AlsoKnownAs';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import TicketTime from '@headout/onix/web/ui/stroke/TicketTime';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfGrandPrixProduct,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { getSelectSlotDateTime, isBroadwayShow } from 'Utils/bookingUtils';
import { getTicketValidityByTourId } from 'Utils/checkoutMetadata';
import { getCurrentDateInTimezone } from 'Utils/dateUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import {
	getFormattedValidUntilDate,
	getPropertyValueLocalisation,
	isFilterPropertiesFlow,
	isGuidedTourFlow,
} from 'Utils/productUtils';
import { getSandboxID } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import {
	BOOKING_FLOW_STAGE,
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

export const Container = styled.div<{
	$isMobileStrip?: boolean;
	$isDesktop?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: ${({ $isMobileStrip }) => ($isMobileStrip ? '0.5rem' : '0.75rem')};
	${({ $isDesktop }) =>
		$isDesktop &&
		getRemValuesForStyling({
			'padding-left': 16,
			'padding-right': 16,
			'margin-bottom': 16,
		})}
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

const DescriptionBlock = styled(DescriptionText)`
	flex-direction: column;
	align-items: flex-start;
	gap: 0;
`;

const TextBlock = styled.div<{ $isMobileStrip?: boolean }>`
	${({ $isMobileStrip }) =>
		$isMobileStrip
			? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)};
	color: ${({ $isMobileStrip }) =>
		$isMobileStrip ? colors.GREY['66'] : colors.GREY['44']};
	display: inline;
	line-height: 20px;
	flex: 1;
`;

const TextBlockLight = styled(TextBlock)<{ $isMobileStrip?: boolean }>`
	${({ $isMobileStrip }) =>
		$isMobileStrip
			? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)};
	color: ${colors.GREY_DS.G2};
`;

const TextBlockBold = styled(TextBlock)<{ $isMobileStrip?: boolean }>`
	${({ $isMobileStrip }) =>
		$isMobileStrip
			? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const EditLink = styled.button<{ $isMobileStrip?: boolean }>`
	${({ $isMobileStrip }) =>
		$isMobileStrip
			? getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)
			: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};
	letter-spacing: ${({ $isMobileStrip }) =>
		$isMobileStrip ? '0.8px' : '0.6px'};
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

const MarginedBlock = styled.div`
	margin-top: -3px;
`;

const OpenDatedLayout = ({
	getTicketValidityForOpenDated,
	children,
	isMobileStrip,
	qaMarker,
}: {
	getTicketValidityForOpenDated?: () => string | null;
	children: ReactElement;
	isMobileStrip?: boolean;
	qaMarker?: string;
}) => {
	const descriptionText = getTicketValidityForOpenDated?.() ?? null;

	return (
		<DescriptionText data-qa-marker={qaMarker}>
			{children}
			<div>
				{descriptionText ? (
					<div>
						<TextBlock $isMobileStrip={isMobileStrip}>
							{
								strings.BOOK_NOW_GO_LATER_BANNER.DESCRIPTION
									.TRAVEL_BEFORE
							}
						</TextBlock>{' '}
						<TextBlockBold $isMobileStrip={isMobileStrip}>
							{descriptionText}
						</TextBlockBold>
					</div>
				) : (
					<TextBlock $isMobileStrip={isMobileStrip}>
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

export const SelectionLayout = ({
	description,
	children,
	editUrl,
	editRoute,
	shouldShowEditLink = true,
	isOpenDated,
	getTicketValidityForOpenDated,
	onClick,
	isMobileStrip,
	isMultiPartShow = false,
	booking,
	shouldTruncateDescription = true,
	qaMarker,
	isMobile,
	isEditHyperLink = true,
}: {
	description: string | [string[]];
	children: ReactElement;
	editUrl?: string;
	editRoute: string;
	shouldShowEditLink?: boolean;
	onClick?: () => void;
	isOpenDated?: boolean;
	getTicketValidityForOpenDated?: () => string | null;
	isMobileStrip?: boolean;
	isMultiPartShow?: boolean;
	shouldTruncateDescription?: boolean;
	booking?: any;
	qaMarker?: string;
	isMobile?: boolean;
	isEditHyperLink?: boolean;
}) => {
	const { push } = useRouter();
	const isVariantEdit = editUrl?.includes('date');
	const getTruncatedDesription = () => {
		const capitalizedDescription = capitalizeOnlyFirstLetter(description);
		if (!shouldTruncateDescription) return capitalizedDescription;
		return truncateWithEllipsis({
			text: capitalizedDescription,
			limit: isMobileStrip ? 50 : isMobile ? 60 : 76,
		});
	};

	const onClickHandler = () => {
		if (!isEditHyperLink) {
			onClick?.();
			return;
		}
		if (shouldShowEditLink && !isOpenDated) {
			onClick?.();
			push(editRoute, editUrl);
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
					isMobileStrip={isMobileStrip}
					qaMarker={qaMarker}
				>
					{children}
				</OpenDatedLayout>
			) : (
				<>
					<DescriptionText $alignStart={alignItemAtStart}>
						{children}
						{Array.isArray(description) ? (
							<MarginedBlock>
								{description.map(([name, seats]: string[]) => (
									<div key={seats}>
										<TextBlock
											$isMobileStrip={isMobileStrip}
										>
											{name}
										</TextBlock>
										<TextBlockLight
											$isMobileStrip={isMobileStrip}
										>
											{seats}
										</TextBlockLight>
									</div>
								))}
							</MarginedBlock>
						) : (
							<RenderOneOf
								positionalConditions={[
									!isMultiPartShow,
									isMultiPartShow,
								]}
							>
								<TextBlock
									$isMobileStrip={isMobileStrip}
									data-qa-marker={qaMarker}
								>
									{getTruncatedDesription()}
								</TextBlock>
								<DescriptionBlock data-qa-marker={qaMarker}>
									<TextBlock $isMobileStrip={isMobileStrip}>
										{getTruncatedDesription()}
									</TextBlock>
									<TextBlock $isMobileStrip={isMobileStrip}>
										{getShowPartTimeString(
											booking?.selectedTime,
										)}
									</TextBlock>
								</DescriptionBlock>
							</RenderOneOf>
						)}
					</DescriptionText>
					<Conditional if={shouldShowEditLink && description !== '-'}>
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
							$isMobileStrip={isMobileStrip}
						>
							{strings.CMN_EDIT}
						</EditLink>
					</Conditional>
				</>
			)}
		</Layout>
	);
};

export const Selection = ({
	seatNumbers,
	isMobileStrip = false,
	isMobile = false,
	id,
	showDefaultVariantWhenNoSelection = false,
	isEditButtonHyperLink = true,
	onEditButtonClick,
}: {
	seatNumbers?: string[];
	isMobileStrip?: boolean;
	isMobile?: boolean;
	id: string;
	showDefaultVariantWhenNoSelection?: boolean;
	isEditButtonHyperLink?: boolean;
	onEditButtonClick?: (index: number) => void;
}) => {
	const { query } = useRouter();
	const hsid = useSelector(state => getSandboxID(state));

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

	const isExternalSeatmap = isExternalSeatmapProduct(product);

	const slotDescription =
		time &&
		product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID) &&
		selectedTime
			? `${date} ${strings.AT} ${time}`
			: date;
	const editStage = getStage({
		stageForDateSelect: true,
		isMobile: isMobile || isMobileStrip,
	});

	const { selectedVariantId, selectedTourId, isExperimentalFlow } = booking;

	const slotEditRoute = getBookingFlowRoute({
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: editStage,
		...(isExperimentalFlow && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
	});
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
		isMobile: isMobile || isMobileStrip,
	});

	const lastStageRoute = getBookingFlowRoute({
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

	const { ticketDescription, tourFilters } = getBookingCardInfo();

	const ticketDescriptionWithDefault = (() => {
		if (Array.isArray(ticketDescription)) {
			return ticketDescription;
		}
		if (showDefaultVariantWhenNoSelection) {
			return ticketDescription ?? '-';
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
	const filterIconDimension = isMobileStrip ? 15 : 18;

	const getTicketValidityDescription = () =>
		strings.formatString(
			strings.VALIDITY.VALID_UNTIL,
			getFormattedValidUntilDate({
				ticketValidity,
				creationDateTime: getCurrentDateInTimezone(experienceTimeZone),
			}),
		);
	return (
		<Container
			$isMobileStrip={isMobileStrip}
			$isDesktop={!isMobile && !isMobileStrip}
		>
			<Conditional if={!booking.instantCheckout}>
				<SelectionLayout
					isMobileStrip={isMobileStrip}
					isMobile={isMobile}
					description={slotDescription}
					editRoute={slotEditRoute}
					editUrl={slotEditUrl}
					isEditHyperLink={isEditButtonHyperLink}
					isOpenDated={isOpenDated}
					getTicketValidityForOpenDated={
						getTicketValidityForOpenDated
					}
					shouldShowEditLink={!checkIfGrandPrixProduct(product?.id)}
					onClick={() => {
						if (!isEditButtonHyperLink) {
							onEditButtonClick?.(0);
						}
						trackAnalytics({ type: 'Datetime', id: product?.id });
					}}
					isMultiPartShow={
						product?.id === Number(HARRY_POTTER_CURSED_CHILD_TGID)
					}
					booking={booking}
					qaMarker={QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.DATE}
				>
					<Icon
						svg={Calendar}
						height={filterIconDimension}
						width={filterIconDimension}
						className={
							isMobileStrip
								? css({
										color: 'semantic.icon.grey.2',
								  })
								: ''
						}
					/>
				</SelectionLayout>
			</Conditional>
			<Conditional
				if={
					tourFilters?.length &&
					(isFilterPropertiesFlow(product) ||
						isGuidedTourFlow(product))
				}
			>
				<SelectionLayout
					isMobileStrip={isMobileStrip}
					description={getTourLanguageList()}
					editRoute={lastStageRoute}
					editUrl={lastStageUrl}
					shouldShowEditLink={!booking.instantCheckout}
					shouldTruncateDescription={shouldTruncateDescription}
					qaMarker='itinerary-card-language'
					onClick={() =>
						trackAnalytics({ type: 'Language', id: product?.id })
					}
				>
					<RenderOneOf
						positionalConditions={[
							isGuidedTourFlow(product),
							isFilterPropertiesFlow(product),
						]}
					>
						<Icon
							svg={Language}
							width={filterIconDimension}
							height={filterIconDimension}
							aria-label='language preference'
							className={css({
								color: isMobileStrip
									? 'semantic.text.grey.3'
									: 'semantic.text.grey.2',
							})}
						/>
						<Icon
							svg={Grid}
							width={filterIconDimension}
							height={filterIconDimension}
							aria-label='property preference'
							className={css({
								color: isMobileStrip
									? 'semantic.text.grey.3'
									: 'semantic.text.grey.2',
							})}
						/>
					</RenderOneOf>
				</SelectionLayout>
			</Conditional>
			<Conditional
				if={
					Array.isArray(ticketDescription)
						? ticketDescription.length > 0
						: !!ticketDescriptionWithDefault
				}
			>
				<SelectionLayout
					isMobileStrip={isMobileStrip}
					isMobile={isMobile}
					description={ticketDescriptionWithDefault}
					editRoute={lastStageRoute}
					editUrl={lastStageUrl}
					shouldShowEditLink={!booking.instantCheckout}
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
						width={filterIconDimension}
						svg={Ticket}
						aria-label='tour preference'
						className={css({
							color: isMobileStrip
								? 'semantic.text.grey.3'
								: 'semantic.text.grey.2',
						})}
					/>
				</SelectionLayout>
			</Conditional>
			<Conditional
				if={
					!isOpenDated &&
					!isMobileStrip &&
					(validityType === VALIDITY_TYPES.UNTIL_DATE ||
						validityType ===
							VALIDITY_TYPES.UNTIL_DAYS_FROM_PURCHASE)
				}
			>
				<SelectionLayout
					isMobile={isMobile}
					shouldTruncateDescription={false}
					description={getTicketValidityDescription()}
					shouldShowEditLink={false}
					editRoute=''
				>
					<Icon
						width={filterIconDimension}
						svg={TicketTime}
						className={css({
							color: 'semantic.text.grey.2',
						})}
					/>
				</SelectionLayout>
			</Conditional>
		</Container>
	);
};
