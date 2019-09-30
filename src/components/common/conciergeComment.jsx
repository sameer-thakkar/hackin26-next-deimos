import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import { Cookies, withCookies } from 'react-cookie';
import { withRouter } from 'react-router';
import EnvUtils from 'Utils/envUtils';
import PlatformUtils from 'Utils/platformUtils';
import InputFieldAnimated from './inputFieldAnimated';
import { isAffiliate } from 'Utils/conciergeUtils';
import StateUtils from 'Utils/stateUtils';
import { setItineraryComment } from 'Actions/booking';

if (!EnvUtils.isServer()) {
	if (PlatformUtils.isDesktop()) {
		require('Less/desktop/concierge-comment.less');
	} else {
		require('Less/mobile/concierge-comment.less');
	}
}

class ConciergeCommentElements extends React.PureComponent {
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

ConciergeCommentElements.propTypes = {
	comment: PropTypes.string,
	onCommentChange: PropTypes.func.isRequired,
	cookies: PropTypes.instanceOf(Cookies).isRequired,
};

const mapStateToProps = (state, ownProps) => {
	const id = ownProps.params.id;
	const booking = StateUtils.getBooking(state, id);
	const itineraryComment = booking.get('itineraryComment');
	return { comment: itineraryComment };
};

const mapDispatchToProps = (dispatch, ownProps) => {
	const id = ownProps.params.id;
	return {
		onCommentChange(comment) {
			dispatch(setItineraryComment({ id, comment }));
		},
	};
};

const ConciergeComment = withRouter(
	connect(
		mapStateToProps,
		mapDispatchToProps,
	)(ConciergeCommentElements),
);

export default withCookies(ConciergeComment);
