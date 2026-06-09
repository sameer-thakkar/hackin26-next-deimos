import React, { useMemo } from 'react';
import dynamic from 'next/dynamic';
import Link from 'next/link';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';
import {
	getCitiesMap as getZCitiesMap,
	getCurrentCity as getZCurrentCity,
} from 'Zustand/slices/cities/utils';
import { useZStore } from 'Zustand/ZustandProvider';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';
import type { TActiveTab } from '@headout/espeon/components/common/LanguageAndCurrencyPicker';
import { css } from '@headout/pixie/css';

import withCookies from 'HOC/withCookies';

import Conditional from 'Components/common/conditional';
import LoadingDots from 'Components/common/loadingDots';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import { SavedCardCount } from 'Components/common/profileSection/savedCardSection/SavedCardCount';
import SocialMedia from 'Components/common/socialMedia';

import { GiftSvg, RightNoTailArrow } from 'Assets/svg/profilePage';

import { useAppDispatch } from 'Hooks/useAppDispatch';
import { useAppSelector } from 'Hooks/useAppSelector';
import { trackEvent, trackPageView } from 'Utils/analytics';
import { getDefaultCurrency } from 'Utils/cityUtils';
import { convertibleFormatPrice } from 'Utils/currencyUtils';
import { debounce } from 'Utils/gen';
import HelmetUtilities from 'Utils/helmetUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getRandomImage } from 'Utils/reviewUtils';
import { removeBodyScroll } from 'Utils/scrollUtils';
import {
	getCurrenciesMap,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getUser,
	getUserFetchStatus,
} from 'Utils/stateUtils';
import { getSelectorModalFromUrl, removePageQuery } from 'Utils/urlUtils';
import { openZendeskChatWidget } from 'Utils/zenchatUtils';
import type { TIntlAdapter } from 'I18n/types';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

import { fetchCurrencies } from 'Thunks/currency';
import { fetchUserDetails, signOut, updateAffiliateDetails } from 'Thunks/user';
import { changePage } from 'Actions/page';

import { ANALYTICS_EVENTS, ANALYTICS_PROPERTIES } from 'Constants/analytics';
import {
	CITIES_SITEMAP_PATH,
	PAGE_TYPE,
	PROFILE_PAGE_MODAL,
	QUERY_PARAM,
} from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LocalePickerWrapper = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LocalePickerWrapper' */ 'Components/common/LocalePickerWrapper'
		).then(mod => mod.LocalePickerWrapper),
	{ ssr: false },
);

const ProfilePageWrapper = styled.div`
	margin-bottom: 3.125rem;
	background: ${colors.WHITE};
	overflow: hidden;

	.core-modal-container {
		.popup-content {
			display: block;

			.modal-content {
				overflow-y: auto;
				height: 100%;
			}
		}
	}
`;

const ProfileHeader = styled.div`
	position: relative;
`;

const ProfileHeaderContent = styled.div`
	.logged-in-content {
		.logged-in-user {
			display: flex;
			justify-content: space-between;
			align-items: center;
		}

		.profile-picture {
			width: 4rem;
			height: 4rem;
			border-radius: 4rem;
			overflow: hidden;

			.user-image {
				width: 100%;
				height: 100%;
				position: relative;

				img {
					height: 100%;
					transform: translateX(-50%);
					left: 50%;
					position: absolute;
				}
			}
		}

		.user-info {
			.user-name {
				span {
					${getFontDetailsByLabel(TYPE_LABELS.HEADING_SMALL)};
				}
			}

			.user-email {
				margin-top: 0.25rem;

				span {
					color: ${colors.GREY_DS.G3};
					${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)};
				}
			}
		}
	}

	.logged-out-content {
		padding: 2rem 1rem;
		background: ${colors.GREY.FLOATING};

		.banner {
			display: flex;
			justify-content: flex-start;
			align-items: center;
			margin-bottom: 2rem;

			.gift-svg {
				margin-left: 1.75rem;

				svg {
					width: 5.375rem;
					height: 4.625rem;
				}
			}

			.gift-text {
				color: ${colors.GREY['22']};
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_REGULAR)};
			}
		}

		.login-banner {
		}
	}

	.core-loading-dots {
		margin: 2rem auto 0 !important;
		justify-content: center;
	}
`;

const ProfilePageBody = styled.div`
	padding: 2rem 1rem 5.25rem;

	.section-header {
		margin-bottom: 0.75rem;
		display: inline-block;
		${getFontDetailsByLabel(TYPE_LABELS.SUBHEADING_LARGE)};
	}

	> a {
		font-size: 0.625rem;
		text-decoration: none;
		color: ${colors.CHARCOAL};
	}

	.profile-page-item {
		display: flex;
		justify-content: space-between;
		align-items: center;

		a.left-side {
			text-decoration: none;
			color: ${colors.GREY_DS.G2};
		}

		.left-side {
			span {
				margin: 0.75rem 0;
				display: inline-block;
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			}
		}

		.right-side {
			display: flex;
			justify-content: center;
			align-items: center;

			span {
				margin: 0.75rem 0;
				display: inline-block;
				color: ${colors.GREY_DS.G2};
				${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_REGULAR)};
			}

			.down-arrow {
				width: 0.75rem;
				height: 0.75rem;
				flex-shrink: 0;
				margin-left: 0.25rem;
			}
		}

		&:first-child {
			padding-top: 0;
		}

		&.city {
			.right-side {
				a {
					color: ${colors.CHARCOAL};
					font-size: 0.625rem;
					cursor: pointer;
					text-decoration: none;
				}
			}
		}

		&.sign-out {
			.left-side {
				color: ${colors.GREY.BA};
				cursor: pointer;
				text-decoration: underline;
			}
		}

		&.bottom-item {
			justify-content: flex-start;

			span {
				color: ${colors.GREY_DS.G4};
				${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_SMALL)};
			}

			svg {
				width: 0.7813rem;
				height: 0.7813rem;
				fill: ${colors.PURPS};
				margin: 0 0.4688rem;
			}
		}
		&.delete-section {
			display: flex;
			justify-content: space-between;
		}
	}

	.help-section {
		padding: 2rem 0 1.25rem;
		margin: 1.25rem 0 2rem;
		border: 1px ${colors.GREY_DS.G6};
		border-style: solid none;

		.help-link {
			display: flex;

			a {
				color: ${colors.CHARCOAL};
				text-decoration: none;
				cursor: pointer;

				span {
					font-size: 0.7188rem;
				}
			}

			svg {
				margin-left: 0.625rem;
				width: 0.7813rem;
				height: 1.4063rem;
				fill: ${colors.GREY_DS.G3};
			}
		}
	}

	.profile-page-item {
		a {
			display: flex;
			justify-content: space-between;
			width: 100%;
		}
	}

	.legal-section {
		padding-bottom: 1.25rem;
		margin-bottom: 2rem;
		border-bottom: 1px solid ${colors.GREY_DS.G6};
	}

	.bottom-section {
		margin-top: 1rem;
	}

	.sign-out {
		.left-side {
			span {
				margin: 0;
			}
		}
	}
`;

const UserDetailsWrapper = styled.div`
	background: 'none';
	margin: 0;
	padding: 2rem 1.5rem;
	border-bottom: 1px solid ${colors.GREY_DS.G6};
`;

const rightSideContentStyles = css({
	paddingBottom: 'space.3',
});

type ProfilePageElementsProps = {
	params?: any;
	helmetFunctions?: any;
	citiesMap?: any;
	currentCity?: any;
	onMountDispatch?: (...args: any[]) => any;
	user?: any;
	onSignOut?: (...args: any[]) => any;
	languageCode?: string;
	currencyCode?: string;
	onUpdateAffiliateDetails?: (...args: any[]) => any;
	languages?: any[];
	currenciesMap?: any;
	onFetchUserDetails?: (...args: any[]) => any;
	cookies?: any;
	location?: any;
	isUserInfoLoading?: boolean;
	intl: TIntlAdapter;
};

type TConnectedProfilePageOwnProps = Pick<
	ProfilePageElementsProps,
	'citiesMap' | 'currentCity'
>;

type ProfilePageElementsState = any;

class ProfilePageElements extends React.Component<
	ProfilePageElementsProps,
	ProfilePageElementsState
> {
	trackAccountPageOptionClicked = undefined;

	state = {
		activeModal: PROFILE_PAGE_MODAL.NONE,
		isLocalePickerOpen: false,
		hasOpenedLocalePicker: false,
		activeTab: 'language' as TActiveTab,
	};

	async componentDidMount() {
		const {
			onFetchUserDetails,
			onMountDispatch,
			cookies,
			location,
			user,
			isUserInfoLoading,
		} = this.props;
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onMountDispatch({ cookies });
		// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
		onFetchUserDetails({ cookies });
		trackPageView({
			pageType: PAGE_TYPE.ACCOUNT,
			isUserLoggedIn: user && !isUserInfoLoading ? 'Yes' : 'No',
		});
		const modalToActivate = getSelectorModalFromUrl(location);
		if (modalToActivate) {
			const modal = String(modalToActivate).toUpperCase();
			if (
				modal === PROFILE_PAGE_MODAL.CURRENCY ||
				modal === PROFILE_PAGE_MODAL.LANGUAGE
			) {
				this.openLocalePicker(
					modal === PROFILE_PAGE_MODAL.LANGUAGE
						? 'language'
						: 'currency',
				);
			} else {
				removePageQuery(QUERY_PARAM.SELECTOR);
			}
		}
	}

	trackPageEventHandler = (eventName: any) => {
		if (!this.trackAccountPageOptionClicked) {
			return;
		}

		// @ts-expect-error TS(2349): This expression is not callable.
		this.trackAccountPageOptionClicked(eventName);
	};

	getUserFirstName = (name: any) => name.split(' ')[0];

	getLoginSection(user: any, isUserInfoLoading: boolean) {
		if (user) {
			return this.getLoggedInContent();
		}

		return !isUserInfoLoading ? (
			this.getLoggedOutContent()
		) : (
			<LoadingDots />
		);
	}

	getUserImage() {
		const {
			user: { name, imageUrl },
		} = this.props;

		return (
			<div className='user-image'>
				<img alt={name} src={imageUrl ?? getRandomImage(name)} />
			</div>
		);
	}

	getUserInfo() {
		const {
			user: { name, email },
		} = this.props;
		return (
			<div className='user-info'>
				<div className='user-name'>
					<span>{this.getUserFirstName(name)}</span>
				</div>
				<div className='user-email'>
					<span>{email}</span>
				</div>
			</div>
		);
	}

	getLoggedInContent() {
		return (
			<div className='logged-in-content'>
				<UserDetailsWrapper>
					<div className='logged-in-user'>
						{this.getUserInfo()}
						<div className='profile-picture'>
							{this.getUserImage()}
						</div>
					</div>
				</UserDetailsWrapper>
			</div>
		);
	}

	getLoggedOutContent() {
		const { user, intl } = this.props;
		return (
			<div className='logged-out-content'>
				<div className='banner'>
					<div className='gift-text'>
						{intl.t('LOGIN_MODAL.SUBTITLE')}
					</div>
					<div className='gift-svg'>
						<GiftSvg />
					</div>
				</div>
				<div className='login-banner'>
					<LoginWrapper user={user} />
				</div>
			</div>
		);
	}

	getWalletInfo() {
		const { user, params, intl } = this.props;
		const { lang } = params;
		if (!user) return null;

		return (
			<a href={`${lang ? '/[lang]' : ''}/profile/[profileTypePage]`}>
				<div className='profile-page-item wallet'>
					<div className='left-side'>
						<LSpan>{intl.t('UPP_TABS.CREDITS')}</LSpan>
					</div>
					<div className='right-side'>
						<div className='wallet-credits'>
							<span>{convertibleFormatPrice(user)}</span>
						</div>
					</div>
				</div>
			</a>
		);
	}

	getSavedCardsInfo = () => {
		const { user, intl } = this.props;
		const isDektop = PlatformUtils.isDesktop();
		if (!user || isDektop) return null;

		return (
			<div className='profile-page-item'>
				<a
					href={`/profile/saved-cards`}
					onClick={() => {
						trackEvent({
							eventName: 'Account Page Option Clicked',
							[ANALYTICS_PROPERTIES.SECTION_NAVIGATION_OPTION_TYPE]:
								'Saved Cards',
						});
					}}
				>
					<div className='left-side'>
						<LSpan>{intl.t('SAVED_CARDS.TITLE')}</LSpan>
					</div>

					<div className='right-side'>
						<span className={rightSideContentStyles}>
							<SavedCardCount />
						</span>
						<RightNoTailArrow className='down-arrow' />
					</div>
				</a>
			</div>
		);
	};

	getCityInfo() {
		const { currentCity, params, intl } = this.props;
		const { lang } = params;
		const cityName = currentCity
			? currentCity?.displayName
			: intl.t('SEARCH_BAR.SELECT');
		return (
			<div
				className='profile-page-item city'
				onClick={() =>
					this.trackPageEventHandler(
						ANALYTICS_EVENTS.PROFILE_PAGE.CITY,
					)
				}
			>
				<div className='left-side'>
					<span>{intl.t('PROFILE_PAGE.CITY')}</span>
				</div>
				<div className='right-side'>
					<Link
						href={`${lang ? '/[lang]' : ''}${CITIES_SITEMAP_PATH}`}
						as={`${lang ? `/${lang}` : ''}${CITIES_SITEMAP_PATH}`}
					>
						<span className={rightSideContentStyles}>
							{cityName}
						</span>
					</Link>
					<RightNoTailArrow className='down-arrow' />
				</div>
			</div>
		);
	}
	getAcounDeleteSection = () => {
		const { user, intl } = this.props;
		const isDektop = PlatformUtils.isDesktop();
		if (!user || isDektop) return null;
		return (
			<div className='profile-page-item'>
				<Link href={`/profile/account-settings`}>
					<div className='left-side'>
						<LSpan>{intl.t('SETTINGS')}</LSpan>
					</div>

					<div className='right-side'>
						<RightNoTailArrow className='down-arrow' />
					</div>
				</Link>
			</div>
		);
	};

	getSimpleLink(
		className: any,
		displayName: any,
		url: any,
		href: any,
		showRightArrow = false,
		onPress: any,
	) {
		return (
			<div className={`profile-page-item ${className}`} onClick={onPress}>
				<Link
					prefetch={false}
					href={href}
					as={url}
					className='simple-link'
					key={displayName}
				>
					<>
						<div className={'left-side'}>
							<span>{displayName}</span>
						</div>
						{showRightArrow && (
							<div className='right-side'>
								<RightNoTailArrow className='down-arrow' />
							</div>
						)}
					</>
				</Link>
			</div>
		);
	}

	getLogoutLink() {
		const { user, onSignOut, cookies, intl } = this.props;
		return (
			<Conditional if={user}>
				<div className='profile-page-item sign-out'>
					<div className='left-side'>
						<LSpan
							onClick={() => {
								this.trackPageEventHandler(
									ANALYTICS_EVENTS.PROFILE_PAGE.SIGN_OUT,
								);
								// @ts-expect-error TS(2722): Cannot invoke an object which is possibly 'undefin... Remove this comment to see the full error message
								onSignOut({ cookies });
							}}
						>
							{intl.t('UPP_TABS.SIGN_OUT')}
						</LSpan>
					</div>
				</div>
			</Conditional>
		);
	}

	getHelpSection = () => {
		const { intl } = this.props;
		return (
			<div className='help-section'>
				<LSpan className='section-header'>
					{intl.t('CMN_CONTACT.help')}
				</LSpan>
				<div
					className='profile-page-item'
					onClick={() =>
						this.trackPageEventHandler(
							ANALYTICS_EVENTS.PROFILE_PAGE.CHAT_WITH_US,
						)
					}
				>
					<a
						onClick={debounce(openZendeskChatWidget, 150)}
						rel='noopener noreferrer'
						className='left-side'
					>
						<div className='left-side'>
							<LSpan>{intl.t('CMN_CONTACT.chat')}</LSpan>
						</div>
						<div className='right-side'>
							<RightNoTailArrow className='down-arrow' />
						</div>
					</a>
				</div>
				<Link
					href='/help/'
					className='profile-page-item'
					onClick={() =>
						this.trackPageEventHandler(
							ANALYTICS_EVENTS.PROFILE_PAGE.FAQS,
						)
					}
				>
					<>
						<div className='left-side'>
							<LSpan>{intl.t('UPP_TABS.FAQ_SHORT')}</LSpan>
						</div>
						<div className='right-side'>
							<RightNoTailArrow className='down-arrow' />
						</div>
					</>
				</Link>
			</div>
		);
	};

	getLegalSection = (lang: any) => {
		const { intl } = this.props;
		return (
			<div className='legal-section'>
				<LSpan className='section-header'>
					{intl.t('UPP_TABS.LEGAL')}
				</LSpan>
				{this.getSimpleLink(
					'',
					intl.t('FT_PRIVACY_POLICY'),
					`${lang ? `/${lang}` : ''}/privacy-policy`,
					`${lang ? '/[lang]' : ''}/profile/privacy-policy`,
					true,
					() =>
						this.trackPageEventHandler(
							ANALYTICS_EVENTS.PROFILE_PAGE.PRIVACY_POLICY,
						),
				)}
				{this.getSimpleLink(
					'',
					intl.t('FT_TERMS_USE'),
					`${lang ? `/${lang}` : ''}/terms-of-use`,
					`${lang ? '/[lang]' : ''}/terms-of-use`,
					true,
					() =>
						this.trackPageEventHandler(
							ANALYTICS_EVENTS.PROFILE_PAGE.TERMS_OF_USAGE,
						),
				)}
			</div>
		);
	};

	getBottomSection = () => {
		const { intl } = this.props;
		return (
			<div className='bottom-section'>
				<div className='profile-page-item bottom-item'>
					<span>Headout Inc.</span>
				</div>
				<div className='profile-page-item bottom-item'>
					<LSpan>{intl.t('FT_MADE_WITH_LOVE_IN_HEADOUT')}</LSpan>
				</div>
			</div>
		);
	};

	getChangeCurrency = () => {
		const { currencyCode, currentCity, intl } = this.props;
		if (!currentCity) {
			return null;
		}
		let defaultCurrencyCode;
		if (!currencyCode) {
			defaultCurrencyCode = getDefaultCurrency(currentCity)?.code;
		}
		const currentCurrencyCode = currencyCode || defaultCurrencyCode;
		return (
			<div
				className='profile-page-item'
				onClick={this.changeCurrencyOnClick}
			>
				<div className='left-side'>
					<span>{intl.t('CURRENCY')}</span>
				</div>
				{currentCurrencyCode ? (
					<div className='right-side'>
						<span className={rightSideContentStyles}>
							{currentCurrencyCode}
						</span>
						<RightNoTailArrow className='down-arrow' />
					</div>
				) : null}
			</div>
		);
	};

	getChangeLanguage = () => {
		const { languages, languageCode, intl } = this.props;
		return (
			<div
				className='profile-page-item'
				onClick={this.changeLanguageOnClick}
			>
				<div className='left-side'>
					<LSpan>{intl.t('LANGUAGE')}</LSpan>
				</div>

				<Conditional if={languages}>
					<div className='right-side'>
						<span className={rightSideContentStyles}>
							{
								// @ts-expect-error TS(2532): Object is possibly 'undefined'.
								languages.find(
									({ code }) => code === languageCode,
								)?.displayName
							}
						</span>
						<RightNoTailArrow className='down-arrow' />
					</div>
				</Conditional>
			</div>
		);
	};

	openLocalePicker = (tab: TActiveTab) => {
		this.setState({
			isLocalePickerOpen: true,
			hasOpenedLocalePicker: true,
			activeTab: tab,
		});
		removeBodyScroll(true);
	};

	closeLocalePicker = () => {
		removePageQuery(QUERY_PARAM.SELECTOR);
		this.setState({ isLocalePickerOpen: false });
		removeBodyScroll(false);
	};

	changeCurrencyOnClick = () => {
		this.trackPageEventHandler(ANALYTICS_EVENTS.PROFILE_PAGE.CURRENCY);
		this.openLocalePicker('currency');
	};

	changeLanguageOnClick = () => {
		this.trackPageEventHandler(ANALYTICS_EVENTS.PROFILE_PAGE.LANGUAGE);
		this.openLocalePicker('language');
	};

	render() {
		const {
			user,
			cookies,
			helmetFunctions,
			params,
			isUserInfoLoading,
			intl,
		} = this.props;
		const { lang } = params;

		return (
			<ProfilePageWrapper className='profile-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<ProfileHeader className='profile-header'>
					<ProfileHeaderContent className='profile-header-content'>
						{this.getLoginSection(user, Boolean(isUserInfoLoading))}
					</ProfileHeaderContent>
				</ProfileHeader>
				<ProfilePageBody className='profile-page-body'>
					<LSpan className='section-header'>
						{user
							? intl.t('UPP_TABS.MY_ACCOUNT')
							: intl.t('UPP_TABS.SETTINGS')}
					</LSpan>
					{user ? (
						<div
							className='profile-page-item bookings-link'
							onClick={() =>
								this.trackPageEventHandler(
									ANALYTICS_EVENTS.PROFILE_PAGE.MY_BOOKINGS,
								)
							}
						>
							<a
								href={`${
									lang ? `/${lang}` : ''
								}/profile/${'booking'}`}
								className='simple-link'
							>
								<div className='left-side'>
									<span>
										{intl.t('UPP_TABS.RESERVATIONS')}
									</span>
								</div>
								<div className='right-side'>
									<RightNoTailArrow className='down-arrow' />
								</div>
							</a>
						</div>
					) : null}
					{this.getCityInfo()}
					{this.getChangeLanguage()}
					{this.getChangeCurrency()}
					{this.getWalletInfo()}
					{this.getSavedCardsInfo()}
					{this.getAcounDeleteSection()}

					{this.getHelpSection()}
					{this.getLegalSection(lang)}
					{user ? (
						this.getLogoutLink()
					) : (
						<>
							<SocialMedia />
							{this.getBottomSection()}
						</>
					)}
				</ProfilePageBody>
				<Conditional if={this.state.hasOpenedLocalePicker}>
					<LocalePickerWrapper
						variant={'MOBILE'}
						isOpen={this.state.isLocalePickerOpen}
						defaultActiveTab={this.state.activeTab}
						onClose={this.closeLocalePicker}
						location={this.props.location}
						paramLang={params.lang || 'en'}
					/>
				</Conditional>
			</ProfilePageWrapper>
		);
	}
}

const mapStateToProps = (
	state: any,
	ownProps: TConnectedProfilePageOwnProps,
) => ({
	languageCode: getCurrentLanguageCode(state),
	currencyCode: getCurrentCurrency(state),
	citiesMap: ownProps.citiesMap,
	currentCity: ownProps.currentCity,
	user: getUser(state),
	languages: state?.languageStore?.languages || {},
	currenciesMap: getCurrenciesMap(state) || {},
	isUserInfoLoading: getUserFetchStatus(state),
});

const mapDispatchToProps = (dispatch: any) => ({
	// @ts-expect-error TS(7031): Binding element 'cookies' implicitly has an 'any' ... Remove this comment to see the full error message
	onMountDispatch({ cookies }) {
		dispatch(changePage(PAGE_TYPE.ACCOUNT));
		dispatch(fetchUserDetails({ cookies }));
		dispatch(fetchCurrencies());
	},
	onSignOut: ({ cookies }: any) => {
		// @ts-expect-error TS(2554): Expected 0 arguments, but got 1.
		dispatch(signOut({ cookies }));
	},
	onUpdateAffiliateDetails: (val: any) => {
		dispatch(updateAffiliateDetails(val));
	},
	onFetchUserDetails: ({ cookies }: any) => {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const ProfilePageWithIntl = (props: Omit<ProfilePageElementsProps, 'intl'>) => {
	const intl = useIntlAdapter();
	return <ProfilePageElements {...props} intl={intl} />;
};

const ConnectedProfilePage = (ownProps: any) => {
	const stateProps = useAppSelector((state: any) =>
		mapStateToProps(state, ownProps),
	);
	const dispatch = useAppDispatch();
	const dispatchProps = useMemo(
		() => mapDispatchToProps(dispatch),
		// eslint-disable-next-line react-hooks/exhaustive-deps
		[dispatch],
	);
	return (
		<ProfilePageWithIntl {...ownProps} {...stateProps} {...dispatchProps} />
	);
};

const ProfilePage = (props: any) => {
	const citiesMap = useZStore(getZCitiesMap);
	const currentCity = useZStore(getZCurrentCity);

	return (
		<ConnectedProfilePage
			{...props}
			citiesMap={citiesMap}
			currentCity={currentCity}
		/>
	);
};

export default withCookies(ProfilePage);
