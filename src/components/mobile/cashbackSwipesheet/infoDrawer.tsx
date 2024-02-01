import { useEffect, useRef } from 'react';
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { CASHBACK_LOTTIE_URL } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const IconContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 4rem;
	background: ${colors.FADED_PALE};
	border-radius: 2rem 2rem 0 0;

	.cashback-lottie {
		height: 12rem;
		width: 12rem;
	}
`;

const CashbackCopy = styled.div`
	padding: 2.4rem;
`;

const StyledTitle = styled.h2`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	margin-bottom: 0.4rem;
`;

const StyledText = styled.p`
	${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_MEDIUM)};
`;

const CustomNotch = styled.div`
	height: 0.4rem;
	width: 4.2rem;
	position: absolute;
	left: 50%;
	top: 0.6rem;
	border-radius: 1.2rem;
	background: ${colors.JOY_MUSTARD_LIGHT_2};
	transform: translateX(-50%);
`;

type InfoDrawerProps = {
	isVisible: boolean;
	setIsVisible: Function;
	cashback: string;
};

const InfoDrawer: React.FC<InfoDrawerProps> = ({
	isVisible,
	setIsVisible,
	cashback,
}) => {
	const lottieContainerRef = useRef<HTMLDivElement | null>(null);

	useEffect(() => {
		if (!lottieContainerRef.current) return;

		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: CASHBACK_LOTTIE_URL,
				container: lottieContainerRef.current!,
			});
		});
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
					{strings.formatString(
						strings.GET_CASHBACK_HEADER,
						cashback,
					)}
				</StyledTitle>

				<StyledText>
					{strings.formatString(strings.BBC_CASHBACK_INFO, cashback)}
				</StyledText>
			</CashbackCopy>
		</PopUpSlide>
	);
};

export default InfoDrawer;
