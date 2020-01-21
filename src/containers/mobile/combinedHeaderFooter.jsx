import React from 'react';
import PropTypes from 'prop-types';
import Footer from './footer';
import Header from './header';
import Conditional from 'Components/core/common/conditional';

const HeaderFooter = ({ show }) => (
	<Conditional if={show}>
		<Header />
		<Footer />
	</Conditional>
);

HeaderFooter.propTypes = {
	show: PropTypes.bool,
};

HeaderFooter.propTypes = {
	isHelpPage: PropTypes.bool,
};

export default HeaderFooter;
