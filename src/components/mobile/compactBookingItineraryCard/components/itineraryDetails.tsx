import type { MouseEventHandler } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import { COLORS } from '@headout/fresh-aer';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import RenderOneOf from 'Components/common/renderOneOf';
import { BillableAmount } from 'Components/desktop/bookingItineraryCard/components/billableAmount';
import { useBookingCardCheckoutContext } from 'Components/desktop/bookingItineraryCard/hooks/useBookingCardCheckoutContext';
import { TourNameWithCover } from 'Components/mobile/compactBookingItineraryCard/components/swipesheet/components/tourNameWithCover';

import { BinIcon } from 'Assets/svg/binIcon';
import { Chevron, RnplChevron } from 'Assets/svg/checkout/chevron';

import { useRnpl } from 'Hooks/reserveNowPayLater/useRnpl';
import { getABTestingVariantBySandboxId } from 'Utils/experiments/experimentUtils';
import { getImgixUrl } from 'Utils/imageUtils';
import { getBookingTgids, getProduct, getSandboxID } from 'Utils/stateUtils';
import { getQueryObjectFromUrl } from 'Utils/urlUtils';

import { BOOKING_FLOW_TYPE } from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

import { AirportTransferItinerary } from './airportTransferItinerary';
import { ComboItinerary } from './comboItinerary';
import { DiscountBlockWithShimmer } from './discountBlock';
import { ItinerarySelectionDetails } from './itinerarySelectionDetails';
import { Heading } from './style';
import { VendorDetails } from './vendorDetail';

export const ClickableArea = styled.div`
	transition: transform 300ms cubic-bezier(0.7, 0, 0.3, 1);
	border: none;
	position: relative;
	z-index: 1;

	&:active {
		transform: scale(0.98);
	}
`;

export const Layout = styled.div<{ $isCrossSell?: boolean }>`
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
`;

export const Section = styled.section`
	display: flex;
	flex-direction: column;
	gap: 6px;
	padding-bottom: 0.5rem;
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
	padding-top: 0.5rem;
	border-top: 1px dashed ${colors.GREY_DS.G6};
	${({ $addBottomSpacing }) => $addBottomSpacing && 'padding-bottom: 0.5rem'};
`;

export const PricePayableContainer = styled.div`
	display: flex;
	gap: 6px;
	align-items: center;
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

const BillableCurrency = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.TABLE_SMALL)}
	color: ${colors.GREY['88']};
	text-decoration: underline;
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
	} = props;
	const isAirportTransfersFlow =
		product?.flowType === BOOKING_FLOW_TYPE.PRIVATE_AIRPORT_TRANSFER;

	const onDeleteClickHandler: MouseEventHandler<HTMLButtonElement> = e => {
		e.stopPropagation();
		onDeleteClick?.();
	};

	return (
		<Section>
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
				<ItinerarySelectionDetails
					seatNumbers={seatNumbers}
					id={id}
					showTimeSection={showTimeSection}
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
	shouldTrackHomeCurrencyExperiment?: boolean;
	vendorIds?: string | string[];
	openVendorSwipesheet?: () => void;
	isReserveNowPayLaterDisabled?: boolean;
	isReserveNowPayLaterSelected?: boolean;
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
		shouldTrackHomeCurrencyExperiment,
		vendorIds,
		openVendorSwipesheet,
		isReserveNowPayLaterDisabled,
		isReserveNowPayLaterSelected,
	} = props;

	const { product, priceSavedAsString } = useBookingCardCheckoutContext({
		seatNumbers,
		id,
	});

	const { bookingTgids, hsid, userCurrencyCode } = useSelector(
		(state: any) => ({
			bookingTgids: getBookingTgids(state),
			hsid: getSandboxID(state),
			userCurrencyCode: state?.currencies?.locationCurrencyCode,
		}),
	);

	const { isAddOnFlow } = useBookingCardCheckoutContext({
		id,
	});

	const { pricePayableToday } = useRnpl();

	const shouldShowHomeCurrencyExperiment =
		shouldTrackHomeCurrencyExperiment &&
		getABTestingVariantBySandboxId(
			EXPERIMENT_NAMES.HOME_CURRENCY_EXPERIMENT,
			hsid,
			true,
		) === VARIANTS.TREATMENT;

	return (
		<ClickableArea
			tabIndex={0}
			onClick={() => openDetailsSwipeSheet('Top Card')}
			role='button'
		>
			<Layout $isCrossSell={isChildExperience && !isAddOnFlow}>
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
					/>
				</RenderOneOf>
				<PricePayableWrapper>
					<PricePayable
						$addBottomSpacing={
							isReserveNowPayLaterSelected &&
							!isReserveNowPayLaterDisabled
						}
					>
						<PayableAs>
							{showPriceLabel
								? strings.VOUCHER.PRICE
								: strings.CP_TOTAL_PAYABLE}
						</PayableAs>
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
					<Conditional if={shouldShowHomeCurrencyExperiment}>
						<BillableAmount userCurrency={userCurrencyCode} id={id}>
							{price => (
								<BillableCurrency>
									{strings.formatString(
										strings.USER_CURRENCY_PAYABLE,
										price,
									)}
								</BillableCurrency>
							)}
						</BillableAmount>
					</Conditional>
				</PricePayableWrapper>
				<Conditional
					if={
						isReserveNowPayLaterSelected &&
						!isReserveNowPayLaterDisabled
					}
				>
					<PricePayable>
						<PayableAs className={rnplTextColor}>
							{strings.RESERVE_NOW_PAY_LATER.PAYABLE_TODAY}
						</PayableAs>
						<PricePayableContainer>
							<PayableAs className={rnplTextColor}>
								<div>{pricePayableToday}</div>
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
			<Conditional
				if={Array.isArray(vendorIds) ? vendorIds.length > 0 : vendorIds}
			>
				<VendorDetails
					ids={
						(Array.isArray(vendorIds)
							? vendorIds
							: [vendorIds]) as string[]
					}
					openVendorSwipesheet={openVendorSwipesheet}
				/>
			</Conditional>
		</ClickableArea>
	);
};
