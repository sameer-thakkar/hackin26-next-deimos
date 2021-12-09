import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import { BOOKING_FLOW_STAGE, QUERY_PARAM } from 'Constants/constants';
import { strings } from 'Constants/strings';
import {
	Container,
	ContainerItem,
	Icon,
	TextBlock as Text,
} from '@headout/aer';
import chevron from 'Static/svg/desktop/chevron.svg';
import chevronGallery from 'Static/svg/desktop/chevron-gallery.svg';
import { truncateToWord } from 'Utils/stringUtils';
import { getDomainConfig, getPricing } from 'Utils/stateUtils';
import { getApiString, getLocationObjectFromRouter } from 'Utils/urlUtils';
import { isComboVariant } from 'Utils/bookingFlowUtils';
import { trackEvent } from 'Utils/analytics';
import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const STAGES = {
	PRODUCT: {
		name: 'PRODUCT',
		number: 1,
	},
	TICKETS: {
		name: 'TICKETS',
		number: 2,
	},
	PAY: {
		name: 'PAY',
		number: 3,
	},
};

class CheckoutFlowStageDisplay extends React.PureComponent {
	static propTypes = {
		tourId: PropTypes.number.isRequired,
		productName: PropTypes.string.isRequired,
		location: PropTypes.object.isRequired,
		host: PropTypes.string,
		showCheckoutFlow: PropTypes.bool.isRequired,
		urlSlugs: PropTypes.object.isRequired,
	};

	getStage = () => {
		const pathArray = this.props.location.href.split('/');
		return pathArray[pathArray.length - 1];
	};

	getCurrentStage = () => {
		const stage = this.getStage();
		switch (stage) {
			case BOOKING_FLOW_STAGE.SVG_SELECT:
			case BOOKING_FLOW_STAGE.SVG_VARIANT:
				return STAGES.TICKETS;
			case BOOKING_FLOW_STAGE.CHECKOUT:
				return STAGES.PAY;
			default:
				return STAGES.TICKETS;
		}
	};

	getChevronIcon = () => (
		<Icon
			src={
				this.getCurrentStage() === STAGES.PAY ? chevron : chevronGallery
			}
			height={1.5}
			width={1.5}
		/>
	);

	sendAnalyticsEvent = type => {
		const { id } = this.props;

		trackEvent({
			'Tour Group ID': Number(id),
			eventName: 'Navbar Links Clicked',
			Type: type,
		});
	};

	render() {
		const {
			productName,
			id,
			showCheckoutFlow,
			urlSlugs,
			isCombo,
			query: { lang = 'en', variantId },
			location,
		} = this.props;

		const referrer = location?.host?.includes('book.')
			? document?.referrer
			: null;
		let productLink = referrer || urlSlugs?.[getApiString(lang)];
		let experienceName = truncateToWord(productName, 34);

		let ticketsSearchParams = new URLSearchParams();
		if (variantId)
			ticketsSearchParams = ({
			    ...ticketsSearchParams,
			   [QUERY_PARAM.VARIANT_ID]: variantId
			});

		let productLinkSearchParams = new URLSearchParams(
			productLink.split('?')[1],
		);
		if (isCombo)
			productLinkSearchParams = ({
			    ...productLinkSearchParams,
			    [QUERY_PARAM.VARIANT_ID]: 'UNSELECTED'
			});
		return (
			<Container align='center'>
				<ContainerItem>
					{showCheckoutFlow ? (
						<Text
							color={colors.GREY_DS.G3}
							tailwind={'cursor-pointer'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							className='block'
						>
							1. {truncateToWord(productName, 34)}
						</Text>
					) : (
						<a
							href={`${productLink}?${productLinkSearchParams.toString()}`}
							onClick={() =>
								this.sendAnalyticsEvent('Product Page')
							}
						>
							<Text
								color={colors.GREY_DS.G3}
								tailwind={'cursor-pointer hover:underline'}
								typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
								className='block'
							>
								1. {experienceName}
							</Text>
						</a>
					)}
				</ContainerItem>
				<ContainerItem tailwind='ml-2 mr-2'>
					{this.getChevronIcon()}
				</ContainerItem>
				<ContainerItem>
					<a
						href={`/book/${id}/?${ticketsSearchParams.toString()}`}
						onClick={() => this.sendAnalyticsEvent('Select Page')}
					>
						<Text
							color={colors.GREY_DS.G3}
							tailwind={'cursor-pointer hover:underline'}
							typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
							className='block'
						>
							2. {strings.TICKETS}
						</Text>
					</a>
				</ContainerItem>
				<ContainerItem tailwind='ml-2 mr-2'>
					{this.getChevronIcon()}
				</ContainerItem>
				<ContainerItem>
					<Text
						color={
							this.getCurrentStage() === STAGES.PAY
								? colors.GREY_DS.G3
								: colors.GREY_DS.G4a
						}
						typeSetLabel={TYPE_LABELS.UI_LABEL_SMALL}
						className='block'
					>
						{strings.CPCB_CONFIRM_N_PAY}
					</Text>
				</ContainerItem>
			</Container>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	const pricing = getPricing(state, ownProps.id);
	const { variantId: selectedVariantId } = query;
	const isCombo = isComboVariant(pricing, selectedVariantId);
	return {
		showCheckoutFlow: getDomainConfig(state)?.['showCheckoutFlow'],
		query,
		location,
		isCombo,
	};
};

export default withRouter(
	connect(mapStateToProps, null)(CheckoutFlowStageDisplay),
);
