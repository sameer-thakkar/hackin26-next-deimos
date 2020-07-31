import React from 'react';
import { connect } from 'react-redux';
import PropTypes from 'prop-types';
import { withRouter } from 'next/router';
import Link from 'next/link';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import {
	TextBlock as Text,
	Container,
	ContainerItem,
	Icon,
} from '@headout/aer';
import chevron from 'Static/svg/desktop/chevron.svg';
import chevronGallery from 'Static/svg/desktop/chevron-gallery.svg';
import StringUtils from 'Utils/stringUtils';
import Conditional from 'Components/common/conditional';
import { getDomainConfig } from 'Utils/stateUtils';
import { getLocationObjectFromRouter } from 'Utils/urlUtils';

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
		isSelfCreditProduct: PropTypes.bool,
		isGiftCreditProduct: PropTypes.bool,
		host: PropTypes.string,
		showCheckoutFlow: PropTypes.bool.isRequired,
		isSingleVariantDiscountedFuture: PropTypes.bool,
		isDiscountedFuture: PropTypes.bool,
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
			height={1.75}
			width={2.5}
		/>
	);

	render() {
		const {
			productName,
			id,
			showCheckoutFlow,
			isGiftCreditProduct,
			isSelfCreditProduct,
			isSingleVariantDiscountedFuture,
			isDiscountedFutures,
			query,
		} = this.props;
		const giftCreditProductLink = `/buy-gift-credits`;
		let productLink = `/tour/${id}`;
		let productHref = `/tour/[id]`;
		let experienceName = StringUtils.truncateToWord(productName, 34);
		if (isSelfCreditProduct) {
			productHref = giftCreditProductLink;
			productLink = giftCreditProductLink;
			experienceName = strings.SELF_CREDIT_SECTION.HEADER_CONTENT;
		} else if (isGiftCreditProduct) {
			productHref = giftCreditProductLink;
			productLink = giftCreditProductLink;
			experienceName = strings.GIFT_CREDIT_SECTION.HEADER_CONTENT;
		}

		return (
			<Container align='center'>
				<ContainerItem>
					{showCheckoutFlow &&
					!isSelfCreditProduct &&
					!isGiftCreditProduct ? (
						<Text
							size='1.5'
							color='teal'
							weight='bold'
							tailwind={'cursor-pointer'}
						>
							1. {StringUtils.truncateToWord(productName, 34)}
						</Text>
					) : (
						<Link href={productHref} as={productLink}>
							<Text
								size='1.5'
								color='teal'
								weight='bold'
								tailwind={'cursor-pointer'}
							>
								1. {experienceName}
							</Text>
						</Link>
					)}
				</ContainerItem>
				<ContainerItem tailwind='ml-2 mr-2'>
					{this.getChevronIcon()}
				</ContainerItem>
				<Conditional
					if={
						!(
							isGiftCreditProduct ||
							isSelfCreditProduct ||
							isSingleVariantDiscountedFuture
						)
					}
				>
					<>
						<ContainerItem>
							<a
								href={`/book/${id}${
									isDiscountedFutures
										? '?isDiscountedFutures=1'
										: ''
								}`}
							>
								<Text
									size='1.5'
									color='teal'
									weight='bold'
									tailwind={'cursor-pointer'}
								>
									2. {strings.TICKETS}
								</Text>
							</a>
						</ContainerItem>
						<ContainerItem tailwind='ml-2 mr-2'>
							{this.getChevronIcon()}
						</ContainerItem>
					</>
				</Conditional>
				<ContainerItem>
					<Text
						size='1.5'
						color={
							this.getCurrentStage() === STAGES.PAY
								? 'teal'
								: 'gallery'
						}
						weight='bold'
					>
						{`${
							isSelfCreditProduct ||
							isGiftCreditProduct ||
							isSingleVariantDiscountedFuture
								? '2.'
								: '3.'
						} ${strings.CPCB_CONFIRM_N_PAY}`}
					</Text>
				</ContainerItem>
			</Container>
		);
	}
}

const mapStateToProps = (state, ownProps) => {
	const { query, pathname, asPath } = ownProps.router;
	const location = getLocationObjectFromRouter(query, pathname, asPath);
	return {
		showCheckoutFlow: getDomainConfig(state, ['showCheckoutFlow']),
		query,
		location,
	};
};

export default withRouter(
	connect(mapStateToProps, null)(CheckoutFlowStageDisplay),
);
