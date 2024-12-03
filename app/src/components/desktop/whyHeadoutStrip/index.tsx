import React from 'react';
import { headers } from 'next/headers';
import type { TDomainConfig } from 'app/src/api/domain';
import { fetchDomainConfig } from 'app/src/api/domain';
import {
	getLanguageCodeFromParams,
	getPathFromHeaders,
} from 'app/src/utils/headers';
import { getDomainFromHost } from 'app/src/utils/host';
import { getDictionary } from 'app/src/utils/localization';
import { doesPathContainsString } from 'app/src/utils/url';

import LH2 from 'Components/common/localizedTags/localizedHeading2';
import LP from 'Components/common/localizedTags/localizedParagraph';
import LSpan from 'Components/common/localizedTags/localizedSpan';

import { CustomerSupportLogoSvg } from 'Assets/svg/trust/CustomerSupportLogoSvg';
import { FeatureMediaSvg } from 'Assets/svg/trust/FeatureMediaSvg';
import { HappyCustomersSvg } from 'Assets/svg/trust/HappyCustomersSvg';
import { TrustpilotLogoSvg } from 'Assets/svg/trust/TrustpilotLogoSvg';

import { fetchGuestCount } from 'Api/guestCount';
import { formatString } from 'ServerUtils/strings';

import { FALLBACK_GUEST_COUNT } from 'Constants/constants';

import {
	blockDescription,
	blockSvg,
	blockTitle,
	content,
	stripContainer,
	title,
	whyBlock,
} from './styles';

type TProps = {
	languageParam: string;
};

const WhyHeadoutStrip = async ({ languageParam }: TProps) => {
	const headersInstance = headers();
	const host = headersInstance.get('host') as string;
	const languageCode = getLanguageCodeFromParams({ languageParam });
	const [dictionary, domainConfig, guestCount] = await Promise.all([
		getDictionary({ lang: languageCode }),
		fetchDomainConfig({ domain: getDomainFromHost(host) }),
		fetchGuestCount(),
	]);
	const path = getPathFromHeaders();
	const { showWhyHeadoutBlock } = domainConfig as TDomainConfig;
	const guestServed = guestCount?.totalServed;
	const totalServed =
		guestServed === FALLBACK_GUEST_COUNT
			? FALLBACK_GUEST_COUNT
			: Math.floor(guestServed / 1e6);

	const getSvg = (symbol: string) => {
		switch (symbol) {
			case 'happy-customers':
				return (
					<HappyCustomersSvg
						className={blockSvg}
						aria-label='Happy customers icon'
						role='img'
					/>
				);
			case 'trustpilot-logo':
				return (
					<TrustpilotLogoSvg
						className={blockSvg}
						aria-label='Trustpilot logo'
						role='img'
					/>
				);
			case 'feature-media':
				return (
					<FeatureMediaSvg
						className={blockSvg}
						aria-label='TechCrunch and Apple logo'
						role='img'
					/>
				);
			default:
				return (
					<CustomerSupportLogoSvg
						className={blockSvg}
						aria-label='24x7 Help Center icon'
						role='img'
					/>
				);
		}
	};

	const getWhyBlock = (symbol: any, title: any, description: any) => {
		return (
			<div className={whyBlock}>
				{getSvg(symbol)}
				<LP className={blockTitle}>{title}</LP>
				<LSpan className={blockDescription}>{description}</LSpan>
			</div>
		);
	};

	const shouldHideStrip = () => {
		const isConfirmationPage = doesPathContainsString({
			path,
			stringToCheck: 'confirmation',
		});

		if (isConfirmationPage) {
			return false;
		}
		return (
			host?.startsWith('book.') ||
			!showWhyHeadoutBlock ||
			doesPathContainsString({ path, stringToCheck: 'svg-tours' }) ||
			doesPathContainsString({ path, stringToCheck: 'seatmap-tours' }) ||
			doesPathContainsString({ path, stringToCheck: 'help' }) ||
			doesPathContainsString({ path, stringToCheck: 'post-covid' }) ||
			doesPathContainsString({
				path,
				stringToCheck: 'global-travel-reopening-tracker',
			}) ||
			doesPathContainsString({ path, stringToCheck: 'supply-partner' }) ||
			doesPathContainsString({ path, stringToCheck: 'bilink-generator' })
		);
	};

	if (shouldHideStrip()) {
		return null;
	}

	return (
		<div
			className={stripContainer}
			data-qa-marker={'why-headout-strip-container'}
		>
			<LH2 className={title}>
				{formatString(dictionary.GWHS_TITLE_DESKTOP, totalServed)}
			</LH2>
			<div
				className={content}
				data-qa-marker={'why-headout-strip-content'}
			>
				{getWhyBlock(
					'happy-customers',
					formatString(
						dictionary.GWHS_ITEMS_DESKTOP[0].title,
						totalServed,
					),
					dictionary.GWHS_ITEMS_MOBILE[0].description,
				)}
				{getWhyBlock(
					'trustpilot-logo',
					'4.4/5',
					dictionary.GWHS_ITEMS_MOBILE[1].description,
				)}
				{getWhyBlock(
					'feature-media',
					dictionary.GWHS_ITEMS_DESKTOP[2].title,
					dictionary.GWHS_ITEMS_DESKTOP[2].description,
				)}
				{getWhyBlock(
					'customer-support-logo',
					dictionary.GWHS_ITEMS_DESKTOP[3].title,
					dictionary.GWHS_ITEMS_DESKTOP[3].description,
				)}
			</div>
		</div>
	);
};

export default WhyHeadoutStrip;
