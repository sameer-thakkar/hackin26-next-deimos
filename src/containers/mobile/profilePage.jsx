import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Link from 'next/link';
import withCookies from 'HOC/withCookies';
import CityUtils from 'Utils/cityUtils';
import StateUtils from 'Utils/stateUtils';
import {
	changePageQuery,
	getSelectorModalFromUrl,
	removePageQuery,
} from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import {
	COOKIE,
	PAGE_TYPES,
	PROFILE_PAGE_MODAL,
	PROFILE_PAGE_TAB,
	QUERY_PARAM,
} from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchUserDetails, signOut, updateAffiliateDetails } from 'Thunks/user';
import Modal from 'Components/core/common/modal';
import EmbedSVG from 'Components/core/common/embedSVG';
import CurrencySelector from 'Containers/mobile/currencySelector';
import LanguageSelector from 'Containers/mobile/languageSelector';
import AffiliatesPreferences from 'Components/desktop/AffiliatesPreferences';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';
import LoadingDots from 'Components/core/common/loadingDots';
import HelmetUtilities from 'Utils/helmetUtils';
import LocationSVG from 'Static/svg/tour-list-page.svg';
import BookingPageSvg from 'Static/svg/mobile/booking-page.svg';
import ProfilePageSvg from 'Static/svg/profile-page.svg';
import SocialMedia from 'Components/core/common/socialMedia';
import Gen from 'Utils/gen';

class ProfilePageElements extends React.PureComponent {
	static propTypes = {
		citiesMap: PropTypes.object,
		currentCity: PropTypes.object,
		onMountDispatch: PropTypes.func,
		user: PropTypes.object,
		onSignOut: PropTypes.func,
		languageCode: PropTypes.string,
		currencyCode: PropTypes.string,
		onUpdateAffiliateDetails: PropTypes.func.isRequired,
		languageMap: PropTypes.object,
		currenciesMap: PropTypes.object,
		onFetchUserDetails: PropTypes.func.isRequired,
		cookies: PropTypes.object,
		location: PropTypes.object,
	};

	state = {
		activeModal: PROFILE_PAGE_MODAL.NONE,
	};

	componentDidMount() {
		const {
			onFetchUserDetails,
			onMountDispatch,
			cookies,
			location,
		} = this.props;
		onMountDispatch({ cookies });
		onFetchUserDetails({ cookies });
		Analytics.sendPageView({ pageType: PAGE_TYPES.PROFILE_PAGE });
		const modalToActivate = getSelectorModalFromUrl(location);
		const { pathname, query, asPath } = location;
		if (modalToActivate) {
			const modal = String(modalToActivate).toUpperCase();
			if (Object.values(PROFILE_PAGE_MODAL).includes(modal)) {
				this.setState({
					activeModal: modal,
				});
			} else {
				removePageQuery(pathname, asPath, query, QUERY_PARAM.SELECTOR);
			}
		}
	}

	getCrossIconSvg = () => (
		<EmbedSVG path={BookingPageSvg} symbolID='cross-icon' />
	);

	getLoginSection(user, cookies) {
		const isSignedInCookie = cookies.get(COOKIE.IS_SIGNED_IN);
		if (user) {
			return this.getLoggedInContent();
		}
		return !isSignedInCookie ? this.getLoggedOutContent() : <LoadingDots />;
	}

	getDefaultUserImage = () => (
		<EmbedSVG path={ProfilePageSvg} symbolID='defaultUserImage' />
	);

	getUserImage() {
		const {
			user: { name, imageUrl },
		} = this.props;
		return (
			<div className='user-image'>
				{imageUrl ? (
					<img alt={name} src={imageUrl} />
				) : (
					this.getDefaultUserImage()
				)}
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
					<span>{name}</span>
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
				<div className='profile-picture'>{this.getUserImage()}</div>
				{this.getUserInfo()}
			</div>
		);
	}

	getFlyerSvg = () => <EmbedSVG path={ProfilePageSvg} symbolID='flyer' />;

	getLoggedOutContent() {
		const { user } = this.props;
		return (
			<div className='logged-out-content'>
				<div className='flyer-banner'>
					<div className='flyer-svg'>{this.getFlyerSvg()}</div>
					<div className='flyer-text'>
						{strings.LOGIN_MODAL.SUBTITLE}
					</div>
				</div>
				<div className='login-banner'>
					<LoginWrapper user={user} />
				</div>
			</div>
		);
	}

	getWalletInfo() {
		const { user, params } = this.props;
		const { lang } = params;
		if (!user) return null;
		const { walletCredits, walletCurrency } = user;
		return (
			<Link
				href={`${lang ? '/[lang]' : ''}/profile/[profileTypePage]`}
				as={`${lang ? `/${lang}` : ''}/profile/${
					PROFILE_PAGE_TAB.CREDITS
				}`}
			>
				<a>
					<div className='profile-page-item wallet'>
						<div className='left-side'>
							<LSpan>{strings.UPP_TABS.CREDITS}</LSpan>
						</div>
						<div className='right-side'>
							<div className='wallet-credits'>
								<span>
									{Gen.formatPrice(
										walletCredits,
										walletCurrency,
									)}
								</span>
							</div>
						</div>
					</div>
				</a>
			</Link>
		);
	}

	getCityInfo() {
		const { currentCity, params } = this.props;
		const { lang } = params;
		return currentCity ? (
			<div className='profile-page-item city'>
				<div className='left-side'>
					<span>City</span>
				</div>
				<div className='right-side'>
					<Link
						href={`${lang ? '/[lang]' : ''}/cities`}
						as={`${lang ? `/${lang}` : ''}/cities`}
					>
						<a>
							<span>{currentCity.get('displayName')}</span>
						</a>
					</Link>
					<EmbedSVG
						className='down-arrow'
						path={LocationSVG}
						symbolID='right-no-tail-arrow'
					/>
				</div>
			</div>
		) : null;
	}

	getSimpleLink(className, displayName, url, href) {
		return (
			<div className={`profile-page-item ${className}`}>
				<Link prefetch={false} href={href} as={url}>
					<a className={'left-side'} key={displayName}>
						<span>{displayName}</span>
					</a>
				</Link>
			</div>
		);
	}

	getLogoutLink() {
		const { user, onSignOut, cookies } = this.props;
		return (
			<Conditional if={user}>
				<div className='profile-page-item sign-out'>
					<div className='left-side'>
						<LSpan onClick={() => onSignOut({ cookies })}>
							{strings.UPP_TABS.SIGN_OUT}
						</LSpan>
					</div>
				</div>
			</Conditional>
		);
	}

	getHelpSection = () => (
		<div className='help-section'>
			<div className='help-desc'>
				<LSpan>{strings.PROFILE_PAGE.HELP_SECTION.DESC}</LSpan>
			</div>
			<div className='help-link'>
				<a href='/help' className='left-side'>
					<LSpan>{strings.PROFILE_PAGE.HELP_SECTION.LINK}</LSpan>
				</a>
				<EmbedSVG
					className='help-arrow'
					path={LocationSVG}
					symbolID='right-no-tail-arrow'
				/>
			</div>
		</div>
	);

	getBottomSection = () => (
		<Fragment>
			<div className='profile-page-item bottom-item'>
				<span>&copy; Headout Inc.</span>
			</div>
			<div className='profile-page-item bottom-item'>
				<LSpan>{strings.FT_MADE_WITH_LOVE_IN_HEADOUT.firstHalf}</LSpan>
				<EmbedSVG
					className='heart-svg'
					path={ProfilePageSvg}
					symbolID='heart'
				/>
				<LSpan className='text'>
					{strings.FT_MADE_WITH_LOVE_IN_HEADOUT.secondHalf}
				</LSpan>
			</div>
		</Fragment>
	);

	getCurrencySelectorModal() {
		return (
			<Modal
				open={this.state.activeModal === PROFILE_PAGE_MODAL.CURRENCY}
				contentClassName='confirmation-popup-content currency-popup-content'
			>
				<div className='modal-content'>
					<CurrencySelector deactivateModal={this.deactivateModal} />
				</div>
			</Modal>
		);
	}

	getLanguageSelectorModal() {
		return (
			<Modal
				open={this.state.activeModal === PROFILE_PAGE_MODAL.LANGUAGE}
				contentClassName='confirmation-popup-content language-popup-content'
			>
				<div className='modal-content'>
					<LanguageSelector deactivateModal={this.deactivateModal} />
				</div>
			</Modal>
		);
	}

	getPriceMarkupModal() {
		const { user, onUpdateAffiliateDetails, currenciesMap } = this.props;
		const { activeModal } = this.state;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				return (
					<Modal
						open={activeModal === PROFILE_PAGE_MODAL.MARKUP}
						contentClassName='confirmation-popup-content'
					>
						<div className='modal-content'>
							<div
								className='cross-icon'
								onClick={this.deactivateModal}
							>
								{this.getCrossIconSvg()}
							</div>
							<AffiliatesPreferences
								user={user}
								updateAffiliateDetails={
									onUpdateAffiliateDetails
								}
								currenciesMap={currenciesMap}
							/>
						</div>
					</Modal>
				);
			}
		}
		return null;
	}

	getPriceMarkupLink = () => {
		const { user } = this.props;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				return (
					<div className='profile-page-item'>
						<div className='left-side'>
							<span onClick={this.priceMarkupOnClick}>
								Price Markup
							</span>
						</div>
					</div>
				);
			}
		}
		return null;
	};

	getChangeCurrency = () => {
		const { currencyCode, currentCity } = this.props;
		if (!currentCity) {
			return null;
		}
		let defaultCurrencyCode;
		if (!currencyCode) {
			defaultCurrencyCode = CityUtils.getDefaultCurrency(currentCity);
		}
		const currentCurrencyCode = currencyCode || defaultCurrencyCode;
		return (
			<div
				className='profile-page-item'
				onClick={this.changeCurrencyOnClick}
			>
				<div className='left-side'>
					<span>Currency</span>
				</div>
				{currentCurrencyCode ? (
					<div className='right-side'>
						<span>{currentCurrencyCode}</span>
						<EmbedSVG
							className='down-arrow'
							path={LocationSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				) : null}
			</div>
		);
	};

	getChangeLanguage = () => {
		const { languageMap, languageCode } = this.props;
		return (
			<div
				className='profile-page-item'
				onClick={this.changeLanguageOnClick}
			>
				<div className='left-side'>
					<span>Language</span>
				</div>
				<Conditional if={languageMap}>
					<div className='right-side'>
						<span>
							{languageMap.get(languageCode).get('displayName')}
						</span>
						<EmbedSVG
							className='down-arrow'
							path={LocationSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				</Conditional>
			</div>
		);
	};

	changeCurrencyOnClick = () => {
		const { query, asPath, pathname } = this.props.location;
		changePageQuery(pathname, asPath, query, {
			[QUERY_PARAM.SELECTOR]: PROFILE_PAGE_MODAL.CURRENCY.toLowerCase(),
		});
		this.setState({ activeModal: PROFILE_PAGE_MODAL.CURRENCY });
	};

	changeLanguageOnClick = () => {
		const { query, asPath, pathname } = this.props.location;
		changePageQuery(pathname, asPath, query, {
			[QUERY_PARAM.SELECTOR]: PROFILE_PAGE_MODAL.LANGUAGE.toLowerCase(),
		});
		this.setState({ activeModal: PROFILE_PAGE_MODAL.LANGUAGE });
	};

	deactivateModal = () => {
		const { query, asPath, pathname } = this.props.location;
		removePageQuery(pathname, asPath, query, QUERY_PARAM.SELECTOR);
		this.setState({ activeModal: PROFILE_PAGE_MODAL.NONE });
	};

	priceMarkupOnClick = () => {
		const { user, location } = this.props;
		const { query, asPath, pathname } = location;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				changePageQuery(pathname, asPath, query, {
					[QUERY_PARAM.SELECTOR]: PROFILE_PAGE_MODAL.MARKUP.toLowerCase(),
				});
				this.setState({
					activeModal: PROFILE_PAGE_MODAL.MARKUP,
				});
			}
		}
	};

	render() {
		const { user, cookies, helmetFunctions, params } = this.props;
		const { lang } = params;
		return (
			<div className='profile-page-wrapper'>
				<HelmetUtilities {...helmetFunctions} />
				<div className='profile-header'>
					<div className='profile-header-content'>
						{this.getLoginSection(user, cookies)}
					</div>
				</div>
				<div className='profile-page-body'>
					{this.getCityInfo()}
					{this.getChangeCurrency()}
					{this.getChangeLanguage()}
					{user
						? this.getSimpleLink(
								'bookings-link',
								strings.UPP_TABS.RESERVATIONS,
								`${lang ? `/${lang}` : ''}/profile/${
									PROFILE_PAGE_TAB.BOOKING
								}`,
								`${
									lang ? '/[lang]' : ''
								}/profile/[profileTypePage]`,
						  )
						: null}
					{this.getPriceMarkupLink()}
					{this.getWalletInfo()}
					{this.getLogoutLink()}
					{this.getHelpSection()}
					<SocialMedia />
					{this.getSimpleLink(
						'bottom-item',
						'Privacy Policy',
						`${lang ? `/${lang}` : ''}/privacy-policy`,
						`${lang ? '/[lang]' : ''}/profile/privacy-policy`,
					)}
					{this.getSimpleLink(
						'bottom-item',
						'Terms of Use',
						`${lang ? `/${lang}` : ''}/terms-of-use`,
						`${lang ? '/[lang]' : ''}/profile/terms-of-use`,
					)}
					{this.getBottomSection()}
				</div>
				{this.getPriceMarkupModal()}
				{this.getCurrencySelectorModal()}
				{this.getLanguageSelectorModal()}
			</div>
		);
	}
}

const mapStateToProps = state => ({
	languageCode: StateUtils.getCurrentLanguageCode(state),
	currencyCode: StateUtils.getCurrentCurrency(state),
	citiesMap: StateUtils.getCitiesMap(state),
	currentCity: StateUtils.getCurrentCity(state),
	user: StateUtils.getUser(state),
	languageMap: state.getIn(['languageStore', 'languageMap']) || new Map(),
	currenciesMap: StateUtils.getCurrenciesMap(state) || new Map(),
});

const mapDispatchToProps = dispatch => ({
	onMountDispatch({ cookies }) {
		dispatch(changePage(PAGE_TYPES.PROFILE_PAGE));
		dispatch(fetchUserDetails({ cookies }));
		dispatch(fetchCurrencies());
	},
	onSignOut: ({ cookies }) => {
		dispatch(signOut({ cookies }));
	},
	onUpdateAffiliateDetails: val => {
		dispatch(updateAffiliateDetails(val));
	},
	onFetchUserDetails: ({ cookies }) => {
		dispatch(fetchUserDetails({ cookies }));
	},
});

const connectProfilePage = connect(mapStateToProps, mapDispatchToProps);

const ProfilePage = connectProfilePage(ProfilePageElements);

export default withCookies(ProfilePage);
