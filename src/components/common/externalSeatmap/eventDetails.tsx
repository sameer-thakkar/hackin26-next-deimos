import React, { memo } from 'react';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { ClockIcon } from 'Assets/svg/bookingPage';

import { getHumanReadableTime } from 'Utils/dateUtils';
import { getBooking, getProduct } from 'Utils/stateUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import fonts from 'Static/typography/fonts';
import TYPE_LABELS from 'Static/typography/labels';

type ProductCardProps = {
	onEditClick: () => void;
};

export const EventDetails: React.FC<React.PropsWithChildren<ProductCardProps>> =
	memo(({ onEditClick }) => {
		const router = useRouter();
		const { id } = router.query;

		const { name, imageUploads } = useSelector(state =>
			getProduct(state, id),
		);
		const { selectedDate, selectedTime } = useSelector(state =>
			getBooking(state, id),
		);

		const localisedTime = getHumanReadableTime(
			selectedTime,
			(router?.query?.lang as string) ?? 'en',
		);

		return (
			<Container imageUrl={imageUploads[0]?.url ?? ''}>
				<Title>{name}</Title>
				<EditContainer>
					<div>
						<FlexContainer>
							<ClockIcon color={colors.WHITE} />
							<span>{selectedDate + ', ' + localisedTime}</span>
						</FlexContainer>
					</div>
					<Edit onClick={onEditClick}>{strings.LTT.EDIT}</Edit>
				</EditContainer>
			</Container>
		);
	});

EventDetails.displayName = 'Event Details';

const Container = styled.div<{ imageUrl: string }>`
	border-radius: 0.375rem;
	padding: 1rem;
	width: 300px;
	background: white;
	box-shadow: none;
	position: fixed;
	right: 0.5rem;
	margin-top: 1.25rem;
	box-sizing: border-box;
	z-index: 100;
	background: ${props => `linear-gradient(
			0deg,
			rgba(0, 0, 0, 0.5) 0%,
			rgba(0, 0, 0, 0.5) 100%
		),
		url(${props.imageUrl}) no-repeat center/cover, lightgray 50%;`};
`;

const Title = styled.h6`
	${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	color: ${colors.WHITE};
`;

const EditContainer = styled.div`
	display: flex;
	align-items: center;
	justify-content: space-between;
	margin-top: 0.375rem;
`;

const Edit = styled.span`
	color: ${colors.WHITE};
	font-family: ${fonts.HALYARD.TEXT};
	font-size: 12px;
	font-style: normal;
	font-weight: 400;
	line-height: 16px;
	letter-spacing: 0.6px;
	text-decoration-line: underline !important;
	text-transform: uppercase;
	cursor: pointer;
`;

const FlexContainer = styled.div`
	display: flex;
	width: 100%;
	align-items: center;
	gap: 0.375rem;
	margin-top: 0.375rem;

	span {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
		color: ${colors.WHITE};
	}
`;
