import dynamic from 'next/dynamic';

import DangerousHTML from 'Components/common/dangerousHTML';
import CustomHeader from 'Components/mobile/customHeader';

import { LocationSvg, MapsIconSvg } from 'Assets/svg/product';
import { Chevron } from 'Assets/svg/productPage';

import { strings } from 'Constants/strings';

import {
	detailsContentMarkerStyles,
	MapDetailsContent,
	MapOverlayWrapper,
	MapSectionWrapper,
	MapsIconSvgWrapper,
	ViewInMapsWrapper,
} from './styles';

const LeafletMap = dynamic(
	() =>
		import(
			/* webpackChunkName: 'LeafletMap' */
			'@headout/aer/src/molecules/LeafletMap'
		),
	{
		ssr: false,
	},
);

type TMapOverlayProps = {
	address: string;
	marker: TMapMarker;
	onClose: () => void;
	onOpenGoogleMaps: () => void;
};
type TMapMarker = {
	title: string;
	position: {
		lat: number;
		lng: number;
	};
	icon: {
		iconUrl: string;
		iconSize: [number, number];
		iconAnchor: [number, number];
		tooltipAnchor: [number, number];
	};
};

export const MapOverlay = ({
	address,
	marker,
	onClose,
	onOpenGoogleMaps,
}: TMapOverlayProps) => (
	<div className={MapOverlayWrapper}>
		<CustomHeader
			className='header-title'
			onSVGClick={onClose}
			icon={<Chevron orientation='left' />}
		>
			<div>{strings.PP_HEADING_WHERE}</div>
		</CustomHeader>

		<LeafletMap
			showZoomControls='bottomright'
			maxZoomLevel={18}
			minZoomLevel={10}
			markers={[marker]}
		/>

		<div className={MapSectionWrapper}>
			<div className={MapDetailsContent}>
				<div className={detailsContentMarkerStyles}>
					<LocationSvg />
					<DangerousHTML
						className='details-content-address'
						html={`<p>${address}</p>`}
					/>
				</div>

				<div className={ViewInMapsWrapper} onClick={onOpenGoogleMaps}>
					<div className={MapsIconSvgWrapper}>
						<MapsIconSvg />
					</div>
					<span>{strings.PP_LABEL_VIEW_GMAP}</span>
				</div>
			</div>
		</div>
	</div>
);
