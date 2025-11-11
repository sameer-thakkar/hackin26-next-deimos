import type { MouseEventHandler } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { Box } from '@headout/eevee';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import { CurrencyChangeInfo } from 'Components/common/currencyChangeInfo';
import RenderOneOf from 'Components/common/renderOneOf';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { TourNameWithCover } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/components/tourNameWithCover';

import { BinIcon } from 'Assets/svg/binIcon';
import { Chevron, RnplChevron } from 'Assets/svg/checkout/chevron';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { getImgixUrl } from 'Utils/imageUtils';
import { getBookingTgids, getProduct } from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import {
	BOOKING_FLOW_TYPE,
	HARRY_POTTER_CURSED_CHILD_TGID,
} from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { AirportTransferItinerary } from './airportTransferItinerary';
import { ComboItinerary } from './comboItinerary';
import { DiscountBlockWithShimmer } from './discountBlock';
import { ItinerarySelectionDetailsWithCard } from './itinerarySelectionDetailsWithCard';
import { Heading } from './style';

export const ClickableArea = styled.div`
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	border: none;
	position: relative;
	z-index: 1;

	&:active {
		transform: scale(0.98);
	}
`;

export const Layout = styled.div<{
	$isCrossSell?: boolean;
	$isRetryPage?: boolean;
}>`
	background-color: ${colors.WHITE};
	border: ${({ $isCrossSell }) =>
		$isCrossSell ? `1px solid ${COLORS.GRAY.G6}` : 'none'};
	width: 100%;
	padding: 0.75rem;
	border-radius: 12px;
	display: flex;
	flex-direction: column;
	position: relative;
	z-index: 2;

	${({ $isRetryPage }) =>
		$isRetryPage &&
		`box-shadow: 0px 1px 6px 1px rgba(17, 17, 17, 0.04), 0px 1px 4px 0px rgba(17, 17, 17, 0.02);
	     border: 1px solid rgba(240, 240, 240, 1);`}
`;

export const Section = styled.section<{ $showOldDateLayout?: boolean }>`
	display: flex;
	flex-direction: column;
	gap: ${({ $showOldDateLayout }) => ($showOldDateLayout ? '6px' : '8px')};
	padding-bottom: 0.75rem;
`;

const MultipleTGIDItinerarySection = styled.section`
	display: flex;
	flex-direction: column;
	gap: 12px;
	padding-bottom: 0.75rem;

	.experience-count {
		font-family: ${fonts.HALYARD.DISPLAY};
		font-size: 11px;
		font-weight: 400;
		line-height: 20px;
		letter-spacing: 0.6px;
		text-transform: uppercase;
		color: ${colors.GREY_DS.G3};
	}

	.product-list {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;

		div {
			display: inline-grid;
			grid-template-columns: 29px auto;
			gap: 0.375rem;
			align-items: center;

			img {
				width: 29px;
				height: 21px;
				border-radius: 4px;
			}

			.product-name {
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)}
				color: ${COLORS.GRAY.G2};
				white-space: nowrap;
				overflow: hidden;
				text-overflow: ellipsis;
				line-height: 20px;
			}
		}
	}

	.extra-count {
		font-family: ${fonts.HALYARD.TEXT};
		font-size: 14px;
		font-weight: 300;
		line-height: 16px;
		text-decoration: underline;
	}
`;

export const HeadingContainer = styled.div`
	display: flex;

	.delete-icon {
		display: flex;
		justify-content: center;
		align-items: center;
		min-width: 1.75rem;
		height: 1.75rem;
		border-radius: 0.25rem;
		margin-left: 0.75rem;
		background-color: ${COLORS.WARNING_RED.EXTRA};

		&:active,
		&:hover {
			background-color: ${COLORS.WARNING_RED.LIGHT_TONE_3};
			transform: scale(0.98);
		}
	}
`;

const PricePayableWrapper = styled.div`
	display: flex;
	flex-direction: column;
	gap: 6px;
`;

export const PricePayable = styled.div<{
	$addBottomSpacing?: boolean;
}>`
	display: flex;
	justify-content: space-between;
	border-top: 1px solid ${colors.GREY_DS.G6};
	margin: 0 -0.75rem;
	padding: 0.75rem 0.75rem 0;

	${({ $addBottomSpacing }) => $addBottomSpacing && 'padding-bottom: 0.5rem'};
`;

export const PricePayableContainer = styled.div`
	display: flex;
	gap: 6px;
	align-items: center;
	align-self: flex-start;
`;

const PayableAs = styled.div`
	display: flex;
	${getFontDetailsByLabel(TYPE_LABELS.HEADING_XS)}
	color: ${colors.GREY_DS.G2};
`;

const ScratchPrice = styled.span`
	text-decoration: line-through;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	color: ${colors.GREY_DS.G3};
`;

const rnplTextColor = css({
	color: 'rgba(2, 129, 156, 1) !important',
});

interface IItinerary {
	allowTitleOverflowTillLine?: number;
	id: string;
	imageUrl?: string;
	onDeleteClick?: () => void;
	product: any;
	seatNumbers?: string[];
	showDeleteIcon?: boolean;
	showTimeSection: boolean;
	tourName: string;
	isPaymentPage?: boolean;
}

const Itinerary = (props: IItinerary) => {
	const {
		allowTitleOverflowTillLine,
		id,
		imageUrl,
		onDeleteClick,
		product,
		seatNumbers,
		showDeleteIcon,
		showTimeSection,
		tourName,
		isPaymentPage,
	} = props;
	const isAirportTransfersFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;
	const { isOpenDated } = useBookingCardCheckoutContext({
		seatNumbers,
		id,
	});

	const onDeleteClickHandler: MouseEventHandler<HTMLButtonElement> = e => {
		e.stopPropagation();
		onDeleteClick?.();
	};

	const showOldDateLayout =
		isOpenDated ||
		(product?.flowType === BOOKING_FLOW_TYPE.SEATMAP &&
			product?.id !== Number(HARRY_POTTER_CURSED_CHILD_TGID));

	return (
		<Section $showOldDateLayout={showOldDateLayout}>
			<HeadingContainer>
				<RenderOneOf
					positionalConditions={[Boolean(imageUrl), !imageUrl]}
				>
					<TourNameWithCover
						tourName={tourName}
						imageUrl={imageUrl ?? ''}
						allowTitleOverflowTillLine={allowTitleOverflowTillLine}
					/>
					<Heading data-qa-marker='it-product-name'>
						{tourName}
					</Heading>
				</RenderOneOf>
				<Conditional if={showDeleteIcon}>
					<button
						className='delete-icon'
						onClick={onDeleteClickHandler}
					>
						<BinIcon />
					</button>
				</Conditional>
			</HeadingContainer>
			<RenderOneOf positionalConditions={[isAirportTransfersFlow, true]}>
				<AirportTransferItinerary />
				<ItinerarySelectionDetailsWithCard
					seatNumbers={seatNumbers}
					id={id}
					showTimeSection={showTimeSection}
					showOldDateLayout={showOldDateLayout}
					isPaymentPage={isPaymentPage}
				/>
			</RenderOneOf>
		</Section>
	);
};

interface IMultipleTGIDItinerary {
	baseTgid: string;
}

const MultipleTGIDItinerary = ({ baseTgid }: IMultipleTGIDItinerary) => {
	const { products, bookingTgids } = useSelector(state => {
		const bookingTgids = [
			baseTgid,
			...getBookingTgids(state).filter(tgid => tgid != baseTgid),
		];
		return {
			bookingTgids,
			products: bookingTgids.map(tgid => getProduct(state, tgid)),
		};
	});

	const router = useRouter();
	const { isAddOnFlow } = getQueryObjectFromUrl(router.asPath) as Record<
		string,
		string
	>;

	const titleString = isAddOnFlow
		? strings.RECOMMENDATIONS_PAGE.ORDER_SUMMARY
		: strings.formatString(
				strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCES,
				bookingTgids.length,
		  );

	return (
		<MultipleTGIDItinerarySection>
			<div className='experience-count'>{titleString}</div>
			<div className='product-list'>
				{products?.slice(0, 3)?.map((product, idx) => {
					const imageUrl =
						product &&
						product?.imageUploads &&
						product?.imageUploads?.[0]
							? product?.imageUploads?.[0]?.url
							: null;
					const imageImgixUrl =
						getImgixUrl({
							url: imageUrl,
							height: 105,
							quality: 125,
						}) ?? '';

					return (
						<div key={`${product.name}-${idx}`}>
							<Image
								src={imageImgixUrl}
								fit='cover'
								alt='Tour cover Image'
							/>
							<span className='product-name'>{product.name}</span>
						</div>
					);
				})}
			</div>
			<Conditional if={bookingTgids?.length > 3}>
				<div className='extra-count'>
					{strings.formatString(
						strings.PLUS_MORE,
						bookingTgids.length - 3,
					)}
				</div>
			</Conditional>
		</MultipleTGIDItinerarySection>
	);
};

interface IItineraryDetails {
	id: string;
	tourName: string;
	imageUrl?: string;
	seatNumbers?: string[];
	isCombo: boolean;
	priceAsString: string | null;
	isSwipeSheetOpen: boolean;
	showDeleteIcon?: boolean;
	showClubbedItinerary?: boolean;
	allowTitleOverflowTillLine?: number;
	openDetailsSwipeSheet: (position: string) => void;
	onDeleteClick?: () => void;
	showDiscountStrip?: boolean;
	showPriceLabel?: boolean;
	showTimeSection?: boolean;
	isChildExperience?: boolean;
	discountedPriceAsString?: string;
	discountAmountAsString?: string;
	isReserveNowPayLaterDisabled?: boolean;
	isReserveNowPayLaterSelected?: boolean;
	isRetryPage?: boolean;
	isPaymentPage?: boolean;
}

export const ItineraryDetails = (props: IItineraryDetails) => {
	const {
		id,
		tourName,
		seatNumbers,
		isCombo,
		priceAsString,
		openDetailsSwipeSheet,
		isSwipeSheetOpen,
		imageUrl,
		showDeleteIcon,
		onDeleteClick,
		allowTitleOverflowTillLine,
		showClubbedItinerary,
		showDiscountStrip = true,
		showPriceLabel = false,
		showTimeSection = true,
		isChildExperience = false,
		discountedPriceAsString,
		discountAmountAsString,
		isReserveNowPayLaterDisabled,
		isReserveNowPayLaterSelected,
		isRetryPage,
		isPaymentPage,
	} = props;

	const { product, priceSavedAsString } = useBookingCardCheckoutContext({
		seatNumbers,
		id,
	});

	const { bookingTgids } = useSelector((state: any) => ({
		bookingTgids: getBookingTgids(state),
	}));

	const { isAddOnFlow } = useBookingCardCheckoutContext({
		id,
	});

	const { pricePayableToday } = useRnpl();

	return (
		<ClickableArea
			tabIndex={0}
			onClick={() => openDetailsSwipeSheet('Top Card')}
			role='button'
		>
			<Layout
				$isCrossSell={isChildExperience && !isAddOnFlow}
				$isRetryPage={isRetryPage}
			>
				<RenderOneOf
					positionalConditions={[
						isCombo,
						Boolean(
							showClubbedItinerary && bookingTgids.length > 1,
						),
						true,
					]}
				>
					<ComboItinerary tourName={tourName} id={id} />
					<MultipleTGIDItinerary baseTgid={id} />
					<Itinerary
						allowTitleOverflowTillLine={allowTitleOverflowTillLine}
						id={id}
						imageUrl={imageUrl}
						onDeleteClick={onDeleteClick}
						product={product}
						seatNumbers={seatNumbers}
						showDeleteIcon={showDeleteIcon}
						showTimeSection={showTimeSection}
						tourName={tourName}
						isPaymentPage={isPaymentPage}
					/>
				</RenderOneOf>
				<PricePayableWrapper>
					<PricePayable
						$addBottomSpacing={
							isReserveNowPayLaterSelected &&
							!isReserveNowPayLaterDisabled &&
							!isPaymentPage
						}
					>
						<Box>
							<PayableAs>
								{showPriceLabel
									? strings.VOUCHER.PRICE
									: strings.CP_TOTAL_PAYABLE}
							</PayableAs>
							<CurrencyChangeInfo
								id={id}
								infoIconProps={{
									shouldShowInfoIcon: true,
									infoIconStyles: css.raw({
										width: '0.75rem',
										height: '0.75rem',
									}),
								}}
							/>
						</Box>
						<PricePayableContainer>
							<Conditional if={isChildExperience && !isAddOnFlow}>
								<ScratchPrice>{priceAsString}</ScratchPrice>
							</Conditional>

							<PayableAs>
								<div data-qa-marker='it-total-payable-price'>
									{isChildExperience && !isAddOnFlow
										? discountedPriceAsString
										: priceAsString}
								</div>
								<Chevron
									className='price-chevron'
									style={{
										transform: isSwipeSheetOpen
											? 'rotate(180deg)'
											: 'revert',
										transition: 'all 300ms ease-in-out',
									}}
								/>
							</PayableAs>
						</PricePayableContainer>
					</PricePayable>
				</PricePayableWrapper>
				<Conditional
					if={
						isReserveNowPayLaterSelected &&
						!isReserveNowPayLaterDisabled
					}
				>
					<PricePayable>
						<PayableAs
							data-qa-marker='rnpl-checkout-payable-today'
							className={rnplTextColor}
						>
							{strings.RESERVE_NOW_PAY_LATER.PAYABLE_TODAY}
						</PayableAs>
						<PricePayableContainer>
							<PayableAs className={rnplTextColor}>
								<div data-qa-marker='rnpl-checkout-payable-today-price'>
									{pricePayableToday}
								</div>
								<RnplChevron
									className='price-chevron'
									style={{
										transform: isSwipeSheetOpen
											? 'rotate(180deg)'
											: 'revert',
										transition: 'all 300ms ease-in-out',
									}}
								/>
							</PayableAs>
						</PricePayableContainer>
					</PricePayable>
				</Conditional>
			</Layout>

			<Conditional if={!!priceSavedAsString && showDiscountStrip}>
				<DiscountBlockWithShimmer
					priceSavedAsString={priceSavedAsString}
					isRetryPage={isRetryPage}
				/>
			</Conditional>

			<Conditional if={isChildExperience && !isAddOnFlow}>
				<DiscountBlockWithShimmer
					priceSavedAsString={discountAmountAsString as string}
					contentOverride={strings.formatString(
						strings.CROSS_SELL_DISCOUNT.SUFFIX,
						10,
					)}
					isLight={true}
				/>
			</Conditional>
		</ClickableArea>
	);
};
