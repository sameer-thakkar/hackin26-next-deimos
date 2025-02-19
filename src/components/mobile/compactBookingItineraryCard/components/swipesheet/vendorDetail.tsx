import { Button } from '@headout/eevee';
import { css } from '@headout/pixie/css';

import PopUpSlide from 'Components/mobile/popUpSlide';

import { useSupplyPartnersLegalInfo } from 'Hooks/useSupplyPartnersLegalInfo';

import { strings } from 'Constants/strings';

import { VendorDetailCard } from './vendorDetailCard';

const layout = css({
	padding: '1rem',
	paddingTop: '1.5rem',
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.4',

	'& button:last-child': {
		marginTop: 'space.40',
		marginBottom: 'space.16',
	},
});

const headingStyle = css({
	textStyle: 'Semantics/Para/Regular',
	color: '#444',
});

const detailLayout = css({
	display: 'flex',
	flexDirection: 'column',
	gap: 'space.24',
});

export const VendorDetailSwipeSheet = ({
	vendorIds,
	onClose,
	isOpen,
}: {
	vendorIds: string | string[];
	onClose: () => void;
	isOpen: boolean;
}) => {
	const { supplyPartnersLegalInfo } = useSupplyPartnersLegalInfo({
		vendorIds: Array.isArray(vendorIds) ? vendorIds : [vendorIds],
		shouldFetchPartnerDetails: false,
	});

	if (!supplyPartnersLegalInfo?.length) return null;

	return (
		<div
			className={css({
				'& .overflow-container': {
					position: 'relative',
					maxHeight: '28.75rem',
					overflowY: 'auto',
				},
			})}
		>
			<PopUpSlide
				visible={isOpen}
				onClose={onClose}
				isSelectorModal
				fullHeight={false}
				allowTouchEvents
			>
				<div className={layout}>
					<div className={headingStyle}>
						{strings.PARTNER_INFO.OPERATED_BY.toLocaleUpperCase()}
					</div>
					<div className={`${detailLayout} overflow-container`}>
						{supplyPartnersLegalInfo.map(vendor => (
							<VendorDetailCard
								vendor={vendor}
								key={vendor.vendorId}
							/>
						))}
					</div>
					<Button
						as='button'
						size='medium'
						primaryText={strings.OKAY}
						variant='primary'
						state={'default'}
						btnType='black'
						onClick={onClose}
					/>
				</div>
			</PopUpSlide>
		</div>
	);
};
