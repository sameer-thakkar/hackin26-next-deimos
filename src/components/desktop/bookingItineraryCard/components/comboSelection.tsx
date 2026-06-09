import { useMemo } from 'react';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon, Text } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import Clock from '@headout/onix/web/ui/stroke/Clock';
import Edit from '@headout/onix/web/ui/stroke/Edit';
import Ticket from '@headout/onix/web/ui/stroke/Ticket';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { DateCard, PlaceholderDateCard } from 'Components/common/dateCard';
import LinkCTA from 'Components/common/linkCTA';
import RenderOneOf from 'Components/common/renderOneOf';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import { getPricePayableBreakup } from 'Utils/bookingFlowUtils';
import {
	getComboTourTime,
	getTourSelectionState,
	shouldTriggerDateAnimation,
} from 'Utils/bookingUtils';
import { getBookingPriceBreakupList } from 'Utils/breakupUtils';
import { getDateDayAndMonth } from 'Utils/dateUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getCurrentLanguageCode } from 'Utils/stateUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';

import { ComboAdditionalFees } from './comboAdditionalFees';
import { ComboPaxDetails } from './comboPaxDetails';
import { iconAlignment } from './selection';

const trackAnalytics = ({ type, id }: { type: string; id: string }) => {
	trackEvent({
		'Tour Group ID': Number(id),
		eventName: 'Itinerary Card Edit Button Clicked',
		Type: type,
	});
};

const Layout = styled.div`
	background: linear-gradient(90deg, #f8f8f8 0%, rgba(248, 248, 248, 0) 100%);
	${getRemValuesForStyling({
		'margin-top': -20,
		'margin-bottom': 12,
	})};

	&:has([data-qa-marker*='select-it-date']) {
		margin-bottom: 0;
	}
`;

const LayoutWithoutBackground = styled.div`
	background-color: ${colors.WHITE};
`;

const MarginedLayout = styled.div<{ $shouldAddMarginTop?: boolean }>`
	${({ $shouldAddMarginTop }) =>
		getRemValuesForStyling({
			'margin-top': $shouldAddMarginTop ? 12 : 0,
		})}
`;

const DescriptionLayout = styled.div<{
	$removeBottomPadding?: boolean;
	$selectionDetail?: boolean;
	$isOnSelectPage?: boolean;
	$useSubsequentPadding?: boolean;
}>`
	${({ $useSubsequentPadding }) =>
		getRemValuesForStyling({
			'padding-top': $useSubsequentPadding ? 8 : 12,
			'padding-left': 16,
			'padding-right': 16,
			'padding-bottom': 16,
		})};

	${({ $selectionDetail }) =>
		$selectionDetail &&
		getRemValuesForStyling({
			'padding-bottom': 8,
		})};

	${({ $removeBottomPadding }) =>
		$removeBottomPadding && 'padding-bottom: 0;'};

	display: flex;
	cursor: ${({ $isOnSelectPage }) => !$isOnSelectPage && 'pointer'};
	align-items: stretch;
	gap: 0.5rem;
`;

const DescriptionColumnLayout = styled(DescriptionLayout)`
	flex-direction: column;
	padding-top: 0;
	padding-bottom: 0;
	gap: 0.75rem;
`;

const PaxLayout = styled.div`
	display: flex;
	flex-direction: column;
	gap: 0.5rem;
	width: 100%;
`;

export const TourNumber = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)}
	${getRemValuesForStyling({
		height: 20,
		width: 20,
	})}
	border-radius: 4px;
	background-color: ${colors.GREY['44']};
	display: flex;
	align-items: center;
	justify-content: center;
	color: ${colors.WHITE};
	line-height: inherit;

	& > div {
		margin-bottom: 2px;
	}
`;
const TourDescription = styled.div`
	display: flex;
	flex-direction: column;
	flex: 1;
	gap: 8px;
	margin-top: auto;
	margin-bottom: auto;
	overflow-y: hidden;
`;

const TourText = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};

	color: ${colors.GREY['44']};
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
	margin-bottom: -2px;
`;

const TourSelection = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	gap: 8px;
`;

const TourInformation = styled.div`
	display: flex;
	gap: 0.375rem;
	align-items: flex-start;
`;

const selectDate = css({
	display: 'flex',
	gap: '0.375rem',
	alignItems: 'flex-start',

	'&:hover > *': {
		color: 'core.oceanblue.900',
	},
});

const TourSelectionDate = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	line-height: 20px;
	color: ${colors.GREY['66']};
	flex: 1;
`;

const editTour = css({
	padding: '0.125rem',

	'&:hover': {
		borderRadius: '2px',
		backgroundColor: 'core.grey.200',
	},
});

const Seperator = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G7};
`;

const TourFeeSection = ({
	totalFees,
	tourFeesList,
	pricing,
	currency,
}: any) => (
	<LayoutWithoutBackground>
		<DescriptionColumnLayout>
			<Seperator />
			<ComboAdditionalFees
				totalFees={totalFees}
				tourFeesList={tourFeesList}
				currency={currency}
				pricing={pricing}
			/>
		</DescriptionColumnLayout>
	</LayoutWithoutBackground>
);

const TourSelectionDetail = ({
	tourNumber,
	tour,
	selectionState,
	onTourEdit,
	isOnSelectPage,
	isOnRetryPage,
	pricing,
	scrollToTour,
	shouldTriggerDateAnimation,
}: {
	tourNumber: number;
	tour: any;
	selectionState: any;
	onTourEdit: () => void;
	isOnSelectPage: boolean;
	isOnRetryPage?: boolean;
	pricing?: any;
	scrollToTour?: (index: number) => void;
	shouldTriggerDateAnimation: boolean;
}) => {
	const intl = useIntlAdapter();
	const lang = useAppSelector(getCurrentLanguageCode);
	const {
		name: tourName = '',
		primaryVariantName = '',
		parentProductName = '',
	} = tour ?? {};
	const productName = truncateWithEllipsis({
		text: parentProductName,
		limit: 44,
	});
	const variantName = primaryVariantName || tourName;

	const { selectedTourDate, selectedTourTime } = selectionState ?? {};
	const isFirstAvailableDateSelected =
		tour?.id &&
		pricing?.sortedInventoryDatesByTour?.[tour.id]?.[0] ===
			selectedTourDate;
	const { date, month, day } = getDateDayAndMonth(selectedTourDate ?? '');

	const time = getComboTourTime({
		tour,
		pricing,
		selectedTourDate,
		selectedTourTime,
		lang,
	});

	return (
		<DescriptionLayout
			$selectionDetail
			$isOnSelectPage={isOnSelectPage}
			onClick={() => !isOnSelectPage && onTourEdit()}
			$useSubsequentPadding={tourNumber > 1}
		>
			<RenderOneOf
				positionalConditions={[
					selectionState,
					!selectionState && isOnSelectPage,
				]}
			>
				<DateCard
					date={date}
					month={month}
					day={day}
					triggerAnimation={
						isFirstAvailableDateSelected ||
						shouldTriggerDateAnimation
					}
				/>
				<PlaceholderDateCard />
			</RenderOneOf>
			<TourDescription>
				<TourText data-qa-marker={`variant-it-title-${tourNumber}`}>
					{productName}
				</TourText>
				<TourInformation>
					<Icon
						width={16}
						svg={Ticket}
						aria-label='tour preference'
						className={iconAlignment}
					/>
					<Text
						textStyle='ui.label.medium'
						color='core.grey.800'
						className={css({
							overflow: 'hidden',
							textOverflow: 'ellipsis',
							display: '-webkit-box' as any,
							WebkitLineClamp: 2,
							['WebkitBoxOrient' as any]: 'vertical' as any,
						})}
					>
						{variantName}
					</Text>
				</TourInformation>
				<Conditional if={selectionState && time}>
					<TourSelection>
						<TourInformation>
							<Icon svg={Clock} width={16} />
							<TourSelectionDate>{time}</TourSelectionDate>
						</TourInformation>
						<Conditional if={!isOnSelectPage && !isOnRetryPage}>
							<button
								className={editTour}
								data-qa-marker={`edit-tour-${tourNumber}`}
							>
								<Icon svg={Edit} width={16} />
							</button>
						</Conditional>
					</TourSelection>
				</Conditional>
				<Conditional if={!selectionState && isOnSelectPage}>
					<div className={selectDate}>
						<Icon
							svg={Calendar}
							width={16}
							className={css({ color: 'core.oceanblue.800' })}
						/>
						<LinkCTA
							as='button'
							text={intl.t('SELECT_DATE')}
							onClick={() => scrollToTour?.(tourNumber - 1)}
							linkType='oceanblue'
							data-qa-marker={`select-it-date-${tourNumber}`}
						/>
					</div>
				</Conditional>
			</TourDescription>
		</DescriptionLayout>
	);
};

const TourSelectionAndPax = ({
	tourId,
	tourNumber,
	pricing,
	booking,
	productId,
	totalFees,
	isLastTour,
	isOnSelectPage,
	scrollToTour,
	id,
	isOnRetryPage,
	shouldTriggerDateAnimation,
	isPaymentPage,
}: {
	tourId: string;
	id: string;
	tourNumber: number;
	pricing: any;
	booking: any;
	productId: string;
	totalFees: number;
	isLastTour: boolean;
	isOnSelectPage: boolean;
	scrollToTour?: (index: number) => void;
	isOnRetryPage?: boolean;
	shouldTriggerDateAnimation: boolean;
	isPaymentPage?: boolean;
}) => {
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const { back } = useRouter();
	const removeBottomPadding = totalFees <= 0 && isLastTour;

	const onTourEdit = () => {
		back();
		trackAnalytics({
			type: 'Combo Product',
			id: productId,
		});
		return;
	};

	if (!tour) return null;

	return (
		<>
			<TourSelectionDetail
				tourNumber={tourNumber}
				tour={tour}
				selectionState={selectionState}
				onTourEdit={onTourEdit}
				isOnSelectPage={isOnSelectPage}
				isOnRetryPage={isOnRetryPage}
				pricing={pricing}
				scrollToTour={scrollToTour}
				shouldTriggerDateAnimation={shouldTriggerDateAnimation}
			/>
			<Conditional if={selectionState && !isPaymentPage}>
				<LayoutWithoutBackground>
					<DescriptionLayout
						$removeBottomPadding={removeBottomPadding}
					>
						<PaxLayout>
							<ComboPaxDetails
								id={id}
								selectionState={selectionState}
								tourId={tourId}
							/>
						</PaxLayout>
					</DescriptionLayout>
				</LayoutWithoutBackground>
			</Conditional>
		</>
	);
};

export const ComboSelection = ({
	isOnSelectPage = false,
	isOnRetryPage = false,
	scrollToTour,
	id,
	hasDiscountSection,
	isPaymentPage,
}: {
	isOnSelectPage?: boolean;
	isOnRetryPage?: boolean;
	id: string;
	scrollToTour?: (index: number) => void;
	hasDiscountSection: boolean;
	isPaymentPage?: boolean;
}) => {
	const { pricing, booking, product, breakup } =
		useBookingCardCheckoutContext({ id });

	const breakUpList = getBookingPriceBreakupList(breakup);

	const tourFeesList = getPricePayableBreakup(breakUpList, pricing) ?? [];

	const totalFees = tourFeesList?.reduce(
		(acc: any, breakupItem: any) => acc + breakupItem.extraCharges?.value,
		0,
	);

	const { tourIds } = pricing;

	const triggerDateAnimation = useMemo(
		() => shouldTriggerDateAnimation(pricing, booking, tourIds),
		[pricing, booking, tourIds],
	);

	return (
		<Layout>
			<MarginedLayout $shouldAddMarginTop={hasDiscountSection}>
				<>
					{tourIds?.map((tourId: string, idx: number) => (
						<TourSelectionAndPax
							id={id}
							key={tourId}
							tourId={tourId}
							tourNumber={idx + 1}
							pricing={pricing}
							booking={booking}
							productId={product?.id}
							totalFees={totalFees}
							isLastTour={idx === tourIds.length - 1}
							isOnSelectPage={isOnSelectPage}
							scrollToTour={scrollToTour}
							isOnRetryPage={isOnRetryPage}
							shouldTriggerDateAnimation={triggerDateAnimation}
							isPaymentPage={isPaymentPage}
						/>
					))}
					<Conditional if={totalFees > 0 && !isPaymentPage}>
						<TourFeeSection
							pricing={pricing}
							currency={product?.currency}
							totalFees={totalFees}
							tourFeesList={tourFeesList}
						/>
					</Conditional>
				</>
			</MarginedLayout>
		</Layout>
	);
};
