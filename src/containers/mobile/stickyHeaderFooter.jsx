import React from 'react';
import PropTypes from 'prop-types';
import StickyFooter from 'Containers/mobile/stickyFooter';
import Header from 'Containers/mobile/header';
import Conditional from 'Components/core/common/conditional';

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
