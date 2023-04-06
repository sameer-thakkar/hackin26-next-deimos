import React from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'next/router';

import withCookies from 'HOC/withCookies';

import { isAffiliate } from 'Utils/conciergeUtils';
import { isServer } from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import { getBooking } from 'Utils/stateUtils';

import { setItineraryComment } from 'Actions/booking';

import InputFieldAnimated from './inputFieldAnimated';

if (!isServer()) {
	if (PlatformUtils.isDesktop()) {
		require('Less/desktop/concierge-comment.less');
	} else {
		require('Less/mobile/concierge-comment.less');
	}
}

type ConciergeCommentElementsProps = {
	comment?: string;
	onCommentChange?: (...args: any[]) => any;
	cookies?: any;
};

class ConciergeCommentElements extends React.PureComponent<ConciergeCommentElementsProps> {
	render() {
		if (!isAffiliate(this.props.cookies)) return null;
		const { comment, onCommentChange } = this.props;
		return (
			<InputFieldAnimated
				className='concierge-comment'
				label='Comment (optional)'
				onChange={onCommentChange}
				value={comment || ''}
			/>
		);
	}
}

const mapStateToProps = (state: any, ownProps: any) => {
	const { id } = ownProps.router.query;
	const booking = getBooking(state, id);
	const itineraryComment = booking?.itineraryComment;
	return { comment: itineraryComment };
};

const mapDispatchToProps = (dispatch: any, ownProps: any) => ({
	onCommentChange(comment: any) {
		dispatch(
			setItineraryComment({ id: ownProps.router.query.id, comment }),
		);
	},
});

const ConciergeComment = withRouter(
	connect(mapStateToProps, mapDispatchToProps)(ConciergeCommentElements),
);

export default withCookies(ConciergeComment);
