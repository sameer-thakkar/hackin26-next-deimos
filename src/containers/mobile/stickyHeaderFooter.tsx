import React from 'react';

import Conditional from 'Components/common/conditional';

import Header from './header';
import StickyFooter from './stickyFooter';

type Props = {
	show?: boolean;
	isCityPageRevamped?: boolean;
	cookies?: any;
	transparentBar?: any;
	headerClassName?: string;
	isAtTop?: boolean;
};

const StickyHeaderFooter = ({
	show,
	cookies,
	transparentBar,
	headerClassName = '',
	isCityPageRevamped,
	isAtTop,
}: Props) => (
	<Conditional if={show}>
		<Header
			className={headerClassName}
			transparentBar={transparentBar}
			cookies={cookies}
			isCityPageRevamped={isCityPageRevamped}
			isAtTop={isAtTop}
		/>
		<StickyFooter />
	</Conditional>
);

export default StickyHeaderFooter;
