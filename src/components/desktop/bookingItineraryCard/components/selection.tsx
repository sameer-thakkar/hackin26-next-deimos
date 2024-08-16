import { ReactElement } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import RenderOneOf from 'Components/common/renderOneOf';

import { Calendar, CalendarG3 } from 'Assets/svg/checkout/Calendar';
import { Destination, DestinationG3 } from 'Assets/svg/checkout/Destination';
import { Language } from 'Assets/svg/checkout/Language';
import { Timer } from 'Assets/svg/checkout/timer';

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
import {
	getABTestingVariant,
	getABTestingVariantBySandboxId,
} from 'Utils/experiments/experimentUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import { getFormattedValidUntilDate } from 'Utils/productUtils';
import { getSandboxID } from 'Utils/stateUtils';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import {
	BOOKING_FLOW_STAGE,
	HARRY_POTTER_CURSED_CHILD_TGID,
	VALIDITY_TYPES,
} from 'Constants/constants';
import { EXPERIMENT_NAMES } from 'Constants/experiments';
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

const Container = styled.div<{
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
					<Conditional if={shouldShowEditLink}>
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
}: {
	seatNumbers?: string[];
	isMobileStrip?: boolean;
	isMobile?: boolean;
}) => {
	const { query } = useRouter();
	const { hohoExperimentVariant } = query;

	const hsid = useSelector(state => getSandboxID(state));
	const showLanguageSelection = getABTestingVariantBySandboxId(
		EXPERIMENT_NAMES.GUIDED_TOUR_LANG_FILTERS,
		hsid,
		true,
	);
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
	} = useBookingCardCheckoutContext({ seatNumbers });
	const { date, time } = getSelectSlotDateTime(
		booking,
		pricing,
		lang as string,
	);

	const isExternalSeatmap = isExternalSeatmapProduct(product);

	const slotDescription =
		time && product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID)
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
		...((isExperimentalFlow || hohoExperimentVariant) && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
		hohoExperimentVariant,
		showCustomCheckoutCTA: query.showCustomCheckoutCTA,
	});
	const slotEditUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: editStage,
		...((isExperimentalFlow || hohoExperimentVariant) && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
		hohoExperimentVariant,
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
		...((isExperimentalFlow || hohoExperimentVariant) && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
		hohoExperimentVariant,
		showCustomCheckoutCTA: query.showCustomCheckoutCTA,
	});
	const lastStageUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: lastStage,
		date: selectedDate,
		time: selectedTime,
		...((isExperimentalFlow || hohoExperimentVariant) && {
			tourId: selectedTourId,
			variantId: selectedVariantId,
		}),
		hohoExperimentVariant,
		showCustomCheckoutCTA: query.showCustomCheckoutCTA,
	});
	const shouldTruncateDescription = !isBroadwayShow(product);

	const { ticketDescription, tourLanguage } = getBookingCardInfo();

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
					isOpenDated={isOpenDated}
					getTicketValidityForOpenDated={
						getTicketValidityForOpenDated
					}
					shouldShowEditLink={!checkIfGrandPrixProduct(product?.id)}
					onClick={() =>
						trackAnalytics({ type: 'Datetime', id: product?.id })
					}
					isMultiPartShow={
						product?.id === Number(HARRY_POTTER_CURSED_CHILD_TGID)
					}
					booking={booking}
					qaMarker={QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.DATE}
				>
					{isMobileStrip ? (
						<CalendarG3 aria-label='date and time' />
					) : (
						<Calendar aria-label='date and time' />
					)}
				</SelectionLayout>
			</Conditional>
			<Conditional
				if={
					Array.isArray(ticketDescription)
						? ticketDescription.length > 0
						: !!ticketDescription
				}
			>
				<SelectionLayout
					isMobileStrip={isMobileStrip}
					isMobile={isMobile}
					description={ticketDescription}
					editRoute={lastStageRoute}
					editUrl={lastStageUrl}
					shouldShowEditLink={!booking.instantCheckout}
					shouldTruncateDescription={shouldTruncateDescription}
					qaMarker={
						QA_MARKERS.CHECKOUT_PAGE.ITINERARY_CARD.VARIANT_NAME
					}
					onClick={() =>
						trackAnalytics({ type: 'Tour', id: product?.id })
					}
				>
					{isMobileStrip ? (
						<DestinationG3 aria-label='tour preference' />
					) : (
						<Destination aria-label='tour preference' />
					)}
				</SelectionLayout>
			</Conditional>
			<Conditional if={tourLanguage && showLanguageSelection}>
				<SelectionLayout
					isMobileStrip={isMobileStrip}
					description={strings.GUIDED_TOUR_LANGUAGES?.[tourLanguage]}
					editRoute={lastStageRoute}
					editUrl={lastStageUrl}
					shouldShowEditLink={!booking.instantCheckout}
					shouldTruncateDescription={shouldTruncateDescription}
					qaMarker='itinerary-card-language'
					onClick={() =>
						trackAnalytics({ type: 'Language', id: product?.id })
					}
				>
					<Language
						width={isMobileStrip ? 16 : 20}
						height={isMobileStrip ? 16 : 20}
						aria-label='language preference'
						stroke={isMobileStrip ? COLORS.GRAY.G4 : COLORS.GRAY.G2}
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
					<Timer />
				</SelectionLayout>
			</Conditional>
		</Container>
	);
};
