import React from 'react';
import PropTypes from 'prop-types';
import Link from 'next/link';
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
import Logo from './logo';
import EmbedSvg from 'Components/core/common/embedSVG';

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

	componentName = 'footer';

	socialSvg = require('Static/svg/social.svg');

	render() {
		const { landingUrl, city, host, location } = this.props;
		const { citiesModalOpen, CitiesExpandedModal } = this.state;
		const citiesMap = city.get('citiesMap');
		const currentCityCode = city.get('currentCityCode');
		const isNonHeadoutWhitelabelHost = isNonHeadoutWhitelabel({ host: 'www.localhost.com' });
		if (isNonHeadoutWhitelabelHost || host.startsWith('book.')) {
			return null;
		}
		return (
			<div
				className='footer-fullWidth'
				itemScope
				itemType='https://schema.org/Organization'
			>
				<div className='footer'>
					<div className='footer-left'>
						<Logo clickUrl={landingUrl || '/'}  host={host} location={location} />
						<Conditional if={showPoweredByLogo({ host: 'www.localhost.com' })}>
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
							<svg
								className='icon svg-heart'
								xmlns='http://www.w3.org/2000/svg'
								version='1.1'
								width='18'
								height='18'
								viewBox='0 0 18 18'
							>
								<path
									d='m 14.551321,1.997663 c -2.520093,-1.33006004
									-5.1785456,0.0333 -5.5513206,1.81749 -0.372776,
									-1.78414 -3.031269,-3.14751004 -5.551321,-1.81749 -3.35905704,1.77282
									-4.678687,8.05106 5.551321,14.53832 10.2300066,-6.48726 8.9103766,-12.7655 5.5513206,-14.53832 z'
								/>
							</svg>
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
					</div>
					<Conditional if={!isWhitelabel({ host: 'www.localhost.com' })}>
						<div className='cities'>
							<div className='footer-heading'>
								<LSpan>{strings.FOOTER.HEADING.CITIES}</LSpan>
							</div>
							<div>
								<Link href='/cities/new-york'>New York</Link>
							</div>
							<div>
								<Link href='/cities/las-vegas'>Las Vegas</Link>
							</div>
							<div>
								<Link href='/cities/rome'>Rome</Link>
							</div>
							<div>
								<Link href='/cities/paris'>Paris</Link>
							</div>
							<div>
								<Link href='/cities/london'>London</Link>
							</div>
							<div>
								<Link href='/cities/dubai'>Dubai</Link>
							</div>
							<div>
								<Link href='/cities/barcelona'>Barcelona</Link>
							</div>
							<div>
								<Link href='/cities'>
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
								href='/about-us'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.FT_ABOUT_HEADOUT}
							</Link>
						</div>
						<div>
							<Link
								href='/help'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.HELP_PAGE.HELP}
							</Link>
						</div>
						<div>
							<Link
								href='/careers'
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_CAREERS}
							</Link>
						</div>
						<div>
							<Link
								href='https://blog.headout.com/'
								rel='noreferrer noopener'
								target='_blank'
							>
								{strings.FT_BLOG}
							</Link>
						</div>
						<div>
							<Link
								href='/privacy-policy'
								rel='nofollow noreferrer noopener'
								target='_blank'
							>
								{strings.FT_PRIVACY_POLICY}
							</Link>
						</div>
						<div>
							<Link
								href='/terms-of-use'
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
									itemProp='sameAs'
									className='footer-tc-content icon-text'
									href='https://twitter.com/Headout_App'
									rel='noopener noreferrer'
									target='_blank'
									title='Headout - Twitter'
								>
									<EmbedSvg
										className='icon twitter-logo'
										path={this.socialSvg}
										symbolID='twitter'
									/>
								</a>
								<a
									itemProp='sameAs'
									className='footer-tc-content icon-text'
									href='https://www.facebook.com/headoutapp'
									rel='noopener noreferrer'
									target='_blank'
									title='Headout - Facebook'
								>
									<EmbedSvg
										className='icon facebook-logo'
										path={this.socialSvg}
										symbolID='facebook'
									/>
								</a>
								<a
									itemProp='sameAs'
									className='footer-tc-content icon-text'
									href='https://www.pinterest.com/headoutapp'
									rel='noopener noreferrer'
									target='_blank'
									title='Headout - Pinterest'
								>
									<EmbedSvg
										className='icon pinterest-logo'
										path={this.socialSvg}
										symbolID='pinterest'
									/>
								</a>
								<a
									itemProp='sameAs'
									className='footer-tc-content icon-text'
									href='https://instagram.com/headoutApp'
									rel='noopener noreferrer'
									target='_blank'
									title='Headout - Instagram'
								>
									<EmbedSvg
										className='icon instagram-logo'
										path={this.socialSvg}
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
