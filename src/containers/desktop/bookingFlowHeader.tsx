import React, { useEffect } from 'react';
import { connect } from 'react-redux';
import Link from 'next/link';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import CheckoutFlowStageDisplay from 'Components/desktop/checkoutFlowStageDisplay';

import { HelpIcon } from 'Assets/svg/header/HelpIcon';

import { trackEvent } from 'Utils/analytics';
import { debounce } from 'Utils/gen';
import {
	getBooking,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getItineraryProductId,
	getProduct,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

import HeaderLoginBox from './headerLoginBox';

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.375rem;
	cursor: pointer;
	padding: 0.5625rem 0.75rem 0.6875rem;
	position: relative;
	background: ${colors.WHITE};
	align-items: center;
	justify-content: center;

	.descriptionIcon {
		width: 1rem;
		height: 1rem;
	}

	.elementText {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.25rem;
	}

	.no-margin {
		margin-left: 0;
	}

	&:hover {
		background: ${colors.GREY['F8']};
		border-radius: 0.25rem;
	}

	.helpIcon {
		width: 1rem;
		height: 1rem;
	}
`;

const CheckoutHeader = styled.div`
	top: 0;
	z-index: 999;
	.core-loading-dots {
		margin: 0 0 0 24px !important;
	}

	&.header-shadow {
		box-shadow: 0px 2px 8px 0px rgba(0, 0, 0, 0.1),
			0px 0px 1px 0px rgba(0, 0, 0, 0.1);
	}
`;

const HeaderContainer = styled.div`
	max-width: 1248px;
	min-width: 1248px;
	display: grid;
	grid-template-columns: max-content auto max-content max-content;
	grid-gap: 24px;
	align-items: center;
	margin: 0 auto;
	padding: 18px 24px;

	@media (min-width: 768px) {
		min-height: 5.25rem;
	}
`;

type BookingFlowHeaderElementProps = {
	showHeader?: boolean;
	location: any;
	host: string;
	landingUrl?: string;
	product: any;
	currentPage: string;
	currentCityCode?: string;
	currentCity: any;
	currentCityPhoneNumber?: string;
	loginConfig: any;
	showHelpLink: boolean;
	isConfirmationStage?: boolean;
	isSeatmap?: boolean;
	lang: string;
};

const BookingFlowHeaderElement = (props: BookingFlowHeaderElementProps) => {
	useEffect(() => {
		const onPageScroll = () => {
			const scrollPosition = window.scrollY;
			const header = document.getElementById('checkout-header');

			if (header) {
				if (scrollPosition > 0) {
					header.classList.add('header-shadow');
				} else {
					header.classList.remove('header-shadow');
				}
			}
		};
		const debouncedOnPageScroll = debounce(onPageScroll, 100);

		window.addEventListener('scroll', debouncedOnPageScroll);

		return () => {
			window.removeEventListener('scroll', debouncedOnPageScroll);
		};
	}, []);

	const getFeedClickUrl = () => {
		const { landingUrl, host, lang } = props;

		if (landingUrl) {
			return landingUrl;
		}

		if (host.startsWith('book.')) {
			const langSuffix = lang !== 'en' ? `/${lang}` : '';

			return `https://${host.replace('book.', 'www.')}${langSuffix}`;
		}

		return '/';
	};

	const {
		product: { id, name, urlSlugs },
		location,
		host,
		loginConfig,
		showHelpLink,
		isConfirmationStage,
		// @ts-expect-error TS(2339): Property 'booking' does not exist on type 'Readonl... Remove this comment to see the full error message
		booking: { instantCheckout },
		// @ts-expect-error TS(2339): Property 'headerRef' does not exist on type 'Reado... Remove this comment to see the full error message
		headerRef,
	} = props;

	const { showWrapper } = loginConfig ?? {};

	return (
		<CheckoutHeader
			id='checkout-header'
			className={`border-b border-b-default border-chalk sticky z-full w-full bg-white min-width-1248 `}
			ref={headerRef}
		>
			<HeaderContainer>
				<div>
					{/* @ts-expect-error TS(2739): Type '{ clickUrl: string; }' is missing the follow... Remove this comment to see the full error message */}
					<Logo clickUrl={getFeedClickUrl()} />
				</div>
				<div>
					<Conditional if={!isConfirmationStage && !instantCheckout}>
						<CheckoutFlowStageDisplay
							id={id}
							location={location}
							productName={name}
							host={host}
							urlSlugs={urlSlugs}
						/>
					</Conditional>
				</div>
				<div>
					<Conditional if={showHelpLink}>
						<Link
							prefetch={false}
							href={'/help/'}
							passHref
							target='_blank'
							legacyBehavior
						>
							<a
								onClick={() =>
									trackEvent({
										eventName: 'Help Navbar Button Clicked',
									})
								}
							>
								<HeaderElementSection>
									<HelpIcon className='h-2.5 w-2 inline' />
									<LSpan className='elementText'>
										{strings.HELP}
									</LSpan>
								</HeaderElementSection>
							</a>
						</Link>
					</Conditional>
				</div>
				<div>
					<Conditional if={showWrapper}>
						{/* @ts-expect-error TS(2769): No overload matches this call. */}
						<HeaderLoginBox checkoutFlow={true} />
					</Conditional>
				</div>
			</HeaderContainer>
		</CheckoutHeader>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id, lang = 'en' } = query;

	return {
		location: getLocationObjectFromRouter(query, pathname, asPath),
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		product: getProduct(
			state,
			id || getItineraryProductId(state, query.piid),
		),
		booking: getBooking(
			state,
			id || getItineraryProductId(state, query.piid),
		),
		currentPage: getCurrentPage(state),
		currentCityCode: getCurrentCityCode(state),
		currentCity: getCurrentCity(state),
		lang,
		currentCityPhoneNumber: getCurrentCity(state)
			? getCurrentCity(state)?.phoneNumber
			: '+1 347-897-0100',
		loginConfig: getDomainConfig(state)?.['login'],
		showHelpLink: getDomainConfig(state)?.['showHelpLink'],
	};
};

const BookingFlowHeader = withRouter(
	connect(mapStateToProps, null)(BookingFlowHeaderElement),
);

export default BookingFlowHeader;
