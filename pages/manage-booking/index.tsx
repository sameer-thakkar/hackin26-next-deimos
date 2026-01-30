import React, { useEffect } from 'react';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import Head from 'next/head';
import { useRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled, { createGlobalStyle } from 'styled-components';

import withPageError from 'HOC/withPageError';

import HelmetUtilities from 'Utils/helmetUtils';
import { redirectTo } from 'Utils/redirectUtils';
import { getUser, getUserFetchStatus } from 'Utils/stateUtils';

import { changePage } from 'Actions/page';

import { PAGE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import fonts from 'Static/typography/fonts';

const ManageBookingScreen = dynamic(() =>
	import(/* webpackChunkName: "manage-booking" */ '@headout/aqua').then(
		module => module.ManageBookingScreen,
	),
);

const ManageBookingsWrapper = styled.div`
	.aqua-html-content-section {
		margin-top: 0.5rem;
		width: 90%;
		color: #444;
		font-weight: 300;
		font-family: ${fonts.HALYARD.TEXT};

		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			color: #444;
			font-size: 1.125rem;
			font-weight: 500;
			margin-bottom: 1rem;
			margin-top: 1.5rem;

			:first-child {
				margin-top: 1rem;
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
			font-size: 1.0625rem;
		}

		li {
			line-height: 2rem;
			margin-bottom: 0.5rem;

			strong {
				display: inline;
			}
		}

		ul {
			list-style: initial;
			padding: 0 1.25rem;

			:not(:last-child) {
				margin-bottom: 1rem;
			}
		}

		p {
			line-height: 1.75rem;
			margin-bottom: 0.625rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.5rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			display: block;
			margin-top: 1.5rem;
			margin-bottom: 0.625rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 55rem;
			align-self: stretch;
		}
	}

	@media (max-width: 768px) {
		.content-html {
			width: 100%;

			ul {
				padding: 0 1.125rem;
			}

			p,
			li,
			a {
				font-size: 0.9375rem;
				line-height: 1.375rem;
			}

			li {
				line-height: 1.5rem;
			}

			p {
				margin-bottom: 0.75rem;
			}

			h3,
			h2,
			strong {
				font-size: 0.9375rem;
				margin-bottom: 0.5rem;
				font-weight: 500;
			}

			div {
				flex-wrap: wrap;
				border-right: none !important;
				max-width: calc(100vw - 3rem);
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

const ManageBookings = (props: any) => {
	const { query } = useRouter();
	const { bookingId, emailId, secureBookingId } = query;
	const { user, isUserFetching } = useSelector((state: any) => ({
		user: getUser(state),
		isUserFetching: getUserFetchStatus(state),
	}));

	useEffect(() => {
		if (!user && !(isUserFetching !== false)) {
			redirectTo(null, '/help');
		}
	}, [user, isUserFetching]);

	return (
		<>
			<HelmetUtilities {...props.helmetFunctions} />
			<ManageBookingsWrapper>
				<Head>
					<title>{strings.MANAGE_BOOKING_TITLE}</title>
				</Head>
				<GlobalProductHighlightMarkupStyle />
				<ManageBookingScreen
					bookingId={bookingId ? Number(bookingId) : undefined}
					emailId={emailId ? (emailId as string) : undefined}
					secureBookingId={
						secureBookingId
							? (secureBookingId as string)
							: undefined
					}
					serviceName='Deimos'
				/>
			</ManageBookingsWrapper>
		</>
	);
};

ManageBookings.getInitialProps = async ({ store }: any) => {
	await store.dispatch(changePage(PAGE_TYPE.MANAGE_BOOKING));

	return {
		helmetFunctions: {
			title: 'Manage Booking',
			isNoIndex: true,
		},
	};
};

export default withPageError(ManageBookings);

const GlobalProductHighlightMarkupStyle = createGlobalStyle`
	.aqua-html-product-highlight-markup {
		margin-top: 0.5rem;
		width: 90%;
		color: #444;
		font-weight: 300;
		font-family: ${fonts.HALYARD.TEXT};

		h3,
		h2 {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			color: #444;
			font-size: 1rem;
			font-weight: 500;
			margin-bottom: 1rem;
			margin-top: 1.5rem;

			:first-child {
				margin-top: 1rem;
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
			font-size: 0.9375rem;
		}

		li {
			line-height: 1.5rem;
			margin-bottom: 0.5rem;
			list-style-type: none;

			strong {
				display: inline;
			}

			::before {
				content: '■';
				position: absolute;
				left: 1em;          /* Adjust this value so that it appears where you want. */
				font-size: 0.4em;      /* Adjust this value so that it appears what size you want. */
			}
		}

		ul {
			list-style: initial;
			padding: 0 1.25rem;

			:not(:last-child) {
				margin-bottom: 1rem;
			}
		}

		p {
			line-height: 1.75rem;
			margin-bottom: 0.625rem;

			:last-child {
				margin-bottom: 0;
			}

			:first-child > strong {
				margin-top: 0.5rem;
			}

			strong {
				display: inline;
			}
		}

		strong {
			font-family: ${fonts.HALYARD.DISPLAY};
			letter-spacing: 0.0375rem;
			display: block;
			margin-top: 1.5rem;
			margin-bottom: 0.625rem;

			+ br {
				display: none;
			}
		}

		a {
			text-decoration: underline;
		}

		div {
			max-width: 55rem;
			align-self: stretch;
		}
	}

	@media (max-width: 768px) {
		.aqua-html-product-highlight-markup {
			h3,
			h2 {
				letter-spacing: 0.0375rem;
				font-size: 0.875rem;
			}

			p,
			li,
			a {
				font-size: 0.875rem;
			}

			li {
				line-height: 1.25rem;
			}

			p {
				line-height: 1.25rem;
			}
		}
	}
`;
