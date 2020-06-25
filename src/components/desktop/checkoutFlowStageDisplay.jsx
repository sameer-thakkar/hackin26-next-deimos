import React from 'react';
import PropTypes from 'prop-types';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import { strings } from 'Constants/strings';
import {
	TextBlock as Text,
	Container,
	ContainerItem,
	Icon,
	Link,
} from '@headout/aer';
import chevron from 'Static/svg/desktop/chevron.svg';
import chevronGallery from 'Static/svg/desktop/chevron-gallery.svg';
import StringUtils from 'Utils/stringUtils';
import { isNonHeadoutWhitelabel } from 'Utils/hostUtils';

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
	};

	getStage = () => {
		const pathArray = this.props.location.pathname.split('/');
		return pathArray[pathArray.length - 1];
	};

	getCurrentStage = () => {
		const stage = this.getStage();
		switch (stage) {
			case BOOKING_FLOW_STAGE.SVG_SELECT:
			case BOOKING_FLOW_STAGE.SVG_VARIANT:
				return STAGES.TICKETS;
			case BOOKING_FLOW_STAGE.CHECKOUT:
			case BOOKING_FLOW_STAGE.SVG_CONFIRMATION:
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
		const { productName, tourId, host } = this.props;
		const isNonHeadoutWhiteLabel = isNonHeadoutWhitelabel({ host });
		return (
			<Container align='center'>
				<ContainerItem>
					{isNonHeadoutWhiteLabel ? (
						<Text size='1.5' color='teal' weight='bold'>
							1. {StringUtils.truncateToWord(productName, 34)}
						</Text>
					) : (
						<Link prefetch={false} href={`${window.location.origin}/tour/${tourId}`}>
							<Text size='1.5' color='teal' weight='bold'>
								1. {StringUtils.truncateToWord(productName, 34)}
							</Text>
						</Link>
					)}
				</ContainerItem>
				<ContainerItem tailwind='ml-2 mr-2'>
					{this.getChevronIcon()}
				</ContainerItem>
				<ContainerItem>
					<Link prefetch={false} href={`${window.location.origin}/book/${tourId}`}>
						<Text size='1.5' color='teal' weight='bold'>
							2. {strings.TICKETS}
						</Text>
					</Link>
				</ContainerItem>
				<ContainerItem tailwind='ml-2 mr-2'>
					{this.getChevronIcon()}
				</ContainerItem>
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
						3. {strings.CPCB_CONFIRM_N_PAY}
					</Text>
				</ContainerItem>
			</Container>
		);
	}
}

export default CheckoutFlowStageDisplay;
