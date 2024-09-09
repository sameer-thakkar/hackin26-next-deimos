import { useEffect, useRef, useState } from 'react';
import Lottie from 'react-lottie';
import { useDispatch } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

// eslint-disable-next-line import/extensions
import CouponLottie from 'Assets/lottie/coupon.json';

import { useDelay } from 'Hooks/useDelay';

import { setHasShownPromoSuccessModal } from 'Actions/booking';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import { SlideUpModal } from '../slideUpModal';

const ContentLayout = styled.div`
	display: flex;
	flex-direction: column;
	align-items: center;
`;

const LottieContainer = styled.div`
	display: flex;
	flex-direction: column;
	justify-content: center;
	align-items: center;
	padding: 1.5rem;
	padding-top: 0.75rem;
`;

const CloseButton = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	${getFontDetailsByLabel(TYPE_LABELS.BUTTON_MEDIUM)};
	color: ${colors.GREEN_3};
	border-top: 1px solid ${colors.GREY.E2};
	width: 100%;
	padding: 1rem 0;
`;

const SavingsContainer = styled.div`
	display: flex;
	flex-direction: column;
	gap: 4px;
	align-items: center;

	& > div:first-child {
		${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
		color: ${colors.GREY['22']};
		text-align: center;
	}

	& > div:last-child {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.GREY['22']};
		text-align: center;
	}
`;

type PromoSuccessModalPropsType = {
	savedString: string;
	appliedPromoCode: string;
	id: number;
};

const SlideUpPromoSuccessModal = ({
	savedString,
	appliedPromoCode,
	isApplied,
	id,
}: PromoSuccessModalPropsType & { isApplied: boolean }) => {
	const [isVisible, setIsVisible] = useState(isApplied);
	const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
	const dispatch = useDispatch();

	const onClose = () => {
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
			setTimeout(() => {
				dispatch(setHasShownPromoSuccessModal({ hasShown: true, id }));
			}, 600);
		}

		setIsVisible(false);
	};

	useEffect(() => {
		if (timeoutRef.current) {
			clearTimeout(timeoutRef.current);
		}

		if (isApplied) {
			timeoutRef.current = setTimeout(onClose, 6000);
		}
		setIsVisible(isApplied);

		return onClose;
	}, [isApplied]);

	return (
		<SlideUpModal
			isVisible={isVisible}
			onClose={onClose}
			background='radial-gradient(
			63.54% 60.72% at 50% 23.34%,
			#ccffd4 0%,
			#fff 89.79%
		)'
		>
			<ContentLayout>
				<LottieContainer>
					<Lottie
						options={{
							loop: true,
							animationData: CouponLottie,
							rendererSettings: {
								preserveAspectRatio: 'xMidYMid slice',
							},
						}}
						isStopped={!isVisible}
					/>
					<SavingsContainer>
						<div>{savedString}</div>
						<div>{`${strings.MWEB_CHECKOUT_PAGE.WITH} "${appliedPromoCode}"`}</div>
					</SavingsContainer>
				</LottieContainer>
				<CloseButton onClick={onClose}>
					{strings.MWEB_CHECKOUT_PAGE.YAY}
				</CloseButton>
			</ContentLayout>
		</SlideUpModal>
	);
};

export const PromoSuccessModal = (props: PromoSuccessModalPropsType) => {
	const isApplied = useDelay(50);

	return <SlideUpPromoSuccessModal {...props} isApplied={isApplied} />;
};
