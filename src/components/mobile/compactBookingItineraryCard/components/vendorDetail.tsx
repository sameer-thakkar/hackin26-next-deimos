import { type MouseEvent } from 'react';

import { css } from '@headout/pixie/css';

import { useSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';
import { trackEvent } from 'Utils/analytics';

import { strings } from 'Constants/strings';

const layoutStyle = css({
	marginTop: 'space.12',
	color: 'rgba(255, 255, 255, 0.8)',
	textStyle: 'Semantics/UI Label/Small',
	textAlign: 'left',
});

const underlinedStyle = css({
	display: 'inline',
	textDecoration: 'underline',
	textStyle: 'Semantics/UI Label/Small',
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
		<button
			className={layoutStyle}
			data-css-override='vendor-detail'
			onClick={onClickHandler}
		>
			<div className={css({ display: 'inline' })}>
				{`${strings.PARTNER_INFO.OPERATED_BY} `}
			</div>
			<div className={underlinedStyle}>
				{getSupplyPartnersFormattedName(supplyPartnersLegalInfo)}
			</div>
		</button>
	);
};
