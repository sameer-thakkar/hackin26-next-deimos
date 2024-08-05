import styled from 'styled-components';

import Image from '@headout/aer/src/atoms/Image';

import { getImgixUrl } from 'Utils/imageUtils';

import { Heading, RowLayout } from '../../style';

const ImageRowLayout = styled(RowLayout)`
	column-gap: 8px;
`;

const ImageContainer = styled.div`
	width: 64px;
`;

const TourHeading = styled(Heading)`
	margin-top: -4px;
`;

export const TourNameWithCover = ({
	imageUrl,
	tourName,
}: {
	imageUrl: string;
	tourName: string;
}) => {
	return (
		<ImageRowLayout>
			<ImageContainer>
				<Image
					src={getImgixUrl({
						url: imageUrl,
						height: 120,
						quality: 25,
					})}
					style={{
						maxHeight: 40,
						aspectRatio: '16 / 10',
						borderRadius: '4px',
					}}
					fit='cover'
					alt='Tour cover Image'
				/>
			</ImageContainer>
			<TourHeading data-qa-marker='od-product-name' $allowOverflow>
				{tourName}
			</TourHeading>
		</ImageRowLayout>
	);
};
