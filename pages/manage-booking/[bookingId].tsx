import React from 'react';
import { useDispatch } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import styled from 'styled-components';

import { changePage } from 'Actions/page';
import { setSendbirdUserContext } from 'Actions/sendbird';
import { ISendbirdUser } from 'Reducers/sendbird';

import { PAGE_TYPE } from 'Constants/constants';

import fonts from 'Static/typography/fonts';

const ManageBookingScreen = dynamic(() =>
	import('@headout/aqua').then(module => module.ManageBookingScreen),
);

const ManageBookingsWrapper = styled.div`
	.aqua-html-content-section {
		margin-top: 0.8rem;
		width: 90%;
		color: #444;
		font-weight: 300;
		font-family: ${fonts.HALYARD.TEXT};

		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			color: #444;
			font-size: 1.8rem;
			font-weight: 500;
			margin-bottom: 1.6rem;
			margin-top: 2.4rem;

			:first-child {
				margin-top: 1.6rem;
			}
		}

		h2:first-of-type {
			margin-top: 0px;
		}

		h3:first-of-type {
			margin-top: 0px;
		}

		p:first-of-type {
			margin-top: 0px;
		}

		p,
		li,
		a {
			font-size: 1.7rem;
		}

		li {
			line-height: 3.2rem;
			margin-bottom: 0.8rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: initial;
			padding: 0 2rem;

			:not(:last-child) {
				margin-bottom: 1.6rem;
			}
		}

		p {
			line-height: 2.8rem;
			margin-bottom: 1rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.8rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.06rem;
			display: block;
			margin-top: 2.4rem;
			margin-bottom: 1rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 88rem;
			align-self: stretch;
		}
	}

	@media (max-width: 768px) {
		.content-html {
			width: 100%;

			ul {
				padding: 0 1.8rem;
			}

			p,
			li,
			a {
				font-size: 1.5rem;
				line-height: 2.2rem;
			}

			li {
				line-height: 2.4rem;
			}

			p {
				margin-bottom: 1.2rem;
			}

			h3,
			h2,
			strong {
				font-size: 1.5rem;
				margin-bottom: 0.8rem;
				font-weight: 500;
			}

			div {
				flex-wrap: wrap;
				border-right: none !important;
				max-width: calc(100vw - 4.8rem);
			}
		}
	}

	.slide-in-aqua {
		@media (min-width: 600px) {
			transform: translateX(0%);
		}
		@media (max-width: 600px) {
			transform: translateY(0%);
		}
	}

	.slide-out-aqua {
		@media (min-width: 600px) {
			transform: translateX(100%);
		}
		@media (max-width: 600px) {
			transform: translateY(100%);
		}
	}
`;

const ManageBookings = () => {
	const { query } = useRouter();
	const { bookingId, emailId } = query;

	const dispatch = useDispatch();
	const setSendbirdWebUserContext = (sendbirdUser: ISendbirdUser) => {
		const { name, email } = sendbirdUser || {};
		if (name && email) {
			dispatch(setSendbirdUserContext(sendbirdUser));
		}
	};

	return (
		<ManageBookingsWrapper>
			<ManageBookingScreen
				bookingId={bookingId ? Number(bookingId) : undefined}
				emailId={emailId ? (emailId as string) : undefined}
				setSendbirdWebUserContext={setSendbirdWebUserContext}
			/>
		</ManageBookingsWrapper>
	);
};

ManageBookings.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.MANAGE_BOOKING));

	return {};
};

export default ManageBookings;
