import React, { useEffect } from 'react';
import styled from 'styled-components';
import { useSelector, useDispatch } from 'react-redux';
import Cookies from 'js-cookie';

/* Utils, Reducers */
import { getBreakupObject, getCurrency } from 'Utils/breakupUtils';
import { getPricing, getSandboxID } from 'Utils/stateUtils';
import { getPriceProfile } from 'Utils/bookingUtils';
import fetchWrapper from 'Utils/fetchWrapper';
import { getBaseUrl } from 'Utils/urlUtils';
import { formatPrice } from 'Utils/gen';
import { applyPromoCode, setPromoCode } from 'Actions/booking';
import useABTesting from 'Hooks/useABTesting';
import { trackEvent } from 'Utils/analytics';
import { getFontDetailsByLabel } from '@headout/aer';

/* Constants,Typography */
import TYPE_LABELS from 'Static/typography/labels';
import { CloseIcon } from 'Assets/svg/checkout';
import colors from 'Static/typography/colors';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';
import { GROWTH_EXPERIMENT_3 } from 'Constants/constants';
import { strings } from 'Constants/strings';
import { getCurrencyToUSDConversionRate } from 'Utils/pricingUtils';

/* Styled Components */
const SimpleBannerContainer = styled.div`
	background: ${colors.LIGHT_BLUE};
	color: ${colors.GREY_DS.G2};
	position: sticky;
	top: 7.7rem;
	z-index: 1000;

	@media (max-width: 768px) {
		top: 5.6rem;
	}
`;

const Description = styled.span`
	max-width: calc(100% - 3.2rem); // close icon overlap
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM_HEAVY)};
`;

const CloseButton = styled.div`
	position: absolute;
	top: 50%;
	right: 0.8rem;
	cursor: pointer;
	padding: 0.8rem;
	transform: translate(-50%, -50%);
	path {
		stroke-width: 0.15rem;
	}
`;

const BannerWrapper = styled.div`
	max-width: 124.8rem;
	padding: 1.6rem 2.4rem;
	margin: 0 auto;
	position: relative;
	display: flex;
	justify-content: left;
	column-gap: 0.4rem;
	align-items: center;
`;

export const SimpleBanner = ({
	description,
	onClose,
}: {
	description: React.ReactNode;
	onClose: () => void;
}) => {
	const [isVisible, setVisible] = React.useState(true);

	const onCloseClick = () => {
		setVisible(false);
		onClose();
	};

	if (!isVisible) return null;

	return (
		<SimpleBannerContainer>
			<BannerWrapper>
				<Description>{description}</Description>
				<CloseButton onClick={onCloseClick}>
					<CloseIcon />{' '}
				</CloseButton>
			</BannerWrapper>
		</SimpleBannerContainer>
	);
};

const getCartValue = (booking, pricing) => {
	if (!booking) return null;
	const finalProfilePersons = getPriceProfile(pricing, booking)?.persons;
	const selectionMap = booking.selectionMap;

	const cartValue = finalProfilePersons.reduce((sum, profile) => {
		const { type, price } = profile;
		return sum + selectionMap?.[type] * price;
	}, 0.0);

	return cartValue;
};

const {
	DISCOUNTABLE_CART_VALUE_USD,
	BANNER_CLOSED_COOKIE_PREFIX,
	BANNER_VIEWED_COOKIE_PREFIX,
	COUPON_CODE,
} = GROWTH_EXPERIMENT_3;

export const CartValueBasedDiscountBannerBasic = ({ id }) => {
	const isBannerViewed = Boolean(
		Cookies.get(`${BANNER_VIEWED_COOKIE_PREFIX}-${id}`),
	);

	const isBannerShownAndClosed = Boolean(
		Cookies.get(`${BANNER_CLOSED_COOKIE_PREFIX}-${id}`),
	);

	const booking = useSelector(state => state.bookings?.[id]);
	const pricing = useSelector(state => getPricing(state, id));
	const sandboxId = useSelector(state => getSandboxID(state));

	const [
		currencyToUSDConversionRate,
		setCurrencyToUSDConversionRate,
	] = React.useState(null);

	const [
		resolveABTestingVariant,
		setResolveABTestingVariant,
	] = React.useState(false);

	const dispatch = useDispatch();

	const breakup = getBreakupObject(booking);
	const currency = getCurrency(breakup);

	/**
	 * Fetches and sets currencyToUSDConversionRate
	 */
	useEffect(() => {
		if (
			!currency?.code ||
			currencyToUSDConversionRate ||
			isBannerShownAndClosed
		) {
			return;
		}

		getCurrencyToUSDConversionRate(currency.code).then(conversionRate =>
			setCurrencyToUSDConversionRate(conversionRate),
		);
	}, [currency?.code, currencyToUSDConversionRate, isBannerShownAndClosed]);

	const cartValue = getCartValue(booking, pricing);
	const cartValueInUSD = cartValue * currencyToUSDConversionRate || 0;

	const isCartValueAboveThreshold =
		cartValueInUSD >= DISCOUNTABLE_CART_VALUE_USD;

	const abTestingVariant = useABTesting(
		resolveABTestingVariant,
		EXPERIMENT_NAMES.CART_VALUE_BASED_DISCOUNT_EXPERIMENT,
		sandboxId,
		isBannerViewed, // notrack=isBannerViewed
	);

	/**
	 * Resolves A/B variant
	 */
	useEffect(() => {
		if (isBannerShownAndClosed) {
			return;
		}

		if (isCartValueAboveThreshold) {
			setResolveABTestingVariant(true);
		}
	}, [isCartValueAboveThreshold, isBannerShownAndClosed, id]);

	/**
	 * Effect to make sure "experiment viewed" event is only triggered once for a tgid, using a cookie
	 */
	useEffect(() => {
		if (
			abTestingVariant === VARIANTS.SHOW_CART_VALUE_DISCOUNT_BANNER &&
			!isBannerViewed
		) {
			Cookies.set(`${BANNER_VIEWED_COOKIE_PREFIX}-${id}`, 1, {});
		}
	}, [abTestingVariant, id, isBannerViewed]);

	/**
	 * Tracks banner view event
	 */
	useEffect(() => {
		if (isBannerShownAndClosed) {
			return;
		}

		if (abTestingVariant !== VARIANTS.SHOW_CART_VALUE_DISCOUNT_BANNER) {
			return;
		}

		/**
		 * This will trigger initially when cart value crosses $100 and on subsequent cart values going above $100
		 */
		if (isCartValueAboveThreshold) {
			trackEvent({
				eventName: 'Banner Viewed',
				'Banner Type': 'Cart Value Experiment Banner',
				'Tour Group ID': id,
			});
		} else {
			trackEvent({
				eventName: 'Banner Closed',
				'Banner Type': 'Cart Value Experiment Banner',
				'Tour Group ID': id,
			});
		}
	}, [
		abTestingVariant,
		isCartValueAboveThreshold,
		id,
		isBannerShownAndClosed,
	]);

	/**
	 * Applies coupon
	 */
	useEffect(() => {
		if (
			abTestingVariant !== VARIANTS.SHOW_CART_VALUE_DISCOUNT_BANNER ||
			isBannerShownAndClosed
		) {
			return;
		}

		if (breakup?.usingCoupon) {
			return;
		}

		const applyCouponCode = () => {
			dispatch(setPromoCode({ id, promoCode: COUPON_CODE }));
			dispatch(applyPromoCode({ id }));
		};

		if (cartValueInUSD >= DISCOUNTABLE_CART_VALUE_USD) {
			applyCouponCode();
		}
	}, [
		abTestingVariant,
		cartValueInUSD,
		dispatch,
		id,
		isBannerShownAndClosed,
		breakup?.usingCoupon,
	]);

	if (isBannerShownAndClosed) return null;

	if (cartValueInUSD < DISCOUNTABLE_CART_VALUE_USD) return null;

	if (abTestingVariant !== VARIANTS.SHOW_CART_VALUE_DISCOUNT_BANNER) {
		return null;
	}

	const discountValueInSelectedCurrency = Math.floor(
		DISCOUNTABLE_CART_VALUE_USD * (1 / currencyToUSDConversionRate),
	);

	const onBannerClose = () => {
		Cookies.set(`${BANNER_CLOSED_COOKIE_PREFIX}-${id}`, 1, {});

		trackEvent({
			eventName: 'Banner Closed',
			'Banner Type': 'Cart Value Experiment Banner',
			'Tour Group ID': id,
		});
	};

	return (
		<SimpleBanner
			description={strings.formatString(
				strings.GROWTH_EXP_3_BANNER_TEXT,
				formatPrice(discountValueInSelectedCurrency, currency),
			)}
			onClose={onBannerClose}
		/>
	);
};

export const CartValueBasedDiscountBanner = React.memo(
	CartValueBasedDiscountBannerBasic,
);
