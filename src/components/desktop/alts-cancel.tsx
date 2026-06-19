import React, { useEffect, useState } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import fetch from 'Utils/fetchWrapper';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { SellBackInterstitial } from 'Components/desktop/sellBack/SellBackInterstitial';
import { SellerSuccessState } from 'Components/desktop/sellBack/SellerSuccessState';

const MessageWrapper = styled.div`
	font-size: 30px;
	font-weight: 500;
	font-style: normal;
	line-height: 38px;
	margin: 3.5rem auto 7.5rem;
	text-align: center;
	font-family: halyard-display, sans-serif;
	@media (max-width: 768px) {
		font-size: 18px;
		margin: 2.5rem 0.625rem 7.5rem;
	}
`;

const MessageText = styled.div``;

const CancelButton = styled.button`
	background-color: #8000ff;
	border-radius: 6px;
	color: white;
	padding: 10px 20px;
	margin-top: 30px;
	font-size: 20px;
	@media (max-width: 768px) {
		font-size: 16px;
		padding: 5px 10px;
	}
`;

type EligibilityResponse = {
	eligible: boolean;
	walletCreditCents: number;
	cashRefundCents: number;
	experienceName?: string;
	seatLabel?: string;
	showtime?: string;
};

type SellBackListResponse = {
	swapId: number;
	listPriceCents: number;
	payoutCents: number;
	expiresAt: string;
};

const CancellationPage = (props: any) => {
	const intl = useIntlAdapter();
	const [isConfirmed, setIsConfirmed] = useState(false);
	const [showSellBack, setShowSellBack] = useState(false);
	const [sellBackListed, setSellBackListed] = useState(false);
	const [eligibility, setEligibility] = useState<EligibilityResponse | null>(
		null,
	);
	const [listResult, setListResult] = useState<SellBackListResponse | null>(
		null,
	);

	useEffect(() => {
		const { bookingId } = props;
		fetch(`/feapi/alts-cancellation/?bookingId=${bookingId}`, {
			method: 'GET',
		})
			.then(res => res.json())
			.then(status => setIsConfirmed(status));
	}, []);

	const handleCancelBooking = async () => {
		await fetch('/feapi/alts-cancellation/', {
			method: 'POST',
			body: JSON.stringify(props),
		}).then(r => r.json());

		setIsConfirmed(true);
	};

	const handleCancelClick = async () => {
		const { bookingId } = props;
		try {
			const res: EligibilityResponse = await fetch(
				`/api/v1/sell-back/eligibility?bookingId=${bookingId}`,
				{ method: 'GET' },
			).then(r => r.json());

			if (res.eligible) {
				setEligibility(res);
				setShowSellBack(true);
			} else {
				handleCancelBooking();
			}
		} catch {
			handleCancelBooking();
		}
	};

	const callSellBackAPI = async (refundMode: 'WALLET' | 'CASH') => {
		const { bookingId } = props;
		try {
			const res: SellBackListResponse = await fetch(
				'/api/v1/sell-back/list',
				{
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify({
						bookingId,
						sellerUserId: props.sellerUserId,
						refundMode,
					}),
				},
			).then(r => r.json());

			setListResult(res);
			setShowSellBack(false);
			setSellBackListed(true);
		} catch {
			handleCancelBooking();
		}
	};

	if (sellBackListed && listResult && eligibility) {
		return (
			<SellerSuccessState
				experienceName={eligibility.experienceName || 'your show'}
				seatLabel={eligibility.seatLabel || ''}
				showtime={eligibility.showtime || 'Tonight'}
				payoutCents={listResult.payoutCents}
				currencySymbol='£'
			/>
		);
	}

	return (
		<>
			<MessageWrapper>
				<MessageText>
					{isConfirmed
						? intl.t('CANCELLATION_CONFIRMED_TEXT')
						: intl.t('CANCELLATION_CONFIRMATION_TEXT')}
				</MessageText>
				{!isConfirmed && (
					<CancelButton onClick={handleCancelClick}>
						{intl.t('CANCELLATION_BUTTON_TEXT')}
					</CancelButton>
				)}
			</MessageWrapper>

			{showSellBack && eligibility && (
				<SellBackInterstitial
					show={eligibility?.experienceName ?? 'Your Show'}
					seatLabel={eligibility?.seatLabel ?? ''}
					showtime={eligibility?.showtime ?? 'Tonight'}
					walletCreditAmount={(eligibility as any)?.walletCreditFormatted ?? '£64.00'}
					cashRefundAmount={(eligibility as any)?.cashRefundFormatted ?? '£50.00'}
					onSellBackWallet={() => callSellBackAPI('WALLET')}
					onSellBackCash={() => callSellBackAPI('CASH')}
					onCancelAnyway={handleCancelBooking}
				/>
			)}
		</>
	);
};

export default CancellationPage;
