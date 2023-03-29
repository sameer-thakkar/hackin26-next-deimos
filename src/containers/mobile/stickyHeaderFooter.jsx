import React from 'react';
import PropTypes from 'prop-types';

import Conditional from 'Components/common/conditional';

import Header from './header';
import StickyFooter from './stickyFooter';

const StickyHeaderFooter = ({
	show,
	cookies,

	setFetchNearbyCities,
	handleSearchBarDropdown,
	searchBarDropdownStatus,
	homePageTransparentBar,
}) => (
	<Conditional if={show}>
		<Header
			setFetchNearbyCities={setFetchNearbyCities}
			searchBarDropdownStatus={searchBarDropdownStatus}
			handleSearchBarDropdown={handleSearchBarDropdown}
			homePageTransparentBar={homePageTransparentBar}
			cookies={cookies}
		/>
		<StickyFooter />
	</Conditional>
);

StickyHeaderFooter.propTypes = {
	show: PropTypes.bool,
};

export default StickyHeaderFooter;
