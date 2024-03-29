import { ReactElement } from 'react';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';
import { getShowPartTimeString } from 'Components/common/customHarryPotter';
import RenderOneOf from 'Components/common/renderOneOf';

import { Calendar, CalendarG3 } from 'Assets/svg/checkout/Calendar';
import { Destination, DestinationG3 } from 'Assets/svg/checkout/Destination';
import { Edit, EditG3 } from 'Assets/svg/checkout/Edit';

import { trackEvent } from 'Utils/analytics';
import {
	checkIfGrandPrixProduct,
	getBookingFlowRoute,
	getBookingFlowUrl,
	isExternalSeatmapProduct,
} from 'Utils/bookingFlowUtils';
import { getSelectSlotDateTime, isBroadwayShow } from 'Utils/bookingUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import { capitalizeOnlyFirstLetter } from 'Utils/stringUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';

import {
	BOOKING_FLOW_STAGE,
	HARRY_POTTER_CURSED_CHILD_TGID,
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

const Container = styled.div<{
	$isMobileStrip?: boolean;
	$isDesktop?: boolean;
}>`
	display: flex;
	flex-direction: column;
	gap: ${({ $isMobileStrip }) => ($isMobileStrip ? '0.8rem' : '1.2rem')};
	${({ $isDesktop }) =>
		$isDesktop &&
		getRemValuesForStyling({
			'padding-left': 16,
			'padding-right': 16,
			'margin-bottom': 16,
		})}
`;

const Layout = styled.div<{ $cursorPointer: boolean }>`
	display: flex;
	justify-content: space-between;
	align-items: center;
	cursor: ${({ $cursorPointer }) => $cursorPointer && 'pointer'};
`;

const DescriptionText = styled.div`
	display: flex;
	align-items: center;
	gap: 0.6rem;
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
	color: ${colors.GREY['88']};
`;

const TextBlockBold = styled(TextBlock)<{ $isMobileStrip?: boolean }>`
	${({ $isMobileStrip }) =>
		$isMobileStrip
			? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.LIST_MEDIUM)};
	font-weight: ${fonts.FONT_WEIGHT.MEDIUM};
`;

const EditLink = styled.button`
	${getRemValuesForStyling({ padding: 2 })}

	&:hover {
		border-radius: 2px;
		background-color: ${colors.GREY.F0};
	}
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
	editUrl: string;
	editRoute: string;
	shouldShowEditLink?: boolean;
	onClick: () => void;
	isOpenDated?: boolean;
	getTicketValidityForOpenDated?: () => string | null;
	isMobileStrip?: boolean;
	isMultiPartShow?: boolean;
	shouldTruncateDescription?: boolean;
	booking?: any;
	qaMarker?: string;
	isMobile: boolean;
}) => {
	const { push } = useRouter();
	const isVariantEdit = editUrl.includes('date');
	const EditSVG = isMobileStrip ? EditG3 : Edit;
	const getTruncatedDesription = () => {
		const capitalizedDescription = capitalizeOnlyFirstLetter(description);
		if (!shouldTruncateDescription) return capitalizedDescription;
		return truncateWithEllipsis({
			text: capitalizedDescription,
			limit: isMobileStrip ? 50 : isMobile ? 60 : 44,
		});
	};

	const onClickHandler = () => {
		if (shouldShowEditLink && !isOpenDated) {
			onClick();
			push(editRoute, editUrl);
		}
	};

	return (
		<Layout
			onClick={onClickHandler}
			$cursorPointer={shouldShowEditLink && !isOpenDated}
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
					<DescriptionText>
						{children}
						{Array.isArray(description) ? (
							<div>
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
							</div>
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
									? 'tour preference container'
									: 'date and time container'
							}`}
							title='Edit date'
							role='button'
							data-qa-marker={qaMarker && `${qaMarker}-edit`}
						>
							<EditSVG
								aria-label={`edit ${
									isVariantEdit
										? 'tour preference'
										: 'date and time'
								}`}
							/>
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
	const {
		booking,
		pricing,
		product,
		lang = 'en',
		selectedDate,
		selectedTime,
		isOpenDated,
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
	const slotEditRoute = getBookingFlowRoute({
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: editStage,
	});
	const slotEditUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: editStage,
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
	});
	const lastStageUrl = getBookingFlowUrl({
		id: product?.id,
		lang,
		stage: isExternalSeatmap
			? BOOKING_FLOW_STAGE.EXTERNAL_SEATMAP_SELECT
			: lastStage,
		date: selectedDate,
		time: selectedTime,
	});
	const shouldTruncateDescription = !isBroadwayShow(product);

	const { ticketDescription } = getBookingCardInfo();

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
		</Container>
	);
};
