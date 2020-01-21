import React from 'react';
import PropTypes from 'prop-types';
import { Link } from 'react-router';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { List } from 'immutable/dist/immutable';
import Conditional from 'Components/core/common/conditional';
import LSpan from 'Components/core/common/localizedTags/localizedSpan';
import { constructImgixSourceUrl, getPoweredByLogo } from 'Constants/logo';
import { strings } from 'Constants/strings';
import StateUtils from 'Utils/stateUtils';
import {
	isNonHeadoutWhitelabel,
	isWhitelabel,
	showPoweredByLogo,
} from 'Utils/hostUtils';
import Logo from '../common/logo';
import profilePageSvg from '../../../static/svg/profile-page';
import socialSvg from '../../../static/svg/social.svg';
import EmbedSVG from 'Components/core/common/embedSVG';

class FooterElements extends React.PureComponent {
	static propTypes = {
		city: PropTypes.object.isRequired,
		host: PropTypes.string.isRequired,
		currentPage: PropTypes.string.isRequired,
		landingUrl: PropTypes.string,
		currentCityCode: PropTypes.string,
		cookies: PropTypes.instanceOf(Cookies).isRequired,
		cityCodes: PropTypes.instanceOf(List).isRequired,
	};

	state = { citiesModalOpen: false, CitiesExpandedModal: null };

	getShowMoreText = () => {
		const citiesCount = this.props.cityCodes.size - 7;
		return `+${citiesCount} more`;
	};

	socialSvg = require('../../../static/svg/social.svg');

	render() {
		const { landingUrl, city, host } = this.props;
		const { citiesModalOpen, CitiesExpandedModal } = this.state;
		const citiesMap = city.get('citiesMap');
		const currentCityCode = city.get('currentCityCode');
		const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host });
		if (isNonHeadoutWhitelabelHost || host.startsWith('book.')) {
			return null;
		}
		return (
			<div className='footer-fullWidth' itemScope>
				<div className='footer'>
					<div className='footer-left'>
						<Logo clickUrl={landingUrl || '/'} />
						<Conditional if={showPoweredByLogo({ host })}>
							<div className='powered-by-logo-image-wrapper'>
								<img
									src={constructImgixSourceUrl(
										getPoweredByLogo(),
									)}
									className='powered-by-logo-image'
								/>
							</div>
						</Conditional>
						<div className='headout-description'>
							<span>{strings.FT_HEADOUT_EXPERIENCE}</span>
						</div>

						<div className='made-with-love'>
							<LSpan className='text'>
								{strings.FT_MADE_WITH_LOVE_IN_HEADOUT.firstHalf}
							</LSpan>
							<EmbedSVG
								className='heart-svg'
								path={profilePageSvg}
								symbolID='heart'
							/>
							<LSpan className='text'>
								{
									strings.FT_MADE_WITH_LOVE_IN_HEADOUT
										.secondHalf
								}
							</LSpan>
						</div>
						<div className='headout-copyright'>
							<p>&copy; Headout Inc.</p>
						</div>

						<div className='headout-address'>
							<div className='address-block'>
								Headout,Inc.
								<br />
								1501 Broadway, 12th Floor, Suite 12036, New
								York, NY 10036
							</div>

							<div className='address-block'>
								Headout UK Ltd
								<br />
								14 Grays Inn Road, London, WC1X 8HN, UK
							</div>

							<div className='address-block'>
								Headout Technologies - FZE
								<br />
								DSO-THUB-1D-FXD-175,Dubai Silicon Oasis, Dubai,
								UAE
							</div>
						</div>
					</div>
					<Conditional if={!isWhitelabel({ host })}>
						<div className='cities'>
							<div className='footer-heading'>
								<LSpan>{strings.FOOTER.HEADING.CITIES}</LSpan>
							</div>
							<div>
								<Link to='/cities/new-york'>New York</Link>
							</div>
							<div>
								<Link to='/cities/las-vegas'>Las Vegas</Link>
							</div>
							<div>
								<Link to='/cities/rome'>Rome</Link>
							</div>
							<div>
								<Link to='/cities/paris'>Paris</Link>
							</div>
							<div>
								<Link to='/cities/london'>London</Link>
							</div>
							<div>
								<Link to='/cities/dubai'>Dubai</Link>
							</div>
							<div>
								<Link to='/cities/barcelona'>Barcelona</Link>
							</div>
							<div>
								<Link to='/cities'>
									{this.getShowMoreText()}
								</Link>
							</div>
							{citiesModalOpen && CitiesExpandedModal ? (
								<CitiesExpandedModal
									currentCityCode={currentCityCode}
									citiesMap={citiesMap}
									isOpen={citiesModalOpen}
									onCloseClick={() =>
										this.setState({
											citiesModalOpen: false,
										})
									}
								/>
							) : null}
						</div>
					</Conditional>
					<div className='about-us'>
						<div className='footer-heading'>
							<LSpan>{strings.CMN_ABOUT_US}</LSpan>
						</div>
						<div>
							<Link
								to='/about-us'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.FT_ABOUT_HEADOUT}
							</Link>
						</div>
						<div>
							<Link
								to='/help'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.HELP_PAGE.HELP}
							</Link>
						</div>
						<div>
							<Link
								to='/careers'
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_CAREERS}
							</Link>
						</div>
						<div>
							<Link
								to='https://blog.headout.com/'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.FT_BLOG}
							</Link>
						</div>
						<div>
							<Link
								to='/privacy-policy'
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_PRIVACY_POLICY}
							</Link>
						</div>
						<div>
							<Link
								to='/terms-of-use'
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_TERMS_USE}
							</Link>
						</div>
					</div>
					<div className='footer-right'>
						<div className='footer-heading'>
							<LSpan>{strings.CMN_CONTACT.text}</LSpan>
						</div>
						{/*
							<LSpan>{strings.FT_CONTACT_EMAIL}:</LSpan>
							<div className='headout-phone'>
								<span>+120 123-456 456</span>
							</div>
							<div className='headout-email'>
								<a href='mailto:support@headout.com'>support@headout.com</a>
							</div>
						*/}
						<div className='footer-table'>
							<div className='footer-table-column hang-out-with-us col-xs-12 col-md-6'>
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
										symbolID='twitter'
									/>
								</a>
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
										symbolID='facebook'
									/>
								</a>
								<a
									className='footer-tc-content icon-text'
									href='https://www.pinterest.com/headoutapp'
									rel='noopener noreferrer'
									target='_blank'
									title='Headout - Pinterest'
								>
									<EmbedSVG
										className='icon pinterest-logo'
										path={socialSvg}
										symbolID='pinterest'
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
										symbolID='instagram'
									/>
								</a>
							</div>
						</div>
					</div>
				</div>
			</div>
		);
	}
}

const mapStateToProps = (state, _ownProps) => ({
	city: state.get('city'),
	host: StateUtils.getHost(state),
	landingUrl: StateUtils.getUserLandingUrl(state),
	cityCodes: StateUtils.getDiscoverableCityCodes(state),
	currentPage: state.get('page').get('currentPage'),
	currentCityCode: state.get('city').get('currentCityCode'),
});

const mapDispatchToProps = _dispatch => ({});

const Footer = withCookies(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(FooterElements),
);

export default Footer;
