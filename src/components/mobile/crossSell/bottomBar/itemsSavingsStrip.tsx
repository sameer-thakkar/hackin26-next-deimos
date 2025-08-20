import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import type { AnimationItem } from 'lottie-web';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import { strings } from '@headout/aqua';

import { DiscountIcon } from 'Assets/svg/recommendations';

import useDidUpdateEffect from 'Hooks/useDidUpdateEffect';
import {
	getCartCheckoutDiscount,
	getCurrency,
	getDiscount,
} from 'Utils/breakupUtils';
import { getCartDiscount } from 'Utils/cartUtils';
import { formatPrice } from 'Utils/gen';
import { getProductImage } from 'Utils/productUtils';
import { getBookingTgids, getBreakup, getProduct } from 'Utils/stateUtils';

import { CONFETTI_LOTTIE } from 'Constants/constants';

import colors from 'Static/typography/colors';

import {
	LottieContainer,
	OverflowWrapper,
	ProductListAndSavingsWrapper,
	UnlockDiscountBanner,
} from './styles';

type TSlides = 'unlock-discount' | 'product-saving-list';

const ItemsAddedStripWrapper = styled.div<{
	$shouldShowSavingsStrip?: boolean;
}>`
	position: fixed;
	height: 36px;
	width: 100vw;
	left: 0;
	bottom: 72px;
	z-index: 999;
	pointer-events: none;
	transform: ${({ $shouldShowSavingsStrip }) =>
		$shouldShowSavingsStrip ? 'translateY(0)' : 'translateY(100%)'};
	border-bottom: 1px solid ${colors.GREY_DS.G6};
	transition: transform 300ms ease-in-out;
`;

// TODO: Add a border to the top of the component

const ProductListAndSavingsBanner = ({
	currSlide,
	bookingTgids,
	onTransitionEnd,
}: {
	currSlide: TSlides;
	bookingTgids: string[];
	onTransitionEnd: () => void;
}) => {
	const { state, breakup } = useSelector(state => ({
		state,
		breakup: getBreakup(state),
	}));
	const imageUrls = useMemo(
		() =>
			bookingTgids
				.slice(0, 3)
				.map(tgid =>
					getProductImage({ product: getProduct(state, tgid) }),
				),
		[bookingTgids],
	);
	const cartDiscount = getCartCheckoutDiscount(breakup) ?? 0;
	const promoDiscount = getDiscount(breakup) ?? 0;
	const savedAmt = formatPrice(
		cartDiscount + promoDiscount,
		getCurrency(breakup),
	);
	return (
		<ProductListAndSavingsWrapper
			$currSlide={currSlide}
			onTransitionEnd={onTransitionEnd}
		>
			<div className='experiences-summary'>
				<div className='images'>
					{imageUrls.map((imgUrl, idx) => (
						<Image
							key={imgUrl}
							src={imgUrl}
							alt={`Product ${idx}`}
						/>
					))}
				</div>
				<div className='count'>
					{strings.formatString(
						strings.CATEGORY_PAGE.NUMBERS_OF_EXPERIENCES,
						bookingTgids.length,
					)}
				</div>
			</div>
			<div className='saved-amt'>
				<DiscountIcon />
				{strings.formatString(
					strings.WISHLIST_BTN_SAVED.toLowerCase(),
					savedAmt ?? '',
				)}
			</div>
		</ProductListAndSavingsWrapper>
	);
};

const ItemsSavingsStrip = ({
	isSwipeSheetOpen,
	shouldShowSavingsStrip,
}: {
	isSwipeSheetOpen?: boolean;
	shouldShowSavingsStrip?: boolean;
}) => {
	const lottieContainerRef = useRef<HTMLDivElement>(null);
	const confettiLottieRef = useRef<AnimationItem>();
	const { cartDiscount, bookingTgids } = useSelector(state => ({
		cartDiscount: getCartDiscount(state) ?? 0,
		bookingTgids: getBookingTgids(state),
		breakup: getBreakup(state),
	}));
	const [currSlide, setSlide] = useState<TSlides>(
		bookingTgids.length > 1 ? 'product-saving-list' : 'unlock-discount',
	);
	const [showDiscountUnlocked, toggleDiscountUnlocked] = useState(false);
	const [isVisible, toggleVisibility] = useState(true);
	const toggleSlide = (slide: TSlides) => {
		setSlide(slide);
	};

	const animateDiscountUnlocked = () => {
		toggleDiscountUnlocked(true);
		confettiLottieRef.current?.play();
		setTimeout(() => {
			toggleSlide('product-saving-list');
			confettiLottieRef.current?.stop();
		}, 2400);
	};

	const resetAnimations = () => {
		toggleDiscountUnlocked(false);
		toggleSlide(
			bookingTgids.length > 1 ? 'product-saving-list' : 'unlock-discount',
		);
	};

	useDidUpdateEffect(() => {
		if (currSlide === 'unlock-discount' && bookingTgids.length === 2)
			animateDiscountUnlocked();
		if (bookingTgids.length === 1) resetAnimations();
	}, [bookingTgids]);

	useEffect(() => {
		if (isSwipeSheetOpen) toggleVisibility(false);
		else toggleVisibility(true);
	}, [isSwipeSheetOpen]);

	useEffect(() => {
		if (!lottieContainerRef.current) return;
		import('lottie-web').then(lottieWebInstance => {
			if (
				lottieContainerRef?.current?.children.length ||
				!lottieContainerRef.current
			)
				return;
			confettiLottieRef.current = lottieWebInstance.default.loadAnimation(
				{
					autoplay: false,
					loop: false,
					path: CONFETTI_LOTTIE,
					container: lottieContainerRef.current,
					rendererSettings: {
						preserveAspectRatio: 'xMidYMid slice',
					},
				},
			);
		});
	}, []);

	return (
		<ItemsAddedStripWrapper
			$shouldShowSavingsStrip={shouldShowSavingsStrip}
		>
			<LottieContainer ref={lottieContainerRef} />
			<OverflowWrapper $isVisible={isVisible}>
				<UnlockDiscountBanner
					$showDiscountUnlocked={true}
					$currSlide={currSlide}
				>
					<div className='unlock-discount-banner notranslate'>
						<DiscountIcon />
						{strings.RECOMMENDATIONS_PAGE.LIMITED_OFFER}
					</div>
					<div className='discount-unlocked-banner notranslate'>
						<DiscountIcon />
						{strings.formatString(
							strings.RECOMMENDATIONS_PAGE
								.DISCOUNT_UNLOCKED_SUCCESSFULLY,
							cartDiscount,
						)}
					</div>
				</UnlockDiscountBanner>
				<ProductListAndSavingsBanner
					currSlide={currSlide}
					bookingTgids={bookingTgids}
					onTransitionEnd={() => {
						toggleDiscountUnlocked(false);
					}}
				/>
			</OverflowWrapper>
		</ItemsAddedStripWrapper>
	);
};

export default ItemsSavingsStrip;
