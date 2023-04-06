import React from 'react';

import Conditional from 'Components/common/conditional';

import Header from './header';
import StickyFooter from './stickyFooter';

type Props = {
	show?: boolean;
	cookies?: any;
	setFetchNearbyCities?: any;
	handleSearchBarDropdown?: any;
	searchBarDropdownStatus?: any;
	homePageTransparentBar?: any;
};

const StickyHeaderFooter = ({
	show,
	cookies,
	setFetchNearbyCities,
	handleSearchBarDropdown,
	searchBarDropdownStatus,
	homePageTransparentBar,
}: Props) => (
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

export default StickyHeaderFooter;
