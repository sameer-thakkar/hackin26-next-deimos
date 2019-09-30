import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import EnvUtils from 'Utils/envUtils';
import CityUtils from 'Utils/cityUtils';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import { COOKIE, PAGE_TYPES } from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchUserDetails, signOut, updateAffiliateDetails } from 'Thunks/user';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
import Modal from 'Components/core/common/modal';
import EmbedSVG from 'Components/core/common/embedSVG';
import FriendsInvite from 'Components/common/friendsInvite';
import CurrencySelector from 'Components/core/common/currencySelector';
import LanguageSelector from 'Components/core/common/languageSelector';
import AffiliatesPreferences from 'Components/desktop/AffiliatesPreferences';
import { strings } from 'Constants/strings';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import LoginWrapper from 'Components/common/loginWrapper';
import Conditional from 'Components/core/common/conditional';
import LoadingDots from 'Components/core/common/loadingDots';

const PROFILE_PAGE_POPUPS = {
	EARN_CREDITS: 'EARN_CREDITS',
	ASK_FOR_LOGIN: 'ASK_FOR_LOGIN',
	CHANGE_CURRENCY: 'CHANGE_CURRENCY',
	CHANGE_LANGUAGE: 'CHANGE_LANGUAGE',
	PRICE_MARKUP: 'PRICE_MARKUP',
};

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
		cookies: PropTypes.instanceOf(Cookies).isRequired,
	};

	state = {
		whichPopupOpen: 'NONE',
	};

	componentDidMount() {
		const { onFetchUserDetails, onMountDispatch, cookies } = this.props;
		if (!EnvUtils.isServer()) onMountDispatch({ cookies });
		onFetchUserDetails({ cookies });
		Analytics.sendPageView({ pageType: PAGE_TYPES.PROFILE_PAGE });
	}

	getCrossIconSvg = () => (
		<EmbedSVG path={this.bookingPageSvg} symbolID='cross-icon' />
	);

	getPiggyBankSvg = () => (
		<EmbedSVG path={this.profilePageSvg} symbolID='piggy-bank' />
	);

	getPriceMarkupSvg = () => (
		<EmbedSVG path={this.profilePageSvg} symbolID='price-markup' />
	);

	getLoginSection(user, cookies) {
		const isLoggedInCookie = cookies.get(COOKIE.IS_LOGGED_IN);
		if (user) {
			return this.getLoggedInContent();
		}
		return !isLoggedInCookie ? this.getLoggedOutContent() : <LoadingDots />;
	}

	getDefaultUserImage() {
		const xlinkHref =
			'/static/svg/mobile/profile-page.svg#defaultUserImage';
		return (
			<svg viewBox='0 0 448 448' xmlns='http://www.w3.org/2000/svg'>
				<use xlinkHref={xlinkHref} />
			</svg>
		);
	}

	getUserImage() {
		const { name, imageUrl } = this.props.user;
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
		const { name, email } = this.props.user;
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

	getFlyerSvg() {
		const xlinkHref = '/static/svg/mobile/profile-page.svg#flyer';
		return (
			<svg viewBox='0 0 243 158' xmlns='http://www.w3.org/2000/svg'>
				<use xlinkHref={xlinkHref} />
			</svg>
		);
	}

	getLoggedOutContent() {
		const { user } = this.props;
		return (
			<div className='logged-out-content'>
				<div className='flyer-banner'>
					<div className='flyer-svg'>{this.getFlyerSvg()}</div>
					<div className='flyer-text'>
						Unlock wallet, additional cashback offers and more
						features on signing in.
					</div>
				</div>
				<div className='login-banner'>
					<LoginWrapper user={user} />
				</div>
			</div>
		);
	}

	getWalletInfo() {
		const { user } = this.props;
		return this.props.user ? (
			<div className='one-link wallet'>
				<div className='left-side'>
					<span>Wallet</span>
				</div>
				<div className='right-side'>
					<div className='wallet-credits'>
						<span>{`${user.getIn([
							'walletCurrency',
							'localSymbol',
						])} ${user.get('walletCredits')}`}</span>
					</div>
				</div>
			</div>
		) : null;
	}

	getCityInfo() {
		const { currentCity } = this.props;
		const cityInfo = currentCity ? (
			<div className='one-link city'>
				<div className='left-side'>
					<span>City</span>
				</div>
				<div className='right-side'>
					<div className='city-change'>
						<Link to={'/cities'}>
							<span>{currentCity.get('displayName')}</span>
						</Link>
						<EmbedSVG
							className='currency-down-arrow'
							path={this.locationSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				</div>
			</div>
		) : null;
		return cityInfo;
	}

	getSimpleLink(displayName, url) {
		return (
			<div className='one-link'>
				<Link to={url} className={'left-side'} key={displayName}>
					<span>{displayName}</span>
				</Link>
			</div>
		);
	}

	getLogoutLink() {
		const { user, onSignOut, cookies } = this.props;
		return (
			<Conditional if={user}>
				<div className='one-link sign-out'>
					<div className='left-side'>
						<LSpan onClick={() => onSignOut({ cookies })}>
							{strings.UPP_TABS.SIGN_OUT}
						</LSpan>
					</div>
				</div>
			</Conditional>
		);
	}

	getHelpSection() {
		return (
			<div className='help-section'>
				<div className='help-desc'>
					<LSpan>{strings.PROFILE_PAGE.HELP_SECTION.DESC}</LSpan>
				</div>
				<div className='help-link'>
					<Link to='/help' className='left-side'>
						<LSpan>{strings.PROFILE_PAGE.HELP_SECTION.LINK}</LSpan>
					</Link>
					<EmbedSVG
						className='help-arrow'
						path={this.locationSVG}
						symbolID='right-no-tail-arrow'
					/>
				</div>
			</div>
		);
	}

	getFooter() {
		return (
			<div className='profile-page-footer'>
				<div className='flying-zeplin' />
				<div className='headout-text'>
					<span>Headout Inc</span>
				</div>
				<div className='cityline-illustration' />
			</div>
		);
	}

	getReferralToken() {
		const { user } = this.props;
		if (user) {
			return user.get('referralToken');
		}
		return '';
	}

	getChangeCurrencyModal() {
		return (
			<Modal
				open={
					this.state.whichPopupOpen ===
					PROFILE_PAGE_POPUPS.CHANGE_CURRENCY
				}
				contentClassName='confirmation-popup-content currency-popup-content'
			>
				<div className='invite-popup-content'>
					<div
						className='cross-icon'
						onClick={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					>
						{this.getCrossIconSvg()}
					</div>
					<CurrencySelector
						onChange={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					/>
				</div>
			</Modal>
		);
	}

	getChangeLanguageModal() {
		return (
			<Modal
				open={
					this.state.whichPopupOpen ===
					PROFILE_PAGE_POPUPS.CHANGE_LANGUAGE
				}
				contentClassName='confirmation-popup-content language-popup-content'
			>
				<div className='invite-popup-content'>
					<div
						className='cross-icon'
						onClick={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					>
						{this.getCrossIconSvg()}
					</div>
					<LanguageSelector
						onChange={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					/>
				</div>
			</Modal>
		);
	}

	getEarnCreditsModal() {
		const { user } = this.props;
		const referralToken = this.getReferralToken();
		return (
			<Modal
				open={
					this.state.whichPopupOpen ===
					PROFILE_PAGE_POPUPS.EARN_CREDITS
				}
				contentClassName='confirmation-popup-content'
			>
				<div className='invite-popup-content'>
					<div
						className='cross-icon'
						onClick={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					>
						{this.getCrossIconSvg()}
					</div>
					<div className='title-content'>
						<LSpan>
							{strings.PROFILE_PAGE.INVITE_SECTION.INVITE_FRIENDS}
						</LSpan>
					</div>
					<div className='piggy-bank-wrapper'>
						{this.getPiggyBankSvg()}
					</div>
					<div className='invite-text'>
						<LSpan>
							{strings.PROFILE_PAGE.INVITE_SECTION.TEXT}
						</LSpan>
					</div>
					<div className='horizontal-line' />
					<div className='invite-title'>
						<LSpan>
							{strings.PROFILE_PAGE.INVITE_SECTION.TITLE}
						</LSpan>
					</div>
					<div className='invite-link'>
						<span>{referralToken || '- - - - - -'}</span>
					</div>
					<div className='horizontal-line' />
					<FriendsInvite referralToken={referralToken} user={user} />
				</div>
			</Modal>
		);
	}

	getAskForLoginModal() {
		const { user } = this.props;
		const { whichPopupOpen } = this.state;
		return (
			<Modal
				open={whichPopupOpen === PROFILE_PAGE_POPUPS.ASK_FOR_LOGIN}
				contentClassName='confirmation-popup-content'
			>
				<div className='ask-for-login-wrapper'>
					<div
						className='cross-icon'
						onClick={() =>
							this.setState({ whichPopupOpen: 'NONE' })
						}
					>
						{this.getCrossIconSvg()}
					</div>
					<div className='top-image'>
						<img
							alt='facebook-graphics'
							src='https://cdn-imgix.headout.com/assets/images/views/new-user-credits/happy-alex.png'
						/>
					</div>
					<div className='bold-heading'>
						<span>Login to start inviting</span>
					</div>
					<div className='sub-heading'>
						<span>
							No fees, sale alerts, personal recommendation and
							faster checkout.
						</span>
					</div>
					<div
						className='facebook-button'
						onClick={() =>
							this.setState({ whichPopupOpen: 'EARN_CREDITS' })
						}
					>
						<LoginWrapper user={user} />
					</div>
					<div className='facebook-promise'>
						<span>We promise we won't post to your timeline</span>
					</div>
				</div>
			</Modal>
		);
	}

	getEarnCredits = () => (
		<div className='one-link'>
			<div className='left-side'>
				<LSpan onClick={this.earnCreditsOnClick}>
					{strings.UPP_TABS.CREDITS}
				</LSpan>
			</div>
		</div>
	);

	getPriceMarkupModal() {
		const { user, onUpdateAffiliateDetails, currenciesMap } = this.props;
		const { whichPopupOpen } = this.state;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				return (
					<Modal
						open={
							whichPopupOpen === PROFILE_PAGE_POPUPS.PRICE_MARKUP
						}
						contentClassName='confirmation-popup-content'
					>
						<div className='invite-popup-content'>
							<div
								className='cross-icon'
								onClick={() =>
									this.setState({ whichPopupOpen: 'NONE' })
								}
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
					<div className='one-link'>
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
			<div className='one-link' onClick={this.changeCurrencyOnClick}>
				<div className='left-side'>
					<span>Currency</span>
				</div>
				{currentCurrencyCode ? (
					<div className='right-side'>
						<span>{currentCurrencyCode}</span>
						<EmbedSVG
							className='currency-down-arrow'
							path={this.locationSVG}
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
			<div className='one-link' onClick={this.changeLanguageOnClick}>
				<div className='left-side'>
					<span>Language</span>
				</div>
				<Conditional if={languageMap}>
					<div className='right-side'>
						<span>
							{languageMap.get(languageCode).get('displayName')}
						</span>
						<EmbedSVG
							className='currency-down-arrow'
							path={this.locationSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				</Conditional>
			</div>
		);
	};

	changeCurrencyOnClick = () => {
		this.setState({ whichPopupOpen: PROFILE_PAGE_POPUPS.CHANGE_CURRENCY });
	};

	changeLanguageOnClick = () => {
		this.setState({ whichPopupOpen: PROFILE_PAGE_POPUPS.CHANGE_LANGUAGE });
	};

	earnCreditsOnClick = () => {
		const { user } = this.props;
		if (user) {
			this.setState({ whichPopupOpen: PROFILE_PAGE_POPUPS.EARN_CREDITS });
		} else {
			this.setState({
				whichPopupOpen: PROFILE_PAGE_POPUPS.ASK_FOR_LOGIN,
			});
		}
	};

	priceMarkupOnClick = () => {
		const { user } = this.props;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				this.setState({
					whichPopupOpen: PROFILE_PAGE_POPUPS.PRICE_MARKUP,
				});
			}
		}
	};

	locationSVG = require('Static/svg/tour-list-page.svg');

	bookingPageSvg = require('Static/svg/mobile/booking-page.svg');

	profilePageSvg = require('Static/svg/mobile/profile-page.svg');

	render() {
		const { user, cookies } = this.props;
		return (
			<div className='profile-page-wrapper'>
				<div className='profile-header'>
					<div className='profile-header-content'>
						{this.getLoginSection(user, cookies)}
					</div>
				</div>
				<div className='profile-page-links'>
					{this.getCityInfo()}
					{this.getChangeCurrency()}
					{this.getChangeLanguage()}
					{user
						? this.getSimpleLink(
								strings.UPP_TABS.RESERVATIONS,
								'profile/bookings',
						  )
						: null}
					{this.getPriceMarkupLink()}
					{this.getWalletInfo()}
					{this.getSimpleLink('Terms of use', '/terms-of-use')}
					{this.getSimpleLink('Privacy Policy', '/privacy-policy')}
					{this.getLogoutLink()}
					{this.getHelpSection()}
				</div>
				{this.getPriceMarkupModal()}
				{this.getChangeCurrencyModal()}
				{this.getChangeLanguageModal()}
				{this.getAskForLoginModal()}
				{this.getFooter()}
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
	currenciesMap: state.getIn(['currencies', 'currenciesMap']) || new Map(),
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

const getTitle = () => 'Headout: Profile Page';
/* eslint-disable max-len */
const getMetaDescription = () =>
	'Hand-picked experiences that you can browse & book on Headout in  New York, Las Vegas, San Francisco, Los Angeles, Dubai, Abu Dhabi, London, Orlando, Hawaii, Paris, Rome, Amsterdam, Barcelona, Madrid,. ✔ Best Price Guaranteed  ✔ No hidden fees/taxes ✔ Last-minute deals ✔ User reviews ✔ Hassle-free booking process ✔ 24x7 Customer Support';
/* eslint-enable max-len */
const getCanonicalUrl = () => `${UrlUtils.getBaseUrl()}/profile`;

const isNoIndex = () => true;

const fetchData = ({ store, req, cookies }) =>
	store.dispatch(fetchUserDetails({ req, cookies }));

const connectProfilePage = connect(
	mapStateToProps,
	mapDispatchToProps,
);
const asProfileServerPage = asMobileServerPage({
	isNoIndex,
	getTitle,
	getMetaDescription,
	getCanonicalUrl,
	preRender: fetchData,
});

const ProfilePage = asProfileServerPage(
	connectProfilePage(ProfilePageElements),
);

export default withCookies(ProfilePage);
