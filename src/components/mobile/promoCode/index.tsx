import { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import styled from 'styled-components';

import Input from '@headout/aer/src/atoms/Input';
import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { FloatingTextField } from 'Containers/common/fields/floatingTextField';
import {
	FormFieldsLayout,
	HeadingRegular,
} from 'Containers/mobile/customFields.style';

import Conditional from 'Components/common/conditional';
import { ScalingSpinner } from 'Components/common/scalingSpinner';
import { BookingStateContext } from 'Components/desktop/bookingItineraryCard/hooks/BookingStateContext';

import { Chevron } from 'Assets/commonSvgs';
import { CloseIconWithBackground } from 'Assets/svg/checkout/CloseIcon';
import { ErrorIcon } from 'Assets/svg/checkout/error';
import { PromoDiscount } from 'Assets/svg/checkout/promoDiscount';

import { trackEvent } from 'Utils/analytics';

import { COUPON_ERROR } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { ErrorWithLogin } from './errorWithLogin';
import { usePromoCode } from './usePromoCode';

const PromoSuccessModal = dynamic(() =>
	import('./promoSuccessModal').then(
		({ PromoSuccessModal }) => PromoSuccessModal,
	),
);

type PromoCodePropsType = {
	isCombo: boolean;
	onPromoCodeApply: (arg: any) => void;
	onPromoCodeInputChange: (...arg: any[]) => void;
};

const AppliedContainer = styled.div`
	padding: 0.5rem 0.75rem;
	display: flex;
	gap: 8px;
	border-radius: 10px;
	background: ${colors.WHITE};
	box-shadow: 0px 0px 1px 0px rgba(85, 186, 141, 0.72),
		0px 2px 8px 0px rgba(0, 0, 0, 0.03);

	& > svg:first-child {
		margin-top: -0.5rem;
		margin-bottom: -0.5rem;
	}
`;

const AppliedCoupon = styled.div`
	display: flex;
	justify-content: space-between;
	flex: 1;
	align-items: center;
`;

const AppliedDetails = styled.div`
	display: flex;
	flex-direction: column;
	gap: 4px;
`;

const AppliedHeading = styled.h4`
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)};
	color: ${colors.GREEN_3};
`;

const AppliedCouponText = styled.div`
	display: inline;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)};
	color: ${colors.GREY_DS.G3};
`;

const AppliedCouponValue = styled.div`
	display: inline;
	${getFontDetailsByLabel(TYPE_LABELS.MISC_OVERLINE)};
	color: ${colors.GREY_DS.G3};
`;

const ApplyButton = styled.div`
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.PURPS_DARK};
`;

const ApplyPromoCodeTrigger = styled.div<{
	$hasPromoCodeTriggerOpened: boolean;
}>`
	display: flex;
	align-items: center;

	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
	color: ${colors.TEXT_BEACH};
	padding: 8px;
	margin-left: -0.5rem;
	margin-bottom: 0.5rem;
	width: max-content;
	transition: all 0.3s ease-in-out;
	svg {
		margin-top: 2px;
		margin-left: 0.25rem;
		transition: all 0.3s ease-in-out;
	}
`;

const PromoCodeWrapper = styled.div<{
	$hasPromoCodeTriggerOpened: boolean;
	$isApplied: boolean;
}>`
	padding: 0;
	background-color: #ffffff;
	display: flex;
	flex-direction: column;

	.input-wrapper {
		transition: all 0.3s ease-in-out;
		overflow: hidden;

		${({ $isApplied, $hasPromoCodeTriggerOpened }) =>
			$isApplied && $hasPromoCodeTriggerOpened
				? `overflow: visible;`
				: ''}

		${({ $hasPromoCodeTriggerOpened }) =>
			$hasPromoCodeTriggerOpened
				? `
			max-height: 76px;
			margin-bottom: 1rem;
			`
				: `
				max-height: 0;
			`}
	}
`;

const PromoCodeWithContext = ({
	isCombo,
	onPromoCodeApply,
	onPromoCodeInputChange,
}: PromoCodePropsType) => {
	const {
		booking,
		promoCode,
		isApplied,
		hasShownPromoSuccessModal,
		couponError,
		isBreakupFetchingInProgress,
		appliedPromoCode,
		getSuccessMessage,
		clearPromoCode,
		setShowPromoSuccessModal,
	} = usePromoCode({ isCombo, onPromoCodeApply, onPromoCodeInputChange });
	const [hasPromocodeTriggerOpened, setHasPromocodeTriggerOpened] =
		useState(false);
	const [hasPromoValueChanged, setPromoValueChanged] = useState(false);
	const [hasClearedPromoCode, setHasClearedPromoCode] = useState(false);
	const inputRef = useRef<HTMLInputElement>(null);
	const inputWrapperRef = useRef<HTMLDivElement>(null);

	const togglePromoCodeTrigger = () => {
		setHasPromocodeTriggerOpened(!hasPromocodeTriggerOpened);
	};

	const onApply = () => {
		if (!isBreakupFetchingInProgress) {
			setHasClearedPromoCode(false);
			setPromoValueChanged(false);
			onPromoCodeApply({ id: booking?.id, booking });
		}
	};

	const onChange = (e: any) => {
		if (!isBreakupFetchingInProgress) {
			setHasClearedPromoCode(false);
			setPromoValueChanged(true);
			onPromoCodeInputChange(e);
		}
	};

	const onClear = () => {
		trackEvent({
			eventName: 'Coupon Removed',
			'Coupon Code': promoCode,
		});
		setHasClearedPromoCode(true);
		clearPromoCode();
		setShowPromoSuccessModal(false);
		setTimeout(() => {
			const promoInput = document.getElementById('promo-code-input');
			promoInput?.focus?.();
		}, 500);
	};

	useEffect(() => {
		if (isApplied) {
			setHasPromocodeTriggerOpened(true);
		}
	}, [isApplied]);

	useEffect(() => {
		setTimeout(() => {
			if (inputWrapperRef.current) {
				inputWrapperRef.current.style.visibility =
					hasPromocodeTriggerOpened ? 'visible' : 'hidden';
			}
		}, 100);
	}, [hasPromocodeTriggerOpened]);

	const getFieldIcon = () => {
		if (
			couponError &&
			!hasPromoValueChanged &&
			!isBreakupFetchingInProgress
		) {
			return (
				<div onClick={onClear}>
					<CloseIconWithBackground />
				</div>
			);
		}

		if (promoCode) {
			if (isBreakupFetchingInProgress) {
				return <ScalingSpinner />;
			}

			return <ApplyButton onClick={onApply}>{strings.APPLY}</ApplyButton>;
		}

		if (isBreakupFetchingInProgress && hasClearedPromoCode) {
			return <ScalingSpinner />;
		}

		return undefined;
	};

	const getErrorEl = () => {
		if (
			couponError &&
			!hasPromoValueChanged &&
			!isBreakupFetchingInProgress
		) {
			if (couponError?.code === COUPON_ERROR.LOGIN_ERROR_CODE) {
				return <ErrorWithLogin />;
			}

			return couponError?.localisedMessage || couponError?.message;
		}

		return undefined;
	};

	return (
		<>
			<PromoCodeWrapper
				$hasPromoCodeTriggerOpened={hasPromocodeTriggerOpened}
				$isApplied={isApplied}
			>
				<ApplyPromoCodeTrigger
					$hasPromoCodeTriggerOpened={hasPromocodeTriggerOpened}
					onClick={togglePromoCodeTrigger}
					data-qa-marker='promo-code-header'
				>
					{strings.MWEB_CHECKOUT_PAGE.ENTER_PROMO_CODE}
					<Chevron
						height='14px'
						width='14px'
						strokeColor={colors.TEXT_BEACH}
						orientation={hasPromocodeTriggerOpened ? 'up' : 'down'}
					/>
				</ApplyPromoCodeTrigger>

				<div ref={inputWrapperRef} className='input-wrapper'>
					<Conditional if={!isApplied}>
						<FloatingTextField
							title={strings.MWEB_CHECKOUT_PAGE.PROMO_CODE}
							icon={getFieldIcon()}
							error={getErrorEl()}
							value={promoCode}
							qaMarkers={{
								title: 'promo-code',
								error: 'promo-code-error',
							}}
						>
							<Input
								value={promoCode}
								handleChange={onChange}
								maxLength='15'
								handleReturnFun={onApply}
								id='promo-code-input'
								unStyled
								required
								data-qa-marker='promo-code-input'
							/>
						</FloatingTextField>
					</Conditional>
					<Conditional if={isApplied}>
						<AppliedContainer>
							<PromoDiscount />
							<AppliedCoupon>
								<AppliedDetails>
									<AppliedHeading>
										{getSuccessMessage()}
									</AppliedHeading>
									<AppliedCouponText>
										{strings.formatString(
											strings.MWEB_CHECKOUT_PAGE
												.COUPON_APPLIED_SUCCESS,
											<AppliedCouponValue>
												{`“${appliedPromoCode}”`}
											</AppliedCouponValue>,
										)}
									</AppliedCouponText>
								</AppliedDetails>
								<div onClick={onClear}>
									<CloseIconWithBackground />
								</div>
							</AppliedCoupon>
						</AppliedContainer>
					</Conditional>
				</div>
			</PromoCodeWrapper>
			<Conditional if={isApplied && !hasShownPromoSuccessModal}>
				<PromoSuccessModal
					savedString={getSuccessMessage()}
					appliedPromoCode={appliedPromoCode}
					id={booking?.id}
				/>
			</Conditional>
		</>
	);
};

export const PromoCode = (props: PromoCodePropsType) => {
	return (
		<BookingStateContext>
			<PromoCodeWithContext {...props} />
		</BookingStateContext>
	);
};
