import React from 'react';
import PropTypes from 'prop-types';
import { withRouter } from 'react-router';
import { connect } from 'react-redux';
import { getWebPathString } from 'Utils/urlUtils';
import StateUtils from 'Utils/stateUtils';
import {
	Container,
	ContainerItem,
	Link,
	TextBlock as Text,
} from '@headout/aer';
import CheckoutFlowStageDisplay from 'Components/desktop/checkoutFlowStageDisplay';
import HeaderLoginBoxWrapper from 'Containers/desktop/headerLoginBoxWrapper';
import Logo from 'Containers/common/logo';
import { strings } from 'Constants/strings';
import { isExternalWhitelabel, isNonHeadoutWhitelabel } from 'Utils/hostUtils';
import Conditional from 'Components/core/common/conditional';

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

	render() {
		const {
			product: { id, name },
			location,
			host,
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
						<CheckoutFlowStageDisplay
							tourId={id}
							location={location}
							productName={name}
							host={host}
						/>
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
							<Conditional if={!isNonHeadoutWhitelabel({ host })}>
								<ContainerItem>
									<Link prefetch={false} href='/help' target='_blank'>
										<Text size='2' color='davy-grey'>
											{strings.HELP_PAGE.HELP}
										</Text>
									</Link>
								</ContainerItem>
							</Conditional>
							<Conditional if={!isExternalWhitelabel({ host })}>
								<ContainerItem>
									<HeaderLoginBoxWrapper
										showWishlist={false}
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
	currentCityPhoneNumber: PropTypes.string,
};

const mapStateToProps = (state, ownProps) => ({
	location: ownProps.location,
	host: StateUtils.getHost(state),
	landingUrl: StateUtils.getUserLandingUrl(state),
	product: StateUtils.getProduct(state, ownProps.params.id),
	currentPage: StateUtils.getCurrentPage(state),
	currentCityCode: StateUtils.getCurrentCityCode(state),
	currentCityPhoneNumber: StateUtils.getCurrentCity(state)
		? StateUtils.getCurrentCity(state).get('phoneNumber')
		: '+1 347-897-0100',
});

const Header = withRouter(connect(mapStateToProps, null)(HeaderElements));

export default Header;
