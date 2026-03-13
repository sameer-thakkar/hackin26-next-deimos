import type { ReactElement } from 'react';
import React from 'react';
import { connect } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';
import Input from '@headout/aer/src/atoms/Input';
import OldButton from '@headout/aer/src/atoms/OldButton';
import Text from '@headout/aer/src/atoms/TextBlock';
import Container from '@headout/aer/src/layout/Container';
import ContainerItem from '@headout/aer/src/layout/ContainerItem';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import { InlineLoader } from 'Components/common/inlineLoader';
import LinkCTA from 'Components/common/linkCTA';

import { trackEvent } from 'Utils/analytics';
import { getAnalyticsFlowType } from 'Utils/bookingFlowUtils';
import {
	getCouponCashbackAmount,
	getCouponError,
	getDiscount,
} from 'Utils/breakupUtils';
import { isAffiliate } from 'Utils/conciergeUtils';
import { formatPrice } from 'Utils/currencyUtils';
import { read } from 'Utils/localStorageUtils';
import {
	getAppliedPromoCode,
	getIsApplied,
	getPromoCode,
} from 'Utils/promoUtils';
import { getBreakupFetchingStatus } from 'Utils/stateUtils';

import {
	setShouldRemoveUrgencyBanner,
	setUrgencyBannerCouponApplied,
} from 'Actions/biLink';
import { openLoginModal } from 'Actions/user';

import { ANALYTICS_EVENTS } from 'Constants/analytics';
import { strings } from 'Constants/strings';

import Close from 'Static/svg/desktop/close.svg';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import LoginWrapper from '../common/loginWrapper';
import BreakupItemTooltip from '../common/priceBreakupItemWithTooltip';

import SkeletonLoader from './skeletonLoader';

const ShowInputPromoCodeWrapper = styled.div`
	margin-top: 0.5rem;
`;

const PromocodeContainer = styled.div`
	display: grid;
	grid-template-columns: auto auto auto;
	grid-column-gap: 0.75rem;
	justify-content: left;
	margin-top: 0.75rem;
	width: 100%;

	input {
		min-width: 17.625rem;
	}

	button {
		border: 1px solid ${colors.GREEN_3} !important;
		background-color: ${colors.WHITE} !important;

		&:focus {
			background-color: ${colors.WHITE} !important;
		}

		&:hover {
			background-color: ${colors.GREEN_3} !important;

			p {
				color: ${colors.WHITE} !important;
			}
		}
		&.disabled {
			background-color: ${colors.GREY_DS.G5} !important;
			border: 0 !important;
			p {
				color: ${colors.WHITE} !important;
			}
		}

		p {
			color: ${colors.GREEN_3};
		}
	}

	@media (max-width: 768px) {
		grid-template-columns: auto auto auto;
		justify-content: unset;
		input {
			min-width: unset;
			width: 100%;
		}
	}
`;

const PromoCodeContent = styled.div`
	margin-top: 2rem;

	@media (max-width: 768px) {
		margin-top: 1.5rem;
	}
`;

export const PromoCodeText = styled.div`
	&& .error-msg {
		text-decoration: none;
	}
	.error-msg span {
		font-size: 15px;
	}
	.error-msg button {
		display: inline;
	}
	svg {
		display: none;
	}
	.promo-label {
		p {
			text-decoration: underline;
		}
	}

	@media (max-width: 768px) {
		.error-msg span {
			font-size: 12px;
		}
	}
`;

// TODO: first child styles to be removed post holiday season
const LoaderWrapper = styled.div`
	display: flex;
	justify-content: center;
	align-items: center;
	position: relative;
`;

const inlineLoaderStyles = css.raw({
	width: '2.5rem',
	height: '2.5rem',
	display: 'flex',
	flexDirection: 'column',
	justifyContent: 'center',
	alignItems: 'center',
	'&:before': {
		borderTopColor: 'core.grey.800',
	},
});

type PromoCodeProps = {
	product?: any;
	pricing?: any;
	booking?: any;
	breakup?: any;
	breakupFetchingStatus?: boolean;
	onPromoCodeApply?: (...args: any[]) => any;
	onPromoCodeInputChange?: (...args: any[]) => any;
	onSetPromoCode?: (...args: any[]) => any;
	user?: any;
	cookies?: any;
	openModal?: any;
	onUrgencyBannerCouponApplied?: (...args: any[]) => any;
	customPromoHeading?: ReactElement;
};

type PromoCodeState = any;

class PromoCode extends React.Component<PromoCodeProps, PromoCodeState> {
	state = {
		showPromoInput: false,
		autoApplyAttempted: false,
		isBlankError: false,
	};

	componentDidUpdate(prevProps: PromoCodeProps) {
		const { booking, onSetPromoCode, onPromoCodeApply, breakup } =
			this.props;

		const { id, autoAppliedCoupon } = booking;
		const { autoApplyAttempted } = this.state;

		if (breakup !== prevProps.breakup) {
			this.sendAnalyticsEvent();
		}
		if (
			autoAppliedCoupon &&
			!autoApplyAttempted &&
			breakup &&
			breakup !== prevProps.booking?.breakup
		) {
			this.setState(
				{
					autoApplyAttempted: true,
				},
				() => {
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					onSetPromoCode(autoAppliedCoupon);
					// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
					onPromoCodeApply({ id, booking });
				},
			);
		}
	}

	onPromoCodeApply = () => {
		const { booking, onPromoCodeApply } = this.props;
		const promoCode = getPromoCode(booking);
		if (!promoCode) {
			this.setState({ isBlankError: true });
			return;
		}
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPromoCodeApply({ id: booking?.id, booking });
	};

	getPromoMessageArea() {
		const { booking, product, breakup } = this.props;
		const isApplied = getIsApplied(booking);
		const couponError = getCouponError(breakup);
		const discount = getDiscount(breakup);
		const couponCashback = getCouponCashbackAmount(breakup);
		const currency = product?.currency;
		const discountAsString = formatPrice(discount, currency);
		const couponCashbackAsString = formatPrice(couponCashback, currency);
		const appliedPromoCode = getAppliedPromoCode(booking);
		const getSuccessMessage = () => {
			// @ts-expect-error TS(2531): Object is possibly 'null'.
			if (discount >= 3 && couponCashback > 0) {
				return strings.formatString(
					strings.CPPC_DISCOUNT_CASHBACK_APPLIED,
					appliedPromoCode,
					discountAsString,
					couponCashbackAsString,
				);
			} else if (couponCashback) {
				return strings.formatString(
					strings.CPPC_CASHBACK_APPLIED,
					appliedPromoCode,
					couponCashbackAsString,
				);
			}
			return strings.formatString(
				strings.CPPC_DISCOUNT_APPLIED,
				appliedPromoCode,
				discountAsString,
			);
		};

		if (isApplied && discount) {
			return (
				<Container tailwind='mt-1'>
					<ContainerItem>
						<Image
							src='https://cdn-s3.headout.com/assets/gif/cashback.gif'
							height={3}
							width={3}
							alt=''
						/>
					</ContainerItem>
					<ContainerItem tailwind='items-center'>
						<Text
							size='1.5'
							tailwind='ml-1 w-full block'
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						>
							{getSuccessMessage()}
						</Text>
					</ContainerItem>
				</Container>
			);
		} else if (couponError) {
			return (
				<Text
					color={colors.WARNING_RED_1}
					tailwind='mt-1 w-full block'
					typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
				>
					{couponError?.error?.message}
				</Text>
			);
		} else if (this.props.breakupFetchingStatus && appliedPromoCode) {
			return (
				<SkeletonLoader
					width='324px'
					height='24px'
					borderRadius='4px'
					margin='8px 0 0 0'
				/>
			);
		}

		return null;
	}

	clearPromoCode = () => {
		const {
			booking,
			onPromoCodeApply,
			onPromoCodeInputChange,
			// @ts-expect-error TS(2339): Property 'onUrgencyBannerRemove' does not exist on... Remove this comment to see the full error message
			onUrgencyBannerRemove,
			onUrgencyBannerCouponApplied,
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPromoCodeInputChange('');
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onPromoCodeApply({ id: booking?.id, booking });

		const urgencyBannerInfoFromStore = read('@UrgencyBanner');
		if (
			urgencyBannerInfoFromStore?.c &&
			booking.promoObject.appliedPromoCode ===
				urgencyBannerInfoFromStore?.c
		) {
			onUrgencyBannerRemove(true);
			// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
			onUrgencyBannerCouponApplied(false);
		}
	};

	sendAnalyticsEvent = () => {
		const { booking, product, breakup } = this.props;
		const { id } = booking;
		const isApplied = getIsApplied(booking);
		const couponError = getCouponError(breakup);
		const promoCode = getPromoCode(booking);
		const flowType = getAnalyticsFlowType(product);
		const errorMessage = couponError && couponError?.error?.message;
		const errorCode = couponError && couponError?.error?.code;
		if (isApplied) {
			trackEvent({
				eventName: 'Coupon Applied',
				'Tour Group ID': id,
				'Coupon Code': promoCode,
				'Flow Type': flowType,
				'Discount Value': getDiscount(breakup),
			});
		} else if (couponError) {
			trackEvent({
				eventName: 'Coupon Failed',
				'Tour Group ID': id,
				'Coupon Code': promoCode,
				'Flow Type': flowType,
				'Error Code': errorCode,
				'Error Reason': errorMessage,
			});
		}
	};

	shouldShowLogin = () => {
		const { cookies, breakup } = this.props;
		// Show login if coupon he is applying is login related, is not concierge, and user not logged in.
		if (isAffiliate(cookies)) {
			return false;
		}
		const error = getCouponError(breakup);
		if (!error) {
			return false;
		}
		if (!error?.error && !error?.error?.code) {
			return false;
		}
		return error?.error?.code === 'CAL-0408';
	};

	showPromoInputBox = () => {
		const {
			booking,
			breakup,
			onPromoCodeInputChange,
			breakupFetchingStatus,
		} = this.props;
		const promoCode = getPromoCode(booking);
		const isApplied = getIsApplied(booking);
		const couponError = getCouponError(breakup);

		return (
			<ShowInputPromoCodeWrapper>
				<ContainerItem tailwind={'mt-4 mb-2'}>
					<Text
						className='block'
						typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
						color={colors.GREY_DS.G2}
						as='label'
						for='promo-code-input'
					>
						{strings.CPPC_ENTER_PROMO}
					</Text>
				</ContainerItem>
				<PromocodeContainer>
					<Input
						size='full'
						value={promoCode}
						typeSetLabel={TYPE_LABELS.UI_LABEL_MEDIUM}
						handleChange={(e: string) => {
							if (e) this.setState({ isBlankError: false });
							onPromoCodeInputChange?.(e);
						}}
						maxLength='15'
						handleReturnFun={this.onPromoCodeApply}
						id='promo-code-input'
						icon={promoCode ? Close : null}
						onIconClick={this.clearPromoCode}
						tailwind={
							couponError || this.state.isBlankError
								? 'border-rhapsody h-full '
								: ''
						}
						disabled={isApplied}
					/>

					<OldButton
						disabled={isApplied}
						handleClick={this.onPromoCodeApply}
						width='full'
						id='apply-promo'
						tailwind={`pl-3 pr-3 capitalize rounded-ds-sm`}
						typeSetLabel={TYPE_LABELS.BUTTON_MEDIUM}
					>
						<Text
							className='block'
							typeSetLabel={TYPE_LABELS.BUTTON_MEDIUM}
						>
							{isApplied
								? strings.CPPC_APPLIED
								: strings.CPPC_APPLY?.toLowerCase()}
						</Text>
					</OldButton>

					<Conditional if={breakupFetchingStatus}>
						<LoaderWrapper>
							<InlineLoader className={inlineLoaderStyles} />
						</LoaderWrapper>
					</Conditional>
				</PromocodeContainer>
				{couponError?.code === 'CAL-0408' &&
					this.showPromoCodeSignInError()}
			</ShowInputPromoCodeWrapper>
		);
	};

	showPromoInputText = () => (
		<PromoCodeContent>
			<LinkCTA
				as='button'
				onClick={this.showPromoCode}
				// @ts-ignore-next-line. To be fixed by the code owner
				text={this.props.customPromoHeading ?? strings.CPPC_HAVE_COUPON}
				linkType='positive'
				size='large'
				heavy={true}
				aria-label='Click to show promo code'
				data-qa-market='promo-code-text'
			/>
		</PromoCodeContent>
	);

	handleSignInButtonClick = () => {
		const { openModal } = this.props;
		trackEvent({
			eventName: ANALYTICS_EVENTS.SIGN_IN_STEP_1,
		});
		openModal();
	};

	showPromoCodeSignInError = () => (
		<Container tailwind='mt-4 mb-1' align='center'>
			<PromoCodeText>
				<ContainerItem tailwind='promo-label'>
					<Text
						typeSetLabel={TYPE_LABELS.UI_LABEL_LARGE_HEAVY}
						color={colors.GREEN_3}
						className='block error-msg'
					>
						{strings.formatString(
							strings.SIGN_IN_TO_APPLY.message,
							<LinkCTA
								as='button'
								onClick={this.handleSignInButtonClick}
								text={strings.SIGN_IN_TO_APPLY.sign_in}
								linkType='positive'
								size='large'
								heavy={true}
							/>,
						)}
					</Text>
				</ContainerItem>
			</PromoCodeText>
		</Container>
	);

	showPromoCode = () => {
		const { showPromoInput } = this.state;
		this.setState({ showPromoInput: true });
		if (!showPromoInput) {
			const { product, booking } = this.props;
			const { id } = booking;
			const flowType = getAnalyticsFlowType(product);
			trackEvent({
				eventName: 'Checkout Have Promo Code Clicked',
				'Tour Group ID': id,
				'Flow Type': flowType,
			});
		}
	};

	showErrorWithLogin = () => {
		const { breakup } = this.props;
		const couponError = getCouponError(breakup);
		const { user } = this.props;

		const loginPromptSection = <LoginWrapper user={user} />;

		const cashBackHTML = (
			<Text
				typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
				color={colors.WARNING_RED_1}
				tailwind='mt-1 w-full'
				style={{ minHeight: 16 }}
			>
				{couponError?.error?.message}
			</Text>
		);

		return (
			<BreakupItemTooltip
				text={cashBackHTML}
				tooltipHTML={loginPromptSection}
				tooltipType='cashback'
			/>
		);
	};

	render() {
		const { booking, breakup } = this.props;
		const promoCode = getPromoCode(booking);
		const discount = getDiscount(breakup);
		const showPromoInputBox =
			discount || this.state.showPromoInput || promoCode;
		const couponError = getCouponError(breakup);
		const isLoginRequired = couponError
			? couponError?.error?.message.indexOf('Sign in') > -1
			: false;

		return (
			<div className='promo-code-container'>
				{this.showPromoInputText()}
				{showPromoInputBox ? this.showPromoInputBox() : null}
				{isLoginRequired
					? this.showErrorWithLogin()
					: this.getPromoMessageArea()}
			</div>
		);
	}
}

const mapStateToProps = (state: any) => {
	return {
		breakupFetchingStatus: getBreakupFetchingStatus(state),
	};
};

const mapDispatchToProps = {
	openModal: openLoginModal,
	onUrgencyBannerCouponApplied: setUrgencyBannerCouponApplied,
	onUrgencyBannerRemove: setShouldRemoveUrgencyBanner,
};

export default withCookies(
	connect(mapStateToProps, mapDispatchToProps)(PromoCode),
) as any; // TODO: Remove this any and add return type for withCookies
