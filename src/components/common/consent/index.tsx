import React, { useEffect, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { useSelector } from 'react-redux';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import Cookies from 'nookies';

import { strings } from '@headout/aqua';

import GenericDrawer from 'Containers/mobile/genericDrawer';

import Image from 'Components/common/image';
import { notify } from 'Components/common/notify';

import useABTesting from 'Hooks/useABTesting';
import { trackEvent } from 'Utils/analytics';
import { isDevelopmentEnvironment } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getHost, getUserCountryCode } from 'Utils/stateUtils';
import { getNakedDomain } from 'Utils/urlUtils';

import {
	COOKIE,
	DEVICE_TYPE,
	GDPR_COUNTRY_CODES,
	TIME,
} from 'Constants/constants';
import { EXPERIMENT_NAMES, VARIANTS } from 'Constants/experiments';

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

const CookieBanner = dynamic(
	() =>
		import(
			/* webpackChunkName: 'CookieBanner' */ 'Components/common/cookieBanner'
		),
	{ ssr: false },
);

type TConsentState = 'granted' | 'denied';

const ConsentBanner = ({ hideCookieBanner, shouldShowCookieBanner }: any) => {
	const [isVisible, setVisibility] = useState(false);
	const [showModal, setShowModal] = useState(false);
	const { host } = useSelector(state => {
		return {
			host: getHost(state),
		};
	});
	const { pathname, events: routerEvents } = useRouter();
	const isPrivacyPage = pathname.includes('privacy-policy');
	const isMobile = !PlatformUtils.isDesktop();

	const { isGDPRApplicable, countryCode } = useSelector(state => {
		const countryCode = getUserCountryCode(state);
		const isGDPRApplicable =
			!countryCode || GDPR_COUNTRY_CODES.includes(countryCode);

		return { isGDPRApplicable, countryCode };
	});

	const variant = useABTesting({
		EXPERIMENT_TYPE: EXPERIMENT_NAMES.CONSENT_BANNER_EXPERIMENT,
		noTrack: true,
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
			notify.show(
				(strings as TStaticStringLabels).COOKIE_CONSENT
					.PREFERNCES_SAVED,
				'info',
				3000,
			);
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

		if (isPrivacyPage || !isGDPRApplicable) return;
		if (typeof cookieState === 'undefined' && !isVisible) {
			setVisibility(true);
			trackEvent({
				eventName: 'Consent Banner Viewed',
				'Is Country Fallback': !countryCode,
			});
			setConsentStateCookie('granted'); // avoid showing banner on subsequent SSR pages (_blank)
		}
	}, [isPrivacyPage, countryCode, isVisible, isGDPRApplicable]);

	const onShowModal = () => {
		setShowModal(true);
	};

	const onHideModal = () => {
		setShowModal(false);
	};

	if (!variant || !isGDPRApplicable) return null;

	if (variant === VARIANTS.CONTROL && shouldShowCookieBanner)
		return <CookieBanner hideCookieBanner={hideCookieBanner} />;

	if (showModal) {
		return (
			<GenericDrawer
				onClose={onHideModal}
				asPortal
				$containerStyles={consentDrawerStyles}
			>
				<DetailedPopupContainer>
					<HeadingContainer>
						<div className='consent-heading'>
							{strings.COOKIE_CONSENT.HEADING}
						</div>
						<Image
							height={64}
							width={126}
							alt='privacy icon'
							src='https://cdn-imgix-open.headout.com/assets/privacy-icon.png'
						/>
						<div className='sub-heading'>
							{strings.COOKIE_CONSENT.COOKIES}
						</div>
					</HeadingContainer>
					<ReactMarkdown>
						{strings.COOKIE_CONSENT.DESCRIPTION}
					</ReactMarkdown>
				</DetailedPopupContainer>
				<PopupButtonsContainer>
					<AllowButton
						onClick={() => onConsentUpdate({ state: 'granted' })}
					>
						{strings.COOKIE_CONSENT.ALLOW_ALL}
					</AllowButton>
					<CancelButton
						onClick={() => onConsentUpdate({ state: 'denied' })}
					>
						{strings.COOKIE_CONSENT.DENY_ALL}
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
					<div>{strings.COOKIE_CONSENT.BASIC_DESCRIPTION}</div>
				</TextContainer>
				<ActionContainer>
					<CancelButton onClick={onShowModal}>
						{strings.COOKIE_CONSENT.MANAGE_PREFERENCES}
					</CancelButton>
					<ActionButton
						onClick={() => onConsentUpdate({ state: 'granted' })}
					>
						{strings.COOKIE_CONSENT.ACCEPT}
					</ActionButton>
				</ActionContainer>
			</ConsentContainer>
		</ConsentFixedWrapper>
	);
};

export default ConsentBanner;
