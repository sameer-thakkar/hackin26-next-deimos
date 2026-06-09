import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useRouter } from 'next/router';
import Cookies from 'nookies';
import { getCurrentCountryCode } from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import { getConsentFallback } from 'Components/common/consent/utils';
import Image from 'Components/common/image';
import { notify } from 'Components/common/notify';

import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent } from 'Utils/analytics';
import PlatformUtils from 'Utils/platformUtils';
import { getUserCountryCode } from 'Utils/stateUtils';
import { getNakedDomain, isCartRecommendationsPageUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { COOKIE, GDPR_COUNTRY_CODES, TIME } from 'Constants/constants';

import {
	ActionButton,
	ActionContainer,
	AllowButton,
	CancelButton,
	ConsentContainer,
	consentDrawerStyles,
	ConsentFixedWrapper,
	DetailedPopupContainer,
	HeadingContainer,
	PopupButtonsContainer,
	TextContainer,
} from './styles';

type TConsentState = 'granted' | 'denied';

const NO_CONSENT_BANNER_ROUTES = [`/voucher/embed`];

const ConsentBanner = ({ isPageLoaded }: { isPageLoaded: boolean }) => {
	const intl = useIntlAdapter();
	const [isVisible, setVisibility] = useState(false);
	const [showModal, setShowModal] = useState(false);
	const host = typeof window !== 'undefined' ? window.location.hostname : '';
	const { pathname, events: routerEvents } = useRouter();
	const isPrivacyPage = pathname.includes('privacy-policy');
	const isCartRecommendationsPage = isCartRecommendationsPageUrl(pathname);
	const isMobile = !PlatformUtils.isDesktop();
	const pageCountryCode = useZStore(getCurrentCountryCode);

	const { isGDPRApplicable, countryCode } = useAppSelector(state => {
		const countryCode = getUserCountryCode(state);

		const isGDPRApplicable = countryCode
			? GDPR_COUNTRY_CODES.includes(countryCode)
			: getConsentFallback({ countryCode: pageCountryCode || '' });

		return { isGDPRApplicable, countryCode, pageCountryCode };
	});

	const setConsentStateCookie = (state: TConsentState) => {
		Cookies.set({}, COOKIE.CONSENT_POLICY_STATE, state, {
			domain: getNakedDomain(host),
			path: '/',
			expires: new Date(Date.now() + TIME.IN_DAYS * 31),
		});
	};

	const onConsentUpdate = ({
		state,
		actor = 'User',
	}: {
		state: TConsentState;
		actor?: 'User' | 'Logic';
	}) => {
		trackEvent({
			eventName: 'Consent Update',
			'Consent State': state,
		});
		setVisibility(false);
		onHideModal();
		if (actor === 'User') {
			setConsentStateCookie(state);
			notify.show({
				text: intl.t('COOKIE_CONSENT.PREFERNCES_SAVED'),
				type: 'info',
				timeout: 3000,
			});
		}
	};

	useEffect(() => {
		const onRouteChangeStart = () => {
			setVisibility(false); // avoid showing banner on subsequent pages client side route change.
		};
		routerEvents.on('routeChangeStart', onRouteChangeStart);

		return () => {
			routerEvents.off('routeChangeStart', onRouteChangeStart);
		};
	}, [routerEvents]);

	useEffect(() => {
		if (showModal) document.body.classList.add('scroll-lock');
		else document.body.classList.remove('scroll-lock');

		return () => {
			document.body.classList.remove('scroll-lock');
		};
	}, [showModal]);

	useEffect(() => {
		if (!isMobile) return;
		const el = document.querySelector('.sticky-footer');
		if (!el) return;
		if (showModal) {
			el.classList.add('lower-zindex');
		} else {
			el.classList.remove('lower-zindex');
		}

		return () => {
			if (!isMobile) return;
			const el = document.querySelector('.sticky-footer');
			if (!el) return;
			el.classList.remove('lower-zindex');
		};
	}, [showModal]);

	useEffect(() => {
		const onHashChange = (e: HashChangeEvent) => {
			if (e.oldURL.includes('consent')) {
				onHideModal();
			}
		};
		const onKeyPress = (e: KeyboardEvent) => {
			if (e.key === 'Escape') {
				onHideModal();
			}
		};
		window.addEventListener('hashchange', onHashChange);
		window.addEventListener('keydown', onKeyPress);

		return () => {
			window.removeEventListener('hashchange', onHashChange);
			window.removeEventListener('keydown', onKeyPress);
		};
	}, []);

	useEffect(() => {
		const cookies = Cookies.get();
		const cookieState = cookies[
			COOKIE.CONSENT_POLICY_STATE
		] as TConsentState;

		if (
			isPrivacyPage ||
			!isGDPRApplicable ||
			isCartRecommendationsPage ||
			NO_CONSENT_BANNER_ROUTES.includes(pathname)
		)
			return;
		if (typeof cookieState === 'undefined' && isPageLoaded && !isVisible) {
			setVisibility(true);
			trackEvent({
				eventName: 'Consent Banner Viewed',
				'Is Country Fallback': !countryCode,
			});
			setConsentStateCookie('granted'); // avoid showing banner on subsequent SSR pages (_blank)
		}
	}, [
		isPrivacyPage,
		isPageLoaded,
		countryCode,
		isVisible,
		isGDPRApplicable,
		isCartRecommendationsPage,
	]);

	const onShowModal = () => {
		setShowModal(true);
	};

	const onHideModal = () => {
		setShowModal(false);
	};

	if (!isGDPRApplicable || isCartRecommendationsPage) return null;

	if (showModal) {
		return (
			<GenericDrawer
				onClose={onHideModal}
				asPortal
				$containerStyles={consentDrawerStyles}
				isOverHeader
			>
				<DetailedPopupContainer>
					<HeadingContainer>
						<div className='consent-heading'>
							{intl.t('COOKIE_CONSENT.HEADING')}
						</div>
						<Image
							height={64}
							width={126}
							alt='privacy icon'
							src='https://cdn-imgix-open.headout.com/assets/privacy-icon.png'
						/>
						<div className='sub-heading'>
							{intl.t('COOKIE_CONSENT.COOKIES')}
						</div>
					</HeadingContainer>
					<ReactMarkdown>
						{intl.t('COOKIE_CONSENT.DESCRIPTION')}
					</ReactMarkdown>
				</DetailedPopupContainer>
				<PopupButtonsContainer>
					<AllowButton
						onClick={() => onConsentUpdate({ state: 'granted' })}
					>
						{intl.t('COOKIE_CONSENT.ALLOW_ALL')}
					</AllowButton>
					<CancelButton
						onClick={() => onConsentUpdate({ state: 'denied' })}
					>
						{intl.t('COOKIE_CONSENT.DENY_ALL')}
					</CancelButton>
				</PopupButtonsContainer>
			</GenericDrawer>
		);
	}

	return (
		<ConsentFixedWrapper
			// TODO: remove this before pushing to prod
			$isHidden={!isVisible}
		>
			<ConsentContainer key={'cookie-banner'}>
				<TextContainer>
					<div>{intl.t('COOKIE_CONSENT.BASIC_DESCRIPTION')}</div>
				</TextContainer>
				<ActionContainer>
					<CancelButton onClick={onShowModal}>
						{intl.t('COOKIE_CONSENT.MANAGE_PREFERENCES')}
					</CancelButton>
					<ActionButton
						onClick={() => onConsentUpdate({ state: 'granted' })}
					>
						{intl.t('COOKIE_CONSENT.ACCEPT')}
					</ActionButton>
				</ActionContainer>
			</ConsentContainer>
		</ConsentFixedWrapper>
	);
};

export default ConsentBanner;
