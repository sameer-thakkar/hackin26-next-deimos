import { useMemo } from 'react';

import { css } from '@headout/pixie/css';

import type { TSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import PlatformUtils from 'Utils/platformUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

const layoutStyle = css({
	display: 'flex',
	flexDirection: 'column',
	gap: '0.5rem',
});

const spName = css({
	textStyle: 'heading.regular',
	color: '#222',
});

const spNameLarge = css({
	textStyle: 'subheading.large',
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
						isDeskop ? 'subheading.small' : 'subheading.regular'
					}`,
				})}
			>
				{`${heading}: `}
			</div>
			<div
				className={css({
					display: 'inline',
					textStyle: `${isDeskop ? 'para.small' : 'para.regular'}`,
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
	const intl = useIntlAdapter();
	const isDeskop = PlatformUtils.isDesktop();

	const vendorLabelMap: Record<string, string> = useMemo(
		() => ({
			registeredBusinessAddress: intl.t(
				'PARTNER_INFO.REGISTERED_ADDRESS',
			),
			companyRegistrationNumber: intl.t('PARTNER_INFO.COMPANY_NUMBER'),
			taxIdentifierNumber:
				vendor?.taxIdentifierType === 'VAT'
					? intl.t('PARTNER_INFO.VAT_NUMBER')
					: intl.t('PARTNER_INFO.EIN_NUMBER'),
			email: intl.t('PARTNER_INFO.EMAIL_ADDRESS'),
			phoneNumber: intl.t('PARTNER_INFO.PHONE_NUMBER'),
		}),
		[intl, vendor?.taxIdentifierType],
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
