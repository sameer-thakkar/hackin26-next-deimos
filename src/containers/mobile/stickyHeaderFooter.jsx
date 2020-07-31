import React from 'react';
import PropTypes from 'prop-types';
import StickyFooter from './stickyFooter';
import Header from './header';
import Conditional from 'Components/common/conditional';

const StickyHeaderFooter = ({ show, cookies }) => (
	<Conditional if={show}>
		<Header cookies={cookies} />
		<StickyFooter />
	</Conditional>
);

StickyHeaderFooter.propTypes = {
	show: PropTypes.bool,
};

export default StickyHeaderFooter;
