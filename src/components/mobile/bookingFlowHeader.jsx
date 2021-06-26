import React from 'react';
import Link from 'next/link';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';
import PropTypes from 'prop-types';
import { getHumanReadableDate, getHumanReadableTime } from 'Utils/dateUtils';
import { truncateWithEllipsis } from 'Utils/gen';
import {
	hasSeatingChart,
	isFixedTypeProduct,
	isFlexiProduct,
	isSeatmap,
} from 'Utils/bookingFlowUtils';
import { BOOKING_FLOW_STAGE } from 'Constants/constants';
import LSpan from '../common/localizedTags/localizedSpan';
import { strings } from 'Constants/strings';
import { getDomainConfig } from 'Utils/stateUtils';
import Conditional from 'Components/common/conditional';

import { HelpIconMobileSvg } from 'Assets/svg/feedPage';
import { getApiString } from 'Utils/urlUtils';

const BookingFlowHeader = ({ stage, showHelpLink, product, router, title }) => {
	const {
		query: { lang = 'en' },
	} = router;
	const { urlSlugs } = product;

	const getTitle = () =>
		stage === BOOKING_FLOW_STAGE.CHECKOUT
			? strings.CPCB_CONFIRM_N_PAY
			: truncateWithEllipsis({ text: title, limit: 25 });

	return (
		<div className='booking-flow-header-wrapper'>
			<div className='booking-flow-header-container'>
				<div className='booking-flow-header-content'>
					<Link
						passHref
						prefetch={false}
						href={urlSlugs?.get(getApiString(lang))}
					>
						<a>
							<LSpan className='booking-flow-header-title'>
								{getTitle()}
							</LSpan>
						</a>
					</Link>
				</div>
			</div>
			<Conditional if={showHelpLink}>
				<Link prefetch={false} href={'/help'} to={'/help'}>
					<a className='header-chat-button' href={'/help'}>
						<HelpIconMobileSvg />
					</a>
				</Link>
			</Conditional>
		</div>
	);
};

BookingFlowHeader.propTypes = {
	title: PropTypes.string,
	stage: PropTypes.string,
	pricing: PropTypes.object,
	booking: PropTypes.object,
	host: PropTypes.string.isRequired,
	showHelpLink: PropTypes.bool.isRequired,
	product: PropTypes.object,
};

const mapStateToProps = state => ({
	showHelpLink: getDomainConfig(state, ['showHelpLink']),
});

export default withRouter(connect(mapStateToProps, null)(BookingFlowHeader));
