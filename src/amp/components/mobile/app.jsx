import React from 'react';
import PropTypes from 'prop-types';
import { connect } from 'react-redux';
import Header from './header';
import Footer from './footer';

class MobileAppElements extends React.Component {
	static propTypes = {
		city: PropTypes.object.isRequired,
		children: PropTypes.object,
		booking: PropTypes.object,
		currentPage: PropTypes.string.isRequired,
		location: PropTypes.object,
	};

	componentDidMount() {}

	render() {
		return (
			<div>
				<Footer />
				<Header />
				<div className='content-main'>{this.props.children}</div>
			</div>
		);
	}
}

const mapStateToProps = (state, ownProps) => ({
	city: state.get('city'),
	booking: state.get('bookings'),
	currentPage: state.get('page').get('currentPage'),
	location: ownProps.location,
});

const connectApp = connect(
	mapStateToProps,
	null,
);
const MobileApp = connectApp(MobileAppElements);

export default MobileApp;
