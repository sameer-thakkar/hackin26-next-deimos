import React, { Fragment } from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Link, withRouter } from 'react-router';
import { Cookies, withCookies } from 'react-cookie';
import EnvUtils from 'Utils/envUtils';
import CityUtils from 'Utils/cityUtils';
import StateUtils from 'Utils/stateUtils';
import UrlUtils from 'Utils/urlUtils';
import Analytics from 'Utils/analytics';
import { COOKIE, PAGE_TYPES, PROFILE_PAGE_MODAL } from 'Constants/constants';
import { changePage } from 'Actions/page';
import { fetchCurrencies } from 'Thunks/currency';
import { fetchUserDetails, signOut, updateAffiliateDetails } from 'Thunks/user';
import asMobileServerPage from 'Server/mobile/asMobileServerPage';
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
import locationSVG from '../../../static/svg/tour-list-page.svg';
import bookingPageSvg from '../../../static/svg/mobile/booking-page.svg';
import profilePageSvg from '../../../static/svg/profile-page.svg';
import socialSvg from '../../../static/svg/social.svg';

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
		location: PropTypes.object.isRequired,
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
		if (!EnvUtils.isServer()) onMountDispatch({ cookies });
		onFetchUserDetails({ cookies });
		Analytics.sendPageView({ pageType: PAGE_TYPES.PROFILE_PAGE });
		const modalToActivate = UrlUtils.getSelectorModalFromUrl(location);
		if (modalToActivate) {
			const modal = String(modalToActivate).toUpperCase();
			if (Object.values(PROFILE_PAGE_MODAL).includes(modal)) {
				this.setState({
					activeModal: modal,
				});
			} else {
				UrlUtils.removePageQuery('selector');
			}
		}
	}

	getCrossIconSvg = () => (
		<EmbedSVG path={bookingPageSvg} symbolID='cross-icon' />
	);

	getLoginSection(user, cookies) {
		const isLoggedInCookie = cookies.get(COOKIE.IS_LOGGED_IN);
		if (user) {
			return this.getLoggedInContent();
		}
		return !isLoggedInCookie ? this.getLoggedOutContent() : <LoadingDots />;
	}

	getDefaultUserImage = () => (
		<EmbedSVG path={profilePageSvg} symbolID='defaultUserImage' />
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

	getFlyerSvg = () => <EmbedSVG path={profilePageSvg} symbolID='flyer' />;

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
		return user ? (
			<div className='profile-page-item wallet'>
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
		return currentCity ? (
			<div className='profile-page-item city'>
				<div className='left-side'>
					<span>City</span>
				</div>
				<div className='right-side'>
					<Link to={'/cities'}>
						<span>{currentCity.get('displayName')}</span>
					</Link>
					<EmbedSVG
						className='down-arrow'
						path={locationSVG}
						symbolID='right-no-tail-arrow'
					/>
				</div>
			</div>
		) : null;
	}

	getSimpleLink(className, displayName, url) {
		return (
			<div className={`profile-page-item ${className}`}>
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
					path={locationSVG}
					symbolID='right-no-tail-arrow'
				/>
			</div>
		</div>
	);

	getSocialMediaLinks = () => (
		<div className='social-media-links'>
			<a
				className='footer-tc-content icon-text'
				href='https://www.facebook.com/headoutapp'
				rel='noopener noreferrer'
				target='_blank'
				title='Headout - Facebook'
			>
				<EmbedSVG
					className='icon facebook-logo'
					path={socialSvg}
					symbolID='fb-logo'
				/>
			</a>
			<a
				className='footer-tc-content icon-text'
				href='https://twitter.com/headout'
				rel='noopener noreferrer'
				target='_blank'
				title='Headout - Twitter'
			>
				<EmbedSVG
					className='icon twitter-logo'
					path={socialSvg}
					symbolID='twitter-logo'
				/>
			</a>
			<a
				className='footer-tc-content icon-text'
				href='https://instagram.com/headoutApp'
				rel='noopener noreferrer'
				target='_blank'
				title='Headout - Instagram'
			>
				<EmbedSVG
					className='icon instagram-logo'
					path={socialSvg}
					symbolID='instagram-logo'
				/>
			</a>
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
					path={profilePageSvg}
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
							path={locationSVG}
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
							path={locationSVG}
							symbolID='right-no-tail-arrow'
						/>
					</div>
				</Conditional>
			</div>
		);
	};

	changeCurrencyOnClick = () => {
		UrlUtils.changePageQuery({
			selector: PROFILE_PAGE_MODAL.CURRENCY.toLowerCase(),
		});
		this.setState({ activeModal: PROFILE_PAGE_MODAL.CURRENCY });
	};

	changeLanguageOnClick = () => {
		UrlUtils.changePageQuery({
			selector: PROFILE_PAGE_MODAL.LANGUAGE.toLowerCase(),
		});
		this.setState({ activeModal: PROFILE_PAGE_MODAL.LANGUAGE });
	};

	deactivateModal = () => {
		UrlUtils.removePageQuery('selector');
		this.setState({ activeModal: PROFILE_PAGE_MODAL.NONE });
	};

	priceMarkupOnClick = () => {
		const { user } = this.props;
		if (user) {
			const { affiliateDetails } = user;
			if (affiliateDetails && affiliateDetails.markUpEnabled) {
				UrlUtils.changePageQuery({
					selector: PROFILE_PAGE_MODAL.MARKUP.toLowerCase(),
				});
				this.setState({
					activeModal: PROFILE_PAGE_MODAL.MARKUP,
				});
			}
		}
	};

	render() {
		const { user, cookies } = this.props;
		return (
			<div className='profile-page-wrapper'>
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
								'profile/bookings',
						  )
						: null}
					{this.getPriceMarkupLink()}
					{this.getWalletInfo()}
					{this.getLogoutLink()}
					{this.getHelpSection()}
					{this.getSocialMediaLinks()}
					{this.getSimpleLink(
						'bottom-item',
						'Privacy Policy',
						'/privacy-policy',
					)}
					{this.getSimpleLink(
						'bottom-item',
						'Terms of Use',
						'/terms-of-use',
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

export default withRouter(withCookies(ProfilePage));
