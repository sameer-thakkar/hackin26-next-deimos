'use client';

import { usePathname } from 'next/navigation';

import Conditional from 'Components/common/conditional';

import {
	doesCurrentRouteIncludeString,
	isExperiencePageUrl,
	isHomePageUrl,
} from 'Utils/urlUtils';

import DownloadAppDropdown from './downloadAppDropdown';
import { headerLeftSection, headerSecondRow } from './styles';

type TProps = {
	children: React.ReactNode;
};

const HeaderSecondRow = ({ children }: TProps) => {
	const pathName = usePathname() || '';

	const hideHeaderSecondRow = () => {
		return (
			isHomePageUrl(pathName) ||
			isExperiencePageUrl(pathName) ||
			doesCurrentRouteIncludeString('buy-gift-credits', pathName) ||
			doesCurrentRouteIncludeString('/cities', pathName) ||
			doesCurrentRouteIncludeString('collections', pathName) ||
			doesCurrentRouteIncludeString('bilink-generator', pathName) ||
			doesCurrentRouteIncludeString('/confirmation', pathName) ||
			doesCurrentRouteIncludeString('/alts-cancel', pathName) ||
			doesCurrentRouteIncludeString('/audio-guide', pathName) ||
			doesCurrentRouteIncludeString('/apps', pathName)
		);
	};

	return (
		<Conditional if={!hideHeaderSecondRow()}>
			<nav className={headerSecondRow} aria-label='Main navigation'>
				<div className={headerLeftSection}>{children}</div>
				<DownloadAppDropdown />
			</nav>
		</Conditional>
	);
};

export default HeaderSecondRow;
