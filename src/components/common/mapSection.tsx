import dynamic from 'next/dynamic';
/* eslint-disable-next-line no-restricted-imports */
import styled from 'styled-components';

import getFontDetailsByLabel from '@headout/aer/src/tokens/typography';

import Conditional from 'Components/common/conditional';

import { MapIconSvgNew } from 'Assets/svg/product';

import { LANDMARK_MAP_MARKER_URL } from 'Constants/constants';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const LeafletMap = dynamic(
	() => import('@headout/aer/src/molecules/LeafletMap'),
	{
		ssr: false,
	},
);

const Wrapper = styled.div`
	margin: 0.625rem 0;
`;

const AddressWrapper = styled.div`
	cursor: pointer;
	display: flex;
	align-items: center;

	svg {
		display: inline-block;
		height: 1rem;
		min-width: 1rem;
		margin-right: 0.4688rem;

		@media (max-width: 768px) {
			margin-top: 0.3125rem;
			align-self: flex-start;
		}
	}

	.address-detail {
		color: ${colors.BEACH1};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}
`;

const MapSectionWrapper = styled.div`
	margin: 1.25rem 0;
	width: 100%;
	height: 25rem;
	overflow: hidden;
	border-radius: 0.5rem;
	position: relative;
	z-index: 0;
	.leaflet-tooltip {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL_HEAVY)}
		color: ${colors.BLACK};
	}
	.leaflet-control-attribution {
		${getFontDetailsByLabel(TYPE_LABELS.UI_LABEL_SMALL)}
	}
`;

type MapSectionProps = {
	disableTranslate: boolean;
	latitude: number;
	longitude: number;
	address: string;
	isMobile: boolean;
	onAddressClick: () => any;
	showMap: boolean;
};

const MapSection = ({
	disableTranslate,
	latitude,
	longitude,
	address,
	isMobile = false,
	onAddressClick,
	showMap = true,
}: MapSectionProps) => {
	const handleAddressClick = () => {
		if (!isMobile) {
			window.open(
				`https://www.google.com/maps/place/${latitude}+${longitude}/@${latitude},${longitude},12z`,
			);
		} else {
			onAddressClick();
		}
	};

	return (
		<Wrapper onClick={e => e.stopPropagation()}>
			<Conditional if={latitude}>
				<AddressWrapper onClick={handleAddressClick}>
					<MapIconSvgNew stroke={colors.GREY_DS.G2} />
					<p
						className={`address-detail ${
							disableTranslate ? 'notranslate' : ''
						}`}
					>
						{address}
					</p>
				</AddressWrapper>
			</Conditional>

			<Conditional if={latitude && showMap}>
				<MapSectionWrapper>
					<LeafletMap
						showZoomControls={'bottomright'}
						maxZoomLevel={18}
						minZoomLevel={12}
						center={{
							lat: latitude,
							lng: longitude,
						}}
						markers={[
							{
								title: address,
								position: {
									lat: latitude,
									lng: longitude,
								},
								icon: {
									iconUrl: LANDMARK_MAP_MARKER_URL,
									iconSize: [45, 50],
									iconAnchor: [22, 38],
									tooltipAnchor: [0, 10],
								},
								stickyTitleVisibilityLevel: 16,
							},
						]}
						unbounded
					/>
				</MapSectionWrapper>
			</Conditional>
		</Wrapper>
	);
};

export default MapSection;
