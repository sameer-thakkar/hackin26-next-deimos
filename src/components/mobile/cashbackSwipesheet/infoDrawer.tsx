import { useEffect, useRef } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { CASHBACK_LOTTIE_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const IconContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 2.5rem;
	background: ${colors.FADED_PALE};
	border-radius: 1.25rem 1.25rem 0 0;

	.cashback-lottie {
		height: 7.5rem;
		width: 7.5rem;
	}
`;

const CashbackCopy = styled.div`
	padding: 1.5rem;
`;

const StyledTitle = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	margin-bottom: 0.25rem;
`;

const StyledText = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
`;

const CustomNotch = styled.div`
	height: 0.25rem;
	width: 2.625rem;
	position: absolute;
	left: 50%;
	top: 0.375rem;
	border-radius: 0.75rem;
	background: ${colors.JOY_MUSTARD_LIGHT_2};
	transform: translateX(-50%);
`;

type InfoDrawerProps = {
	isVisible: boolean;
	setIsVisible: Function;
	cashback: string;
};

const InfoDrawer: React.FC<React.PropsWithChildren<InfoDrawerProps>> = ({
	isVisible,
	setIsVisible,
	cashback,
}) => {
	const intl = useIntlAdapter();
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		let animation: { destroy: () => void } | undefined;
		let isMounted = true;
		import(/* webpackChunkName: "lottie-web" */ 'lottie-web').then(
			lottieWebInstance => {
				if (!isMounted || !lottieContainerRef.current) return;
				animation = lottieWebInstance.default.loadAnimation({
					autoplay: true,
					loop: true,
					path: CASHBACK_LOTTIE_URL,
					container: lottieContainerRef.current,
				});
			},
		);

		return () => {
			isMounted = false;
			animation?.destroy();
		};
	}, []);

	return (
		<PopUpSlide
			visible={isVisible}
			fullHeight={false}
			isSelectorModal
			allowTouchEvents
			onClose={() => setIsVisible(false)}
		>
			<CustomNotch />

			<IconContainer>
				<div className='cashback-lottie' ref={lottieContainerRef} />
			</IconContainer>

			<CashbackCopy>
				<StyledTitle>
					{intl.formatMessage('GET_CASHBACK_HEADER', cashback)}
				</StyledTitle>

				<StyledText>
					{intl.formatMessage('BBC_CASHBACK_INFO', cashback)}
				</StyledText>
			</CashbackCopy>
		</PopUpSlide>
	);
};

export default InfoDrawer;
