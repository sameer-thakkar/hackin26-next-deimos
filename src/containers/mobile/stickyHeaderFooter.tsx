import Conditional from 'Components/common/conditional';

import Header from './header';
import StickyFooter from './stickyFooter';

type Props = {
	show?: boolean;
	cookies?: any;
	transparentBar?: any;
	headerClassName?: string;
	isAtTop?: boolean;
	hideHeader?: boolean;
};

const StickyHeaderFooter = ({
	show,
	cookies,
	transparentBar,
	headerClassName = '',
	isAtTop,
	hideHeader,
}: Props) => (
	<Conditional if={show}>
		<Header
			className={headerClassName}
			transparentBar={transparentBar}
			cookies={cookies}
			isAtTop={isAtTop}
			hideHeader={hideHeader}
		/>
		<StickyFooter />
	</Conditional>
);

export default StickyHeaderFooter;
