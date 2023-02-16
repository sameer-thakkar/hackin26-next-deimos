import React, { useEffect, useRef } from 'react';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import { getOfferBoosterIcon, getOfferBoosterLabel } from 'Utils/productUtils';

const OfferIcon = styled.div`
	margin: auto;
	height: 100%;
	background-color: ${colors.CANDY_TERTIARY};
	display: flex;
	justify-content: center;
	align-items: center;
	overflow: hidden;
	border-radius: 0.2rem 0 0 0.2rem;
`;

const LottieContainer = styled.div`
	filter: grayscale(100%) invert(1);
`;

const OfferLabel = styled.div`
	color: ${colors.WHITE};
`;

const OfferWrapper = styled.div<{
	$enlarge: boolean;
}>`
	display: flex;
	background-color: ${colors.BRAND_COLORS.HEADOUT_CANDY};
	border-radius: 0.2rem;
	height: ${({ $enlarge }) => ($enlarge ? '2.8rem' : '2.2rem')};

	${OfferIcon} {
		width: ${({ $enlarge }) => ($enlarge ? '2.8rem' : '2.2rem')};
	}

	${LottieContainer} {
		height: ${({ $enlarge }) => ($enlarge ? '1.6rem' : '1.4rem')};
	}

	${OfferLabel} {
		padding: ${({ $enlarge }) =>
			$enlarge ? '0.6rem' : '0.2rem 0.6rem 0.4rem'};
		${({ $enlarge }) =>
			$enlarge
				? getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR_HEAVY)
				: getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	}
`;

const OfferBooster = ({ offerType, enlarge }) => {
	const lottieContainerRef = useRef(null);
	const offerBoosterLabel = getOfferBoosterLabel(offerType);

	useEffect(() => {
		import('lottie-web').then(lottieWebInstance => {
			lottieWebInstance.default.loadAnimation({
				autoplay: true,
				loop: true,
				path: getOfferBoosterIcon(offerType),
				container: lottieContainerRef.current,
			});
		});
	}, [offerType]);

	if (!offerBoosterLabel) return null;

	return (
		<OfferWrapper $enlarge={enlarge}>
			<OfferIcon>
				<LottieContainer ref={lottieContainerRef} />
			</OfferIcon>
			<OfferLabel>{offerBoosterLabel}</OfferLabel>
		</OfferWrapper>
	);
};

export default OfferBooster;
