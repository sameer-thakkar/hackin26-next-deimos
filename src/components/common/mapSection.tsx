import styled from 'styled-components';

// @ts-expect-error TS(7016): Could not find a declaration file for module '@hea... Remove this comment to see the full error message
import { getFontDetailsByLabel } from '@headout/aer';

import Conditional from 'Components/common/conditional';
import LazyGMap from 'Components/common/lazyGMap';

import { MapIconSvgNew } from 'Assets/svg/product';

import colors from 'Static/typography/colors';
import TYPE_LABELS from 'Static/typography/labels';

const Wrapper = styled.div`
	margin: 1rem 0;
`;

const AddressWrapper = styled.div`
	cursor: pointer;
	display: flex;
	align-items: center;

	svg {
		display: inline-block;
		height: 1.6rem;
		min-width: 1.6rem;
		margin-right: 0.75rem;

		@media (max-width: 768px) {
			margin-top: 0.5rem;
			align-self: flex-start;
		}
	}

	.address-detail {
		color: ${colors.BEACH};
		${getFontDetailsByLabel(TYPE_LABELS.PARAGRAPH_LARGE)};
	}
`;

const MapSectionWrapper = styled.div`
	margin: 2rem 0;
	div {
		border-radius: 0.8rem;
	}
`;

const MapSection = ({
	// @ts-expect-error TS(7031): Binding element 'disableTranslate' implicitly has ... Remove this comment to see the full error message
	disableTranslate,
	// @ts-expect-error TS(7031): Binding element 'latitude' implicitly has an 'any'... Remove this comment to see the full error message
	latitude,
	// @ts-expect-error TS(7031): Binding element 'longitude' implicitly has an 'any... Remove this comment to see the full error message
	longitude,
	// @ts-expect-error TS(7031): Binding element 'address' implicitly has an 'any' ... Remove this comment to see the full error message
	address,
	isMobile = false,
	// @ts-expect-error TS(7031): Binding element 'onAddressClick' implicitly has an... Remove this comment to see the full error message
	onAddressClick,
}) => {
	const lazyGMapOptions = isMobile
		? {
				scrollwheel: false,
				mapTypeControl: false,
				fullscreenControlOptions: false,
				zoomControlOptions: false,
				fullscreenControl: false,
				zoomControl: false,
				disableDefaultUI: true,
		  }
		: { scrollwheel: false };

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
					{/* @ts-expect-error TS(2741): Property 'otherProps' is missing in type '{ stroke... Remove this comment to see the full error message */}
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

			<Conditional if={latitude}>
				<MapSectionWrapper>
					<LazyGMap
						// @ts-expect-error TS(2322): Type '{ lat: any; lng: any; width: string; height:... Remove this comment to see the full error message
						lat={latitude}
						lng={longitude}
						width='100%'
						height={isMobile ? '20em' : '25em'}
						zoom={14}
						loadingMessage={'Loading map ...'}
						options={lazyGMapOptions}
					/>
				</MapSectionWrapper>
			</Conditional>
		</Wrapper>
	);
};

export default MapSection;
