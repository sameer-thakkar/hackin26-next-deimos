import React, { Fragment } from 'react';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import styled from 'styled-components';
import { getFontDetailsByLabel } from '@headout/aer';
import { OfferSvg } from 'Assets/svg/boosters';

const OfferWrapper = styled.div`
	background: ${colors.PURPS};
	padding: 0.2rem 0.6rem 0.4rem;
	${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)};
	border-radius: 0.3rem;
	color: ${colors.WHITE};
	display: flex;
`;

const OfferLabel = styled.div`
	padding-left: 0.35rem;
`;

const OfferIcon = styled.div`
	margin: auto;
`;

const OfferBooster = ({ offerText }) => (
	<OfferWrapper>
		<OfferIcon>
			<OfferSvg />
		</OfferIcon>
		<OfferLabel>{offerText}</OfferLabel>
	</OfferWrapper>
);

export default OfferBooster;
