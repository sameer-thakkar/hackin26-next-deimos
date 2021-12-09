import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
import {
	Container,
	ContainerItem,
	getFontDetailsByLabel,
	Link,
} from '@headout/aer';
import { getApiString, getLocationObjectFromRouter } from 'Utils/urlUtils';
import {
	getBooking,
	getCurrentCity,
	getCurrentCityCode,
	getCurrentPage,
	getDomainConfig,
	getHost,
	getItineraryProductId,
	getProduct,
	getUserLandingUrl,
} from 'Utils/stateUtils';
import { trackEvent } from 'Utils/analytics';
import CheckoutFlowStageDisplay from 'Components/desktop/checkoutFlowStageDisplay';
import HeaderLoginBox from './headerLoginBox';
import Logo from 'Containers/common/logo';
import BookingFlowInactivityBanner from 'Components/common/bookingFlowInactivityBanner';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { HelpIcon } from 'Assets/svg/header';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';
import styled from 'styled-components';

const HeaderElementSection = styled.div`
	display: flex;
	margin-left: 0.6rem;
	cursor: pointer;
	padding: 0.9rem 1.2rem 1.1rem;
	position: relative;
	background: ${colors.WHITE};
	align-items: center;
	justify-content: center;

	.descriptionIcon {
		width: 1.6em;
		height: 1.6em;
	}

	.elementText {
		color: ${colors.GREY['66']};
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_MEDIUM)};
		margin-left: 0.4rem;
	}

	.no-margin {
		margin-left: 0;
	}

	&:hover {
		background: ${colors.GREY['F8']};
		border-radius: 0.4rem;
	}

	.helpIcon {
		width: 1.6rem;
		height: 1.6rem;
	}
`;

const CheckoutHeader = styled.div`
	.core-loading-dots {
		margin: 0 0 0 24px !important;
	}
`;

class BookingFlowHeaderElement extends React.Component {
	getFeedClickUrl = () => {
		const {
			currentCityCode,
			landingUrl,
			host,
			currentCity,
			lang,
		} = this.props;
		if (landingUrl) {
			return landingUrl;
		}
		if (host.startsWith('book.')) {
			return `//${host.replace('book.', 'www.')}`;
		}
		if (currentCityCode) {
			return currentCity?.urlSlugs?.[getApiString(lang)];
		}
		return '/';
	};

	render() {
		const {
			product: { id, name, urlSlugs },
			location,
			host,
			loginConfig: { showWrapper },
			showHelpLink,
			isConfirmationStage,
			booking: { instantCheckout },
		} = this.props;
		return (
			<CheckoutHeader
				id='checkout-header'
				className='border-b-default border-b border-chalk sticky z-full w-full bg-white min-width-1248'
				style={{ top: 0, zIndex: 999 }}
			>
				<Container
					justify='between'
					align='center'
					maxWidth={1248}
					minWidth={1248}
					tailwind='py-2.75 ml-auto mr-auto w-full'
				>
					<ContainerItem id='header-left-section' width='1/6'>
						<ContainerItem id='header-logo-section'>
							<Logo
								clickUrl={this.getFeedClickUrl()}
								whitewash={false}
							/>
						</ContainerItem>
					</ContainerItem>
					<ContainerItem width='1/2' tailwind='ml-3'>
						<Conditional
							if={!isConfirmationStage && !instantCheckout}
						>
							<CheckoutFlowStageDisplay
								id={id}
								location={location}
								productName={name}
								host={host}
								urlSlugs={urlSlugs}
							/>
						</Conditional>
					</ContainerItem>
					<ContainerItem
						id='header-right-section'
						width='1/3'
						tailwind='ml-3'
					>
						<Container
							align='center'
							justify='end'
							tailwind='w-full'
						>
							<Conditional if={showHelpLink}>
								<ContainerItem>
									<Link
										prefetch={false}
										href={'/help'}
										as={'/help'}
										passHref
									>
										<a
											onClick={() =>
												trackEvent({
													eventName:
														'Help Navbar Button Clicked',
												})
											}
											target='_blank'
										>
											<HeaderElementSection>
												<HelpIcon className='h-2.5 w-2 inline' />
												<span className='elementText'>
													{strings.HELP}
												</span>
											</HeaderElementSection>
										</a>
									</Link>
								</ContainerItem>
							</Conditional>
							<Conditional if={showWrapper}>
								<ContainerItem>
									<HeaderLoginBox checkoutFlow={true} />
								</ContainerItem>
							</Conditional>
						</Container>
					</ContainerItem>
				</Container>
				<BookingFlowInactivityBanner />
			</CheckoutHeader>
		);
	}
}

BookingFlowHeaderElement.propTypes = {
	showHeader: PropTypes.bool,
	location: PropTypes.object.isRequired,
	host: PropTypes.string.isRequired,
	landingUrl: PropTypes.string,
	product: PropTypes.object.isRequired,
	currentPage: PropTypes.string.isRequired,
	currentCityCode: PropTypes.string,
	currentCity: PropTypes.object.isRequired,
	currentCityPhoneNumber: PropTypes.string,
	loginConfig: PropTypes.object.isRequired,
	showHelpLink: PropTypes.bool.isRequired,
	productTags: PropTypes.array,
	isConfirmationStage: PropTypes.bool,
};

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const { id, lang = 'en' } = query;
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
		currentCityCode: getCurrentCityCode(state),
		currentCity: getCurrentCity(state),
		lang,
		currentCityPhoneNumber: getCurrentCity(state)
			? getCurrentCity(state)?.phoneNumber
			: '+1 347-897-0100',
		loginConfig: getDomainConfig(state)?.['login'],
		showHelpLink: getDomainConfig(state)?.['showHelpLink'],
	};
};

const BookingFlowHeader = withRouter(
	connect(mapStateToProps, null)(BookingFlowHeaderElement),
);

export default BookingFlowHeader;
