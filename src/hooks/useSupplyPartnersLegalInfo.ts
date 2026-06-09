import { useCallback } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from '@tanstack/react-query';

import { useAppSelector } from 'Hooks/useAppSelector';
import fetch from 'Utils/fetchWrapper';
import { QUERY_KEYS } from 'Utils/queryClient';
import { getApiCDNBaseUrl } from 'Utils/urlUtils';
import { useIntlAdapter } from 'I18n/useIntlAdapter';

export type TSupplyPartnersLegalInfo = {
	legalEntityName: string;
	vendorId: string | number;
	registeredBusinessAddress?: string;
	companyRegistrationNumber?: string | number;
	taxIdentifierType?: 'VAT' | 'EIN';
	taxIdentifierNumber?: string | number;
	licenseNumber?: string | number;
	email?: string;
	phoneNumber?: string;
};

const PERIOD = '.';
const EMPTY = '';

export const useSupplyPartnersLegalInfo = ({
	vendorIds,
	shouldFetchPartnerDetails = true,
}: {
	vendorIds: string[];
	shouldFetchPartnerDetails?: boolean;
}) => {
	const intl = useIntlAdapter();
	const filteredVendorIds = vendorIds.filter(
		id => id && (typeof id === 'string' ? id.trim() !== '' : true),
	);
	const vendorIdsAsString = filteredVendorIds.join(',');
	const { hostName } = useAppSelector(state => ({
		hostName: getApiCDNBaseUrl({ state }),
	}));
	const {
		query: { lang = 'en' },
	} = useRouter() as unknown as { query: { id: string; lang?: string } };

	const queryKey = [QUERY_KEYS.VENDOR_LEGAL_INFO, vendorIdsAsString];

	const getSupplyPartnersFormattedName = useCallback(
		(supplyPartnersLegalInfo: TSupplyPartnersLegalInfo[]): string => {
			if (supplyPartnersLegalInfo?.length === 0) return EMPTY;

			const [firstPartner, ...rest] = supplyPartnersLegalInfo;
			const hasMoreThanOneVendor = rest.length > 0;

			const period = lang === 'en' || lang === 'fr' ? PERIOD : EMPTY;
			const doesFirstVendorHasPeriodIncluded =
				firstPartner?.legalEntityName?.split(EMPTY)?.pop() === PERIOD;

			return hasMoreThanOneVendor
				? `${firstPartner?.legalEntityName} ${intl.t(
						'PARTNER_INFO.DELI',
				  )} ${intl.formatMessage(
						'PARTNER_INFO.X_MORE',
						rest?.length,
				  )}${period}`
				: `${firstPartner?.legalEntityName}${
						doesFirstVendorHasPeriodIncluded ? EMPTY : period
				  }`;
		},
		[lang, intl],
	);

	const formatDataWithValidVendorInfo = (
		supplyPartnersLegalInfo: TSupplyPartnersLegalInfo[],
	) =>
		supplyPartnersLegalInfo.filter(
			vendorInfo => vendorInfo?.legalEntityName,
		);

	const fetchSupplyPartnersLegalInfo = async (): Promise<
		TSupplyPartnersLegalInfo[]
	> => {
		const url = `${hostName}/api/v1/billing-entity-detail/?vendorIds=${vendorIdsAsString}`;

		const response = await fetch(url);
		const data = await response.json();

		return formatDataWithValidVendorInfo(data);
	};

	const {
		data: supplyPartnersLegalInfo,
		isLoading: isSupplyPartnersInfoLoading,
	} = useQuery({
		enabled: shouldFetchPartnerDetails && !!vendorIdsAsString,
		queryKey,
		refetchOnWindowFocus: false,
		staleTime: 1000 * 60 * 60 * 2,
		keepPreviousData: true,
		retry: 1,
		queryFn: fetchSupplyPartnersLegalInfo,
	});

	return {
		supplyPartnersLegalInfo,
		isSupplyPartnersInfoLoading,
		getSupplyPartnersFormattedName,
	};
};
