import React from 'react';
import PropTypes from 'prop-types';
import StickyFooter from './stickyFooter';
import Header from './header';
import Conditional from 'Components/common/conditional';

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
