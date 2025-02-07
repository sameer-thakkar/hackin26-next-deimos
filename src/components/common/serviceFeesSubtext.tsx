import { useSelector } from 'react-redux';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import { getDefaultPriceProfileData } from 'Utils/bookingFlowUtils';
import { formatPrice } from 'Utils/gen';
import { getDeviceType } from 'Utils/stateUtils';

import { DEVICE_TYPE } from 'Constants/constants';
import { strings } from 'Constants/strings';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const SubtextSection = styled.div<{
	$isMobile?: boolean;
	$isNewwBroadwayScreen?: boolean;
}>`
	color: ${colors.GREY['66']};
	margin-top: 2px;
	${({ $isMobile }) =>
		$isMobile
			? `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_XS)}
		margin-left: 29px;
	`
			: `
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
		margin-left: 33px;
	`}
	${({ $isNewwBroadwayScreen }) =>
		$isNewwBroadwayScreen
			? `
		margin-left: 0;
	`
			: ``}
`;

const SHOW_PERCENTAGE_FEE_BROADWAY_TGIDS = [
	'508',
	'11845',
	'1293',
	'17676',
	'519',
	'11340',
	'19636',
	'25637',
	'11845',
	'10017',
	'740',
	'25632',
	'24867',
	'26404',
	'25949',
	'508',
	'507',
	'27042',
	'730',
	'24863',
	'512',
	'5838',
	'25262',
	'1293',
	'19633',
	'25633',
	'26501',
	'23822',
	'17170',
	'24920',
	'24671',
	'25023',
	'25635',
	'25747',
	'5806',
	'24536',
	'25516',
	'24929',
	'11072',
	'25513',
	'24865',
	'25673',
	'24868',
	'25948',
	'27562',
	'25746',
	'27561',
	'27109',
	'26880',
	'25631',
	'25260',
	'26885',
	'25786',
	'10069',
	'27108',
	'25408',
	'517',
	'19374',
	'11105',
	'10016',
	'19623',
	'19626',
	'19627',
	'19629',
	'19624',
	'19634',
	'11521',
	'17163',
	'747',
	'2505',
	'19625',
	'19632',
	'19635',
	'27258',
	'23939',
	'6957',
	'23823',
	'23821',
	'716',
	'24533',
	'24875',
	'24922',
	'24923',
	'24925',
	'25022',
	'25380',
	'11070',
	'5000',
	'25634',
	'25636',
	'25638',
	'27250',
	'27252',
	'27254',
	'27256',
	'27257',
	'27259',
	'28594',
	'1963',
	'28710',
	'28795',
	'28796',
	'28797',
	'28799',
	'28800',
	'28900',
	'29072',
	'29075',
	'29100',
	'29102',
	'29103',
	'29139',
	'29140',
	'29141',
	'11073',
	'29396',
	'29398',
	'29399',
	'29400',
	'29401',
	'30012',
	'30013',
	'25513',
];

export const ServiceFeesSubtext = ({
	pricing,
	booking,
	id,
	isNewBroadwayScreen,
}: {
	pricing: any;
	booking: any;
	id: string;
	isNewBroadwayScreen?: boolean;
}) => {
	const { currency } = pricing;

	const { selectedVariantId } = booking || {};

	const priceProfileData =
		getDefaultPriceProfileData({ pricing, booking }) ||
		pricing?.variants[0]?.listingPrice ||
		{};

	const { extraCharges, listingPrice } = priceProfileData;

	const percentageString = getExtraChargePercentageString(
		extraCharges,
		listingPrice,
	);

	const formattedPrice = formatPrice(extraCharges, currency);

	const priceString = SHOW_PERCENTAGE_FEE_BROADWAY_TGIDS.includes(id)
		? percentageString ?? formattedPrice
		: formattedPrice;

	const deviceType = useSelector(state => getDeviceType(state));

	if (!extraCharges || !selectedVariantId) return <></>;

	return (
		<SubtextSection
			$isNewwBroadwayScreen={isNewBroadwayScreen}
			$isMobile={deviceType === DEVICE_TYPE.MOBILE}
		>
			{strings.formatString(strings.BROADWAY_FEE, priceString)}
		</SubtextSection>
	);
};

const getExtraChargePercentageString = (
	extraCharges: number,
	listingPrice: number,
) => {
	const roundedPercent = Math.round(
		(extraCharges / (listingPrice - extraCharges)) * 100,
	);

	if (isNaN(roundedPercent)) return null;
	return `${Math.round(roundedPercent)}%`;
};
