import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Icon } from '@headout/eevee';
import Calendar from '@headout/onix/web/ui/stroke/Calendar';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import LinkCTA from 'Components/common/linkCTA';
import RenderOneOf from 'Components/common/renderOneOf';

import { trackEvent } from 'Utils/analytics';
import {
	getBookingFlowRoutes,
	getPricePayableBreakup,
	getTourSlotDetails,
} from 'Utils/bookingFlowUtils';
import { getTourSelectionState } from 'Utils/bookingUtils';
import { getBookingPriceBreakupList } from 'Utils/breakupUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import { getTour } from 'Utils/pricingUtils';
import { getRemValuesForStyling } from 'Utils/stylingUtils';
import { getPrefixedTourName } from 'Utils/tourUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { BOOKING_FLOW_STAGE, QUERY_PARAM } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { useBookingCardCheckoutContext } from '../hooks/useBookingCardCheckoutContext';

import { ComboAdditionalFees } from './comboAdditionalFees';
import { ComboPaxDetails } from './comboPaxDetails';

const trackAnalytics = ({ type, id }: { type: string; id: string }) => {
	trackEvent({
		'Tour Group ID': Number(id),
		eventName: 'Itinerary Card Edit Button Clicked',
		Type: type,
	});
};

const Layout = styled.div<{ $isMobile: boolean }>`
	background: linear-gradient(90deg, #f8f8f8 0%, rgba(248, 248, 248, 0) 100%);
	${({ $isMobile }) =>
		$isMobile
			? getRemValuesForStyling({
					'margin-top': -16,
					'margin-bottom': 16,
			  })
			: getRemValuesForStyling({
					'margin-top': -20,
					'margin-bottom': 12,
			  })}
	border-top-left-radius: ${({ $isMobile }) => $isMobile && '12px'};
	border-top-right-radius: ${({ $isMobile }) => $isMobile && '12px'};
`;

const LayoutWithoutBackground = styled.div`
	background-color: ${colors.WHITE};
`;

const MarginedLayout = styled.div<{ $isMobile: boolean }>`
	${({ $isMobile }) =>
		getRemValuesForStyling({
			'margin-top': $isMobile ? 0 : 12,
		})}
`;

const DescriptionLayout = styled.div<{
	$removeBottomPadding?: boolean;
	$isMobile?: boolean;
	$selectionDetail?: boolean;
	$isOnSelectPage?: boolean;
}>`
	${({ $isMobile }) =>
		getRemValuesForStyling({
			'padding-top': $isMobile ? 16 : 12,
			'padding-left': $isMobile ? 12 : 16,
			'padding-right': $isMobile ? 12 : 16,
			'padding-bottom': 16,
		})}

	${({ $selectionDetail, $isMobile }) =>
		$selectionDetail &&
		$isMobile &&
		getRemValuesForStyling({
			'padding-bottom': 8,
		})};

	${({ $selectionDetail, $isMobile }) =>
		$selectionDetail &&
		!$isMobile &&
		getRemValuesForStyling({
			'padding-bottom': 12,
		})};

	${({ $removeBottomPadding }) =>
		$removeBottomPadding && 'padding-bottom: 0;'};

	display: flex;
	cursor: ${({ $isOnSelectPage }) => !$isOnSelectPage && 'pointer'};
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
const TourDescription = styled.div<{ $isMobile?: boolean }>`
	display: flex;
	flex-direction: column;
	flex: 1;
	gap: ${({ $isMobile }) => ($isMobile ? '5px' : '6px')};
`;

const TourText = styled.div<{ $isMobile?: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};

	color: ${colors.GREY['44']};
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
	width: 100%;
`;

const SelectDateLabel = styled.button`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	text-decoration: underline;
	color: ${colors.TEXT_BEACH};
`;

const TourSelection = styled.div`
	display: flex;
	justify-content: space-between;
	align-items: flex-start;
	gap: 8px;
`;

const TourDate = styled.div`
	display: flex;
	gap: 0.375rem;
	align-items: flex-start;
`;

const TourSelectionDate = styled.div<{ $isMobile?: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)
			: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	line-height: ${({ $isMobile }) => ($isMobile ? '16px' : '20px')};
	color: ${colors.GREY['66']};
	flex: 1;
`;

const EditTour = styled.button<{ $isMobile?: boolean }>`
	${({ $isMobile }) =>
		$isMobile
			? getFontDetailsByLabel(TYPE_LABELS.MISC_BOOSTER)
			: getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_SMALL)};

	margin-top: ${({ $isMobile }) => ($isMobile ? '3px' : '2px')};
	letter-spacing: 0.6px;
	text-transform: uppercase;
	color: ${colors.BEACH};
	margin-top: 3px;
`;

const Seperator = styled.div`
	border-top: 1px dashed ${colors.GREY_DS.G7};
`;

const TourFeeSection = ({
	totalFees,
	tourFeesList,
	pricing,
	currency,
	isMobile,
}: any) => (
	<LayoutWithoutBackground>
		<DescriptionColumnLayout $isMobile={isMobile}>
			<Conditional if={!isMobile}>
				<Seperator />
			</Conditional>
			<ComboAdditionalFees
				totalFees={totalFees}
				tourFeesList={tourFeesList}
				currency={currency}
				pricing={pricing}
				isMobile={isMobile}
			/>
		</DescriptionColumnLayout>
	</LayoutWithoutBackground>
);

const TourSelectionDetail = ({
	tourNumber,
	tour,
	selectionState,
	onTourEdit,
	isMobile,
	isOnSelectPage,
	isOnRetryPage,
}: {
	tourNumber: number;
	tour: any;
	selectionState: any;
	onTourEdit: () => void;
	isMobile?: boolean;
	isOnSelectPage: boolean;
	isOnRetryPage?: boolean;
}) => {
	const tourName = truncateWithEllipsis({
		text: getPrefixedTourName(tour),
		limit: isMobile ? 50 : 44,
	});

	const tourSelectionDate = getTourSlotDetails(selectionState);

	return (
		<DescriptionLayout
			$isMobile={isMobile}
			$selectionDetail
			$isOnSelectPage={isOnSelectPage}
			onClick={() => !isOnSelectPage && onTourEdit()}
		>
			<TourNumber data-qa-marker={`variant-it-number-${tourNumber}`}>
				<div>{tourNumber}</div>
			</TourNumber>
			<TourDescription $isMobile={isMobile}>
				<TourText
					$isMobile={isMobile}
					data-qa-marker={`variant-it-title-${tourNumber}`}
				>
					{tourName}
				</TourText>
				<Conditional if={tourSelectionDate}>
					<TourSelection>
						<TourDate>
							{isMobile ? (
								<Icon
									svg={Calendar}
									height={15}
									width={15}
									className={css({
										color: 'semantic.icon.grey.2',
									})}
								/>
							) : (
								<Icon
									svg={Calendar}
									height={18}
									width={18}
									className={css({
										color: 'semantic.icon.grey.2',
									})}
								/>
							)}
							<TourSelectionDate $isMobile={isMobile}>
								{tourSelectionDate}
							</TourSelectionDate>
						</TourDate>
						<Conditional if={!isOnSelectPage && !isOnRetryPage}>
							<EditTour $isMobile={isMobile}>
								{strings.CMN_EDIT}
							</EditTour>
						</Conditional>
					</TourSelection>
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
	isMobile,
	totalFees,
	isLastTour,
	isOnSelectPage,
	scrollToTour,
	id,
	isOnRetryPage,
}: {
	tourId: string;
	id: string;
	tourNumber: number;
	pricing: any;
	booking: any;
	productId: string;
	isMobile?: boolean;
	totalFees: number;
	isLastTour: boolean;
	isOnSelectPage: boolean;
	scrollToTour?: (index: number) => void;
	isOnRetryPage?: boolean;
}) => {
	const tour = getTour(pricing, tourId);
	const selectionState = getTourSelectionState(booking, tourId);
	const { push, asPath, back } = useRouter();
	const removeBottomPadding = totalFees <= 0 && isLastTour;

	const onTourEdit = () => {
		if (!isMobile) {
			back();
			trackAnalytics({
				type: 'Combo Product',
				id: productId,
			});
			return;
		}

		const query = getQueryObjectFromUrl(window?.location.href || asPath);
		const modifiedQuery = {
			...query,
			[QUERY_PARAM.EDIT_VARIANT_ID]: tourId,
			navigateToStep: isMobile ? tourNumber : tourNumber - 1,
		};

		const { calculatedRoute, calculatedPagesRoute } = getBookingFlowRoutes({
			id: productId,
			query: modifiedQuery,
			stage: BOOKING_FLOW_STAGE.SELECT,
		} as any);

		push(calculatedPagesRoute, calculatedRoute);
		trackAnalytics({
			type: 'Combo Product',
			id: productId,
		});
	};

	if (!tour) return null;

	return (
		<>
			<TourSelectionDetail
				tourNumber={tourNumber}
				tour={tour}
				selectionState={selectionState}
				onTourEdit={onTourEdit}
				isMobile={isMobile}
				isOnSelectPage={isOnSelectPage}
				isOnRetryPage={isOnRetryPage}
			/>
			<LayoutWithoutBackground>
				<DescriptionLayout
					$removeBottomPadding={removeBottomPadding}
					$isMobile={isMobile}
				>
					<RenderOneOf
						positionalConditions={[
							selectionState,
							!selectionState && isOnSelectPage,
						]}
					>
						<PaxLayout>
							<ComboPaxDetails
								id={id}
								selectionState={selectionState}
								tourId={tourId}
								isMobile={isMobile}
							/>
						</PaxLayout>
						<LinkCTA
							as='button'
							text={strings.SELECT_DATE}
							onClick={() => scrollToTour?.(tourNumber - 1)}
							linkType='oceanblue'
							data-qa-marker={`select-it-date-${tourNumber}`}
						/>
					</RenderOneOf>
				</DescriptionLayout>
			</LayoutWithoutBackground>
		</>
	);
};

export const ComboSelection = ({
	isMobile = false,
	isOnSelectPage = false,
	isOnRetryPage = false,
	scrollToTour,
	id,
}: {
	isMobile?: boolean;
	isOnSelectPage?: boolean;
	isOnRetryPage?: boolean;
	id: string;
	scrollToTour?: (index: number) => void;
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

	return (
		<Layout $isMobile={isMobile}>
			<MarginedLayout $isMobile={isMobile}>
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
							isMobile={isMobile}
							totalFees={totalFees}
							isLastTour={idx === tourIds.length - 1}
							isOnSelectPage={isOnSelectPage}
							scrollToTour={scrollToTour}
							isOnRetryPage={isOnRetryPage}
						/>
					))}
					<Conditional if={totalFees > 0}>
						<TourFeeSection
							pricing={pricing}
							currency={product?.currency}
							totalFees={totalFees}
							tourFeesList={tourFeesList}
							isMobile={isMobile}
						/>
					</Conditional>
				</>
			</MarginedLayout>
		</Layout>
	);
};
