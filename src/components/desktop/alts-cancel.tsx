import React, { useEffect } from 'react';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import fetch from 'Utils/fetchWrapper';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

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

const CancellationPage = (props: any) => {
	const intl = useIntlAdapter();
	const [isConfirmed, setIsConfirmed] = React.useState(false);

	useEffect(() => {
		const { bookingId } = props;
		fetch(`/feapi/alts-cancellation/?bookingId=${bookingId}`, {
			method: 'GET',
		})
			.then(res => res.json())
			.then(status => setIsConfirmed(status));
	}, []);

	const handleCancel = async () => {
		await fetch('/feapi/alts-cancellation/', {
			method: 'POST',
			body: JSON.stringify(props),
		}).then(r => r.json());

		setIsConfirmed(true);
	};

	return (
		<MessageWrapper>
			<MessageText>
				{isConfirmed
					? intl.t('CANCELLATION_CONFIRMED_TEXT')
					: intl.t('CANCELLATION_CONFIRMATION_TEXT')}
			</MessageText>
			{!isConfirmed && (
				<CancelButton onClick={handleCancel}>
					{intl.t('CANCELLATION_BUTTON_TEXT')}
				</CancelButton>
			)}
		</MessageWrapper>
	);
};

export default CancellationPage;
