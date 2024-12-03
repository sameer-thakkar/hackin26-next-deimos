'use client';

import React, { useRef } from 'react';
import type { TDomainConfig } from 'app/src/api/domain';
import { usePrefetchOnScreen } from 'app/src/hooks/usePrefetchOnScreen';
import { useAtomValue } from 'jotai';

import { cx } from '@headout/pixie/css';

import Conditional from 'Components/common/conditional';
import Image from 'Components/common/image';

import { PoweredByHeadout } from 'Assets/svg/header/PoweredByHeadout';

import { appAtom } from 'State/atoms/app';
import { domainAtom } from 'State/atoms/domain';
import { setCityCookie } from 'ServerUtils/cookie';

import { isWhitelabel } from '../../../utils/host';

import { logoImage, logoWrapper } from './styles';
import type { ILogoSection } from './types';

const LOGO_DIMENSIONS = {
	MOBILE: {
		width: 112.5,
		height: 18,
	},
	DESKTOP: {
		width: 153,
		height: 24,
	},
};

const Logo: React.FC<React.PropsWithChildren<ILogoSection>> = ({
	clickUrl,
	layout = 'fill',
	forceFullyWhitewash = false,
	host,
	shouldUnsetWidth,
}) => {
	const ref = useRef<HTMLAnchorElement | null>(null);
	const { isMobile } = useAtomValue(appAtom);
	const { logo } = useAtomValue(domainAtom) as TDomainConfig;
	const isWhitelabelHost = isWhitelabel({ host });

	const {
		logoUrl,
		showLogo = true,
		redirectLink,
		showPoweredLogo,
		invertLogo,
	} = logo;
	const linkUrl = redirectLink || clickUrl;

	usePrefetchOnScreen({ url: linkUrl as string, ref });

	const logoClasses = logoImage({
		whitewash: forceFullyWhitewash || invertLogo,
		poweredByHeadout: showPoweredLogo,
		whitelabelLogoNotPoweredBy: isWhitelabelHost && !showPoweredLogo,
		shouldUnsetWidth: !!shouldUnsetWidth,
	});

	const logoDimensions = !isWhitelabelHost
		? !isMobile
			? LOGO_DIMENSIONS.DESKTOP
			: LOGO_DIMENSIONS.MOBILE
		: {};

	const handleClick = () => {
		setCityCookie({ value: null });
	};

	if (!showLogo || !logoUrl) return null;

	return (
		<a ref={ref} href={linkUrl} onClick={handleClick}>
			<div
				className={cx(logoWrapper, 'main-logo-wrapper')}
				data-qa-marker={'main-logo'}
			>
				<Image
					src={logoUrl}
					alt='Headout logo. Link to home.'
					className={logoClasses}
					useImg={isWhitelabelHost}
					priority
					layout={layout}
					{...logoDimensions}
				/>
				<Conditional if={showPoweredLogo}>
					<PoweredByHeadout className='powered-by-headout' />
				</Conditional>
			</div>
		</a>
	);
};

export default Logo;
