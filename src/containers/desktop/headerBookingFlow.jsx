import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { connect } from 'react-redux';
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
	isDiscountedFutureProductType,
} from 'Utils/stateUtils';
import {
	Container,
	ContainerItem,
	Link,
	TextBlock as Text,
} from '@headout/aer';
import CheckoutFlowStageDisplay from 'Components/desktop/checkoutFlowStageDisplay';
import HeaderLoginBoxWrapper from './headerLoginBoxWrapper';
import Logo from '../common/logo';
import { strings } from 'Constants/strings';
import Conditional from 'Components/common/conditional';
import { HelpIcon } from 'Assets/svg/header';

class HeaderElements extends React.Component {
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
			return currentCity.getIn(['urlSlugs', getApiString(lang)]);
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
			isGiftCreditProduct,
			isSelfCreditProduct,
			isConfirmationStage,
			isSingleVariantDiscountedFuture,
			isDiscountedFutures,
			booking: { instantCheckout },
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
								isGiftCreditProduct={isGiftCreditProduct}
								isSelfCreditProduct={isSelfCreditProduct}
								isDiscountedFutures={isDiscountedFutures}
								isSingleVariantDiscountedFuture={
									isSingleVariantDiscountedFuture
								}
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
										href='/help'
										target='_blank'
									>
										<Text size='2' color='davy-grey mr-1.5'>
											<HelpIcon className='h-2.5 w-2 mr-1 inline' />
											{strings.HELP_PAGE.HELP}
										</Text>
									</Link>
								</ContainerItem>
							</Conditional>
							<Conditional if={showWrapper}>
								<ContainerItem>
									<HeaderLoginBoxWrapper
										checkoutFlow={true}
									/>
								</ContainerItem>
							</Conditional>
						</Container>
					</ContainerItem>
				</Container>
			</div>
		);
	}
}

HeaderElements.propTypes = {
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
	isSelfCreditProduct: PropTypes.bool,
	isGiftCreditProduct: PropTypes.bool,
	isConfirmationStage: PropTypes.bool,
	isSingleVariantDiscountedFuture: PropTypes.bool,
	isDiscountedFutures: PropTypes.bool,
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
			? getCurrentCity(state).get('phoneNumber')
			: '+1 347-897-0100',
		loginConfig: getDomainConfig(state, ['login']),
		showHelpLink: getDomainConfig(state, ['showHelpLink']),
		isDiscountedFutures: isDiscountedFutureProductType(state),
	};
};

const Header = withRouter(connect(mapStateToProps, null)(HeaderElements));

export default Header;
