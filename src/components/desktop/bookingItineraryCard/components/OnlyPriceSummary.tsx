import { useSelector } from 'react-redux';

import { Box } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import DiscountTag from 'Components/common/discountTag';
import Price from 'Components/common/price';
import CheckoutBookButton from 'Components/desktop/checkoutBookButton';

import { useDvtPicker } from 'Hooks/useDvtPicker';
import { getProduct, getSelectedVariantId } from 'Utils/stateUtils';

import type { TPaymentMethod } from 'Constants/constants';
import { strings } from 'Constants/strings';

import { useGetPriceAndDiscount } from '../hooks/useGetPriceAndDiscount';

interface OnlyPriceSummaryProps {
	shouldRedirectToRetryPage?: boolean;
	onBookNowClick: () => void;
	bookButtonText: string;
	paymentMethod?: TPaymentMethod;
	isOnSelectPage?: boolean;
	clickToActionLoadingState?: boolean;
	validateBookingRequest?: () => { isValid: boolean; error: any } | undefined;
	getBookingRequest?: () => any;
	paypalOnClick?: (
		position: string,
		applePaySession?: any,
	) => Promise<unknown> | undefined;
	onPaymentCapture?: () => void;
	lang?: string;
	isDeactivated?: boolean;
	productID: string;
	maxPaxException?: string | null;
	resetBookingResponseOnError?: boolean;
}

export const OnlyPriceSummary = ({
	onBookNowClick,
	bookButtonText,
	paymentMethod,
	isOnSelectPage,
	clickToActionLoadingState,
	validateBookingRequest,
	getBookingRequest,
	paypalOnClick,
	onPaymentCapture,
	lang,
	isDeactivated,
	productID,
	maxPaxException,
	shouldRedirectToRetryPage,
	resetBookingResponseOnError,
}: OnlyPriceSummaryProps) => {
	const { product, selectedVariantId } = useSelector(state => ({
		product: getProduct(state, productID),
		selectedVariantId: getSelectedVariantId(state, productID),
	}));

	const getPriceAndDiscount = useGetPriceAndDiscount({ productID });

	const { variants = [] } = product ?? {};

	const { variantList: sortedVariantList } = useDvtPicker();

	const selectedVariant =
		variants?.find(
			(variant: any) => variant.variantId === selectedVariantId,
		) ??
		variants?.find(
			(variant: any) => variant.id === sortedVariantList?.[0]?.variantId,
		) ??
		{};

	const selectedVariantInventory = sortedVariantList?.find(
		(variant: any) => variant.variantId === selectedVariantId,
	)?.inventory;

	const { listingPrice: productListingPrice } = selectedVariant;

	const {
		currencyCode,
		originalPrice,
		finalPrice,
		hasScratchPrice,
		bestDiscount,
	} = getPriceAndDiscount({
		selectedVariantInventory,
		productListingPrice,
	});

	return (
		<Box
			className={css({
				marginX: 'space.20',
				paddingY: 'space.16',
				...(finalPrice
					? {
							borderTop: '1px dashed',
							borderColor: 'semantic.dividers.dark',
					  }
					: { paddingTop: 0 }),
			})}
		>
			{hasScratchPrice && (
				<Box
					as='p'
					className={`block ${css({
						color: 'semantic.text.grey.3',
						textStyle: 'ui.label.strike.medium',
					})}`}
				>
					<Price
						className='"block'
						currencyCode={currencyCode}
						amount={originalPrice}
					/>
				</Box>
			)}

			<Box
				className={css({
					display: 'flex',
					alignItems: 'center',
					'& p.discount-text': {
						textStyle: 'ui.label.small !important',
						fontWeight: 'font.weight.500 !important',
						transform: 'translateY(-0.8px) !important',
					},
				})}
			>
				<Box
					as='p'
					className={`block ${css({
						textStyle: 'heading.large',
						color: 'semantic.text.grey.2',
					})}`}
				>
					<Price
						className='block'
						currencyCode={currencyCode}
						amount={finalPrice}
					/>
				</Box>
				<Conditional if={hasScratchPrice}>
					<div
						className={css({
							transform: 'translate(6px, 2px)',
						})}
					>
						<DiscountTag
							discount={strings.formatString(
								strings?.HOHO.OFF_PERCENT,
								Number(bestDiscount),
							)}
						/>
					</div>
				</Conditional>
			</Box>
			<Box
				className={css({
					display: 'flex',
					justifyContent: 'space-between',
					marginTop: finalPrice ? 'space.16' : 0,
					marginBottom: 'space.4',
				})}
			>
				<CheckoutBookButton
					lang={lang}
					onBookNowClick={onBookNowClick}
					bookButtonText={bookButtonText}
					showLock={!isOnSelectPage}
					paymentMethod={paymentMethod}
					deactivated={!isOnSelectPage && isDeactivated}
					clickToActionLoadingState={clickToActionLoadingState}
					validateBookingRequest={validateBookingRequest}
					getBookingRequest={getBookingRequest}
					paypalOnClick={paypalOnClick}
					onPaymentCapture={onPaymentCapture}
					maxPaxException={maxPaxException}
					shouldRedirectToRetryPage={shouldRedirectToRetryPage}
					resetBookingResponseOnError={resetBookingResponseOnError}
				/>
			</Box>
		</Box>
	);
};
