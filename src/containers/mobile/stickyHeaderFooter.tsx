import React from 'react';

import Conditional from 'Components/common/conditional';

import Header from './header';
import StickyFooter from './stickyFooter';

type Props = {
	show?: boolean;
	cookies?: any;
	setFetchNearbyCities?: any;
	transparentBar?: any;
};

const StickyHeaderFooter = ({
	show,
	cookies,
	setFetchNearbyCities,
	transparentBar,
}: Props) => (
	<Conditional if={show}>
		<Header
			setFetchNearbyCities={setFetchNearbyCities}
			transparentBar={transparentBar}
			cookies={cookies}
		/>
		<StickyFooter />
	</Conditional>
);

export default StickyHeaderFooter;
