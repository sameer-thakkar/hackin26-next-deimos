import { useMemo } from 'react';

import { css } from '@headout/pixie/css';

import type { TSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import PlatformUtils from 'Utils/platformUtils';

import { strings } from 'Constants/strings';

const layoutStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '0.5rem',
});

const spName = css({
	textStyle: 'Semantics/Heading/Regular',
	color: '#222',
});

const spNameLarge = css({
	textStyle: 'Semantics/Subheading/Large',
	color: '#444',
});

const additionalDetailsLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '0.375rem',
	borderLeft: '1px solid #666666',
	paddingLeft: '0.5rem',
});

const Typography = ({
	heading,
	value,
}: {
	heading: string;
	value: string | number;
}) => {
	const isDeskop = PlatformUtils.isDesktop();

	return (
		<div
			className={css({
				display: 'inline',
				color: '#444444',
			})}
		>
			<div
				className={css({
					display: 'inline',
					textStyle: `${
						isDeskop
							? 'Semantics/Subheading/Small'
							: 'Semantics/Subheading/Regular'
					}`,
				})}
			>
				{`${heading}: `}
			</div>
			<div
				className={css({
					display: 'inline',
					textStyle: `${
						isDeskop
							? 'Semantics/Para/Small'
							: 'Semantics/Para/Regular'
					}`,
				})}
			>
				{value}
			</div>
		</div>
	);
};

export const VendorDetailCard = ({
	vendor,
}: {
	vendor: TSupplyPartnersLegalInfo;
}) => {
	const isDeskop = PlatformUtils.isDesktop();

	const vendorLabelMap: Record<string, string> = useMemo(
		() => ({
			registeredBusinessAddress: strings.PARTNER_INFO.REGISTERED_ADDRESS,
			companyRegistrationNumber: strings.PARTNER_INFO.COMPANY_NUMBER,
			taxIdentifierNumber:
				vendor?.taxIdentifierType === 'VAT'
					? strings.PARTNER_INFO.VAT_NUMBER
					: strings.PARTNER_INFO.EIN_NUMBER,
			email: strings.PARTNER_INFO.EMAIL_ADDRESS,
			phoneNumber: strings.PARTNER_INFO.PHONE_NUMBER,
		}),
		[],
	);

	return (
		<div
			className={`${layoutStyle} ${
				isDeskop
					? css({
							gap: 'space.4',
					  })
					: ''
			}`}
		>
			<div className={isDeskop ? spNameLarge : spName}>
				{vendor?.legalEntityName}
			</div>
			<div
				className={`${additionalDetailsLayout} ${
					isDeskop
						? css({
								gap: 0,
						  })
						: ''
				}`}
			>
				{Object.keys(vendorLabelMap).map(vendorKeyName => {
					const vendorValue = String(
						vendor[
							vendorKeyName as keyof TSupplyPartnersLegalInfo
						] ?? '',
					).trim();

					if (!vendorValue) {
						return null;
					}

					return (
						<Typography
							key={`${vendor.vendorId}-${vendorKeyName}`}
							heading={vendorLabelMap[vendorKeyName]}
							value={vendorValue}
						/>
					);
				})}
			</div>
		</div>
	);
};
