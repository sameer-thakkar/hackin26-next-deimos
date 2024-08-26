import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';

import Conditional from 'Components/common/conditional';
import LH4 from 'Components/common/localizedTags/localizedHeading4';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import LoadingDots from 'Assets/svg/loadingDots';
import { ChevronUpSvg } from 'Assets/svg/productPage';

import {
	getBreakupObject,
	getCurrency,
	getPricePayable,
	getPricePayableBreakup,
} from 'Utils/breakupUtils';
import { formatPrice } from 'Utils/gen';
import { getBreakup } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';

import {
	BottomBarBreakupContainer,
	BreakupLoaderWrapper,
	UpsellBottomBarStyled,
	UpsellProceedCTA,
} from './styles';

interface IUpsellBottomBar {
	bottomBarAction: () => void;
	bottomBarText: string;
	isSelectionComplete?: boolean;
	isSkippingEnabled?: boolean;
	onBreakupDrawerOpen?: () => void;
	booking?: any;
	shouldShowBreakupDrawer?: boolean;
}

const UpsellBottomBar: React.FC<React.PropsWithChildren<IUpsellBottomBar>> = ({
	bottomBarAction,
	bottomBarText,
	isSelectionComplete = false,
	isSkippingEnabled = false,
	onBreakupDrawerOpen = () => {},
	booking = null,
	shouldShowBreakupDrawer = false,
}) => {
	const setBreakupSheetOpen = () => {
		if (onBreakupDrawerOpen && isSelectionComplete) {
			onBreakupDrawerOpen();
		}
	};

	useEffect(() => {
		if (!isSelectionComplete) return;
	}, [isSelectionComplete]);

	const breakup = useSelector(getBreakup);
	const currency = getCurrency(breakup);
	const pricePayable = getPricePayable(breakup);
	const priceAsString = formatPrice(pricePayable, currency);
	const pricePayableBreakup = getPricePayableBreakup(breakup);
	const headoutDiscount = pricePayableBreakup?.find(
		(discount: { type: string; value: number }) =>
			discount.type === 'HEADOUT_DISCOUNT',
	)?.value;
	const totalPrice = Math.abs(Number(headoutDiscount)) + Number(pricePayable);
	const totalPriceAsString = formatPrice(totalPrice, currency);
	const isPriceBlockVisible =
		isSelectionComplete && totalPriceAsString && priceAsString;
	const { fetchingBreakup } = booking ?? {};

	return (
		<UpsellBottomBarStyled>
			<Conditional if={fetchingBreakup}>
				<BreakupLoaderWrapper>
					<LoadingDots
						stroke={colors.GREY.E2}
						fill={colors.GREY.E2}
						width={'8.3rem'}
						height={'4.8rem'}
					/>
				</BreakupLoaderWrapper>
			</Conditional>
			<Conditional if={isPriceBlockVisible && !fetchingBreakup}>
				<BottomBarBreakupContainer>
					<div
						onClick={() => {
							if (shouldShowBreakupDrawer) {
								setBreakupSheetOpen();
							}
						}}
					>
						<LH4 className='upsell-breakup-total-price'>
							{strings.COMBO_UPSELL.TOTAL}
							<LSpan className='upsell-break-scratch-price'>
								{totalPriceAsString}
							</LSpan>
						</LH4>
						<div className='upsell-breakup-final-price'>
							<LH4>{priceAsString}</LH4>
							{/* We are not enabling bottom drawer currently */}

							<Conditional if={shouldShowBreakupDrawer}>
								<div className='upsell-breakup-chev-cont'>
									<ChevronUpSvg stroke={colors.PURPS_DARK} />
								</div>
							</Conditional>
						</div>
					</div>
				</BottomBarBreakupContainer>
			</Conditional>

			<UpsellProceedCTA
				onClick={bottomBarAction}
				$isSkippingEnabled={Boolean(isSkippingEnabled)}
				$isSelectionComplete={
					Boolean(isPriceBlockVisible) || Boolean(fetchingBreakup)
				}
			>
				<LSpan className='upsell-cta-text'>{bottomBarText}</LSpan>
			</UpsellProceedCTA>
		</UpsellBottomBarStyled>
	);
};

export default UpsellBottomBar;
