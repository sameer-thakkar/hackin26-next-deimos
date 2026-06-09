import React, { useEffect } from 'react';
import { withRouter } from 'next/router';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
	getCurrentCityCode as getZCurrentCityCode,
} from 'Zustand/slices/cities/utils';
import type { TStoreState } from 'Zustand/type';
import { useZStore } from 'Zustand/ZustandProvider';

import Logo from 'Containers/common/logo';

import Conditional from 'Components/common/conditional';
import { getTourGroupIdFromState } from 'Components/desktop/bookingItineraryCard/hooks/useBookingState';
import CheckoutFlowStageDisplay from 'Components/desktop/checkoutFlowStageDisplay';
import HelpButton from 'Components/desktop/HelpButton';

import { useAppSelector } from 'Hooks/useAppSelector';
import { getCityUrl } from 'Utils/cityUtils';
import { debounce } from 'Utils/gen';
import {
	getBooking,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getItineraryProductId,
	getProduct,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

import HeaderLoginBox from './headerLoginBox';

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
	currentCityCode?: string | null;
	currentCity: any;
	currentCityPhoneNumber?: string;
	loginConfig: any;
	showHelpLink: boolean;
	isConfirmationStage?: boolean;
	isSeatmap?: boolean;
	lang: string;
	isStickyHeader?: boolean;
	cityPageURL?: string;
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

		if (props.cityPageURL) {
			return props.cityPageURL;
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
		isStickyHeader = true,
	} = props;

	const { showWrapper } = loginConfig ?? {};

	return (
		<CheckoutHeader
			id='checkout-header'
			className={`border-b border-b-default border-chalk z-full w-full bg-white min-width-1248 ${
				isStickyHeader ? 'sticky' : ''
			}`}
			ref={headerRef}
		>
			<HeaderContainer>
				<div>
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
						<HelpButton />
					</Conditional>
				</div>
				<div>
					<Conditional if={showWrapper}>
						<HeaderLoginBox checkoutFlow={true} />
					</Conditional>
				</div>
			</HeaderContainer>
		</CheckoutHeader>
	);
};

const mapStateToProps = (state: any, ownProps: any) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id: idFromQuery, lang = 'en' } = query;
	const id = idFromQuery ?? getTourGroupIdFromState(state);
	const currentCity = getZCurrentCity(ownProps?.zState);
	const currentCityCode = getZCurrentCityCode(ownProps?.zState);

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
		currentCityCode,
		currentCity,
		lang,
		currentCityPhoneNumber: currentCity?.phoneNumber || '+1 347-897-0100',
		loginConfig: getDomainConfig(state)?.['login'],
		showHelpLink: getDomainConfig(state)?.['showHelpLink'],
		cityPageURL: currentCity
			? getCityUrl({
					city: currentCity,
					paramLang: lang,
			  })
			: '/',
	};
};

const selectBookingFlowHeaderZState = (state: TStoreState) => ({
	currentCityCode: getZCurrentCityCode(state),
	cities: getZCitiesMap(state),
});

const ConnectedBookingFlowHeaderElement = (ownProps: any) => {
	const zState = useZStore(selectBookingFlowHeaderZState);
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, { ...ownProps, zState }),
	);
	return <BookingFlowHeaderElement {...ownProps} {...stateProps} />;
};

const BookingFlowHeader = withRouter(ConnectedBookingFlowHeaderElement);

export default BookingFlowHeader;
