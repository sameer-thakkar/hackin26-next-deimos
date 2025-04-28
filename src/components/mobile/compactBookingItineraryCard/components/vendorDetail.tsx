import { type MouseEvent } from 'react';

import { css } from '@headout/pixie/css';

import LinkCTA from 'Components/common/linkCTA';

import { useSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

const layoutStyle = css({
	color: 'semantic.text.grey.2',
	textStyle: 'Semantics/UI Label/Small',
	textAlign: 'left',

	'& div:hover': {
		color: 'semantic.text.grey.2 !important',
	},
});

const inlineELStyle = css({
	display: 'inline',
	textAlign: 'left',

	'& > *': {
		display: 'inline',
	},
});

export const VendorDetails = ({
	ids,
	openVendorSwipesheet,
}: {
	ids: string[];
	openVendorSwipesheet?: () => void;
}) => {
	const onClickHandler = (e: MouseEvent) => {
		e.stopPropagation();
		trackEvent({
			eventName: 'SP Name Clicked',
		});
		openVendorSwipesheet?.();
	};

	const {
		isSupplyPartnersInfoLoading,
		supplyPartnersLegalInfo,
		getSupplyPartnersFormattedName,
	} = useSupplyPartnersLegalInfo({ vendorIds: ids });

	if (isSupplyPartnersInfoLoading || !supplyPartnersLegalInfo?.length)
		return null;

	return (
		<button className={layoutStyle} onClick={onClickHandler}>
			<div className={inlineELStyle}>
				{`${strings.PARTNER_INFO.SUPPLIED_BY} `}
			</div>
			<LinkCTA
				as='div'
				text={getSupplyPartnersFormattedName(supplyPartnersLegalInfo)}
				size='small'
				className={inlineELStyle}
			/>
		</button>
	);
};
