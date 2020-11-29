import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import styled from 'styled-components';
import { getLocationObjectFromRouter, getWebPathString } from 'Utils/urlUtils';
import {
	getCitiesMap,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentCurrency,
	getCurrentLanguageCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getLanguages,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import { Container, ContainerItem, Link } from '@headout/aer';
import HeaderLoginBoxWrapper from './headerLoginBoxWrapper';
import Logo from '../common/logo';
import { strings } from 'Constants/strings';
import { isExternalWhitelabel, isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import Conditional from 'Components/common/conditional';
import fonts from 'Static/typography/fonts';
import colors from 'Static/typography/colors';
import HoverLink from 'Components/desktop/hoverLink';
import LanguageSelector from 'Containers/desktop/languageSelector';
import CurrencySelector from 'Containers/desktop/currencySelector';
import { ChevronDown } from 'Assets/svg/tourListPage';
import LSpan from 'Components/common/localizedTags/localizedSpan';
import { AppIconSvg } from 'Assets/svg/header';

const StyledText = styled.span`
	font-size: 1.6em;
	font-family: ${fonts.AVENIR};
	color: ${colors.GREY['44']};
`;

class HeaderElements extends React.Component {
	getFeedClickUrl = () => {
		const { currentCityCode, landingUrl, host } = this.props;
		if (landingUrl) {
			return landingUrl;
		}
		if (host.startsWith('book.')) {
			return `//${host.replace('book.', 'www.')}`;
		}
		if (currentCityCode) {
			return `/cities/${getWebPathString(currentCityCode)}`;
		}
		return '/';
	};

	getCurrencyLanguageText = () => {
		const {
			currencyCode,
			languageCode,
			citiesMap,
			currentCityCode,
			languages,
		} = this.props;
		if (!citiesMap || !languages) return null;
		const currencyText =
			currencyCode ||
			citiesMap.getIn([currentCityCode, 'country', 'currency', 'code']) ||
			'USD';
		const languageText =
			languages
				.find(({ code }) => code === languageCode)
				?.get('displayName') || strings.LANGUAGE;
		return (
			<div className='currency-dropdown'>
				<LSpan>
					{languageText} / {currencyText}
				</LSpan>
				<ChevronDown />
			</div>
		);
	};

	getAppText = () => (
		<div className='app-dropdown'>
			<LSpan>{strings.CMN_DOWNLOAD_APP}</LSpan>
			<AppIconSvg />
		</div>
	);

	render() {
		const {
			host,
			showDownloadHeadoutApp,
			paramLang,
			location,
			query,
			nonBookingFlow,
			minimal,
			noLangSupport,
		} = this.props;
		return (
			<div
				id='checkout-header'
				className='border-b border-chalk sticky z-full w-full bg-white min-width-1048'
				style={{ top: 0, zIndex: 999 }}
			>
				<Container
					justify='between'
					align='center'
					maxWidth={1248}
					minWidth={1048}
					tailwind='py-2.5 ml-auto mr-auto w-full'
				>
					<ContainerItem id='header-left-section' width='1/6'>
						<ContainerItem id='header-logo-section'>
							<Logo
								clickUrl={this.getFeedClickUrl()}
								whitewash={false}
							/>
						</ContainerItem>
					</ContainerItem>
					<div
						className='header-wrapper minimal-header-second-row'
						id='header-right-section'
						width='1/3'
						tailwind='ml-3'
					>
						<div
							className='header'
							align='center'
							justify='end'
							tailwind='w-full'
						>
							<div className='header-second-row'>
								<div className='right align-items-center'>
									<Conditional
										if={!isNonHeadoutWhitelabel({ host })}
									>
										<ContainerItem>
											<Link
												prefetch={false}
												href='/help'
												target='_blank'
											>
												<StyledText>
													{strings.HELP_PAGE.HELP}
												</StyledText>
											</Link>
										</ContainerItem>
									</Conditional>
									<Conditional
										if={
											nonBookingFlow &&
											minimal &&
											!noLangSupport
										}
									>
										<HoverLink
											className={
												'header-element-wrapper block currency-div extra-settings-popup-div currency-popup-div align-center'
											}
											text={this.getCurrencyLanguageText()}
											isLink={false}
										>
											<div className='content-wrapper display-flex'>
												<LanguageSelector
													location={location}
													query={query}
													paramLang={paramLang}
												/>
												<div className='spacing' />
												<CurrencySelector
													location={location}
													query={query}
													paramLang={paramLang}
												/>
											</div>
										</HoverLink>
									</Conditional>
									<Conditional
										if={
											showDownloadHeadoutApp &&
											nonBookingFlow &&
											minimal
										}
									>
										<HoverLink
											className={
												'header-element-wrapper block app-div extra-settings-popup-div app-popup-div align-center'
											}
											text={this.getAppText()}
											isLink={true}
											to={`${
												paramLang ? `/${paramLang}` : ''
											}/app`}
											href={`${
												paramLang ? `/[lang]` : ''
											}/app`}
										/>
									</Conditional>
									<Conditional
										if={!isExternalWhitelabel({ host })}
									>
										<div className='header-element-wrapper block '>
											<HeaderLoginBoxWrapper
												showWishlist={false}
												ignoreWishList
											/>
										</div>
									</Conditional>
								</div>
							</div>
						</div>
					</div>
				</Container>
			</div>
		);
	}
}

HeaderElements.propTypes = {
	host: PropTypes.string.isRequired,
	landingUrl: PropTypes.string,
	currentCityCode: PropTypes.string,
	currentCityPhoneNumber: PropTypes.string,
	ignoreWishList: PropTypes.bool,
	nonBookingFlow: PropTypes.bool,
	minimal: PropTypes.bool,
	noLangSupport: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const {
		router: { query, pathname, asPath },
	} = ownProps;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const { lang: paramLang } = query;
	return {
		location,
		query,
		paramLang,
		host: getHost(state),
		landingUrl: getUserLandingUrl(state),
		currentPage: getCurrentPage(state),
		currentCityCode: getCurrentCityCode(state),
		currentCityPhoneNumber: getCurrentCity(state)
			? getCurrentCity(state).get('phoneNumber')
			: '+1 347-897-0100',
		showDownloadHeadoutApp: getDomainConfig(state, [
			'showDownloadHeadoutApp',
		]),
		languages: getLanguages(state),
		citiesMap: getCitiesMap(state),
		languageCode: getCurrentLanguageCode(state),
		currencyCode: getCurrentCurrency(state),
	};
};

const Header = withRouter(connect(mapStateToProps, null)(HeaderElements));

export default Header;
